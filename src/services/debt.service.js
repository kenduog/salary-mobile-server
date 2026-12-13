import { Debt } from "../models/Debt.js";
import { Transaction } from "../models/Transaction.js";
import { DebtPerson } from "../models/DebtPerson.js";
import { parseDateInput } from "../utils/date.js";
import { HttpError } from "../utils/httpError.js";
import { findOrCreateCategory } from "./category.service.js";
import { createTransaction, updateTransaction } from "./transaction.service.js";

/**
 * Danh mục dùng cho giao dịch tự tạo từ công nợ (dùng lại danh mục sẵn có của người dùng):
 * - Cho vay (debtor):  lúc tạo nợ  → CHI "Con nợ mượn tiền"; lúc con nợ trả → THU "Con nợ trả nợ"
 * - Đi vay (creditor): lúc tạo nợ  → THU "Đi vay";            lúc mình trả   → CHI "Trả tiền nợ"
 */
const DEBT_CATEGORIES = {
  debtor: { open: ["Con nợ mượn tiền", "expense"], repay: ["Con nợ trả nợ", "income"] },
  creditor: { open: ["Đi vay", "income"], repay: ["Trả tiền nợ", "expense"] }
};

async function debtCategory(role, action) {
  const [name, type] = DEBT_CATEGORIES[role][action];
  return findOrCreateCategory(name, type);
}

async function personNameOf(personId) {
  const person = await DebtPerson.findById(personId).lean();
  return person?.name || "";
}

function openNote(role, personName, note) {
  const base = role === "debtor" ? `Cho ${personName} mượn` : `Vay ${personName}`;
  return note ? `${base} – ${note}` : base;
}

async function openTransactionPayload(debt, personName) {
  const category = await debtCategory(debt.role, "open");
  return {
    categoryId: category._id.toString(),
    amount: debt.amount,
    note: openNote(debt.role, personName, debt.note),
    date: debt.debtDate.toISOString()
  };
}

function withRemaining(debt) {
  if (!debt) {
    return debt;
  }

  const paidAmount = debt.paidAmount || 0;
  return {
    ...debt,
    paidAmount,
    remaining: Math.max(debt.amount - paidAmount, 0)
  };
}

function formatAmount(value) {
  return new Intl.NumberFormat("vi-VN").format(value || 0);
}

function buildDebtFilter({ role, personId, fromDate, toDate }) {
  const filter = {};

  if (role) {
    if (!["debtor", "creditor"].includes(role)) {
      throw new HttpError(400, "role must be debtor or creditor");
    }

    filter.role = role;
  }

  if (personId) {
    filter.personId = personId;
  }

  if (fromDate || toDate) {
    filter.debtDate = {};

    if (fromDate) {
      filter.debtDate.$gte = parseDateInput(fromDate, "fromDate");
    }

    if (toDate) {
      filter.debtDate.$lte = parseDateInput(toDate, "toDate");
    }
  }

  return filter;
}

async function assertDebtPersonExists(personId) {
  const exists = await DebtPerson.exists({ _id: personId });

  if (!exists) {
    throw new HttpError(400, "Debt person does not exist");
  }
}

export async function listDebts(query) {
  const debts = await Debt.find(buildDebtFilter(query))
    .populate("personId")
    .sort({ debtDate: -1, createdAt: -1 })
    .lean();

  return debts.map(withRemaining);
}

export async function createDebt(payload) {
  await assertDebtPersonExists(payload.personId);
  const { recordTransaction = true, ...data } = payload;

  const created = await Debt.create({
    ...data,
    debtDate: parseDateInput(data.debtDate, "debtDate")
  });

  if (recordTransaction) {
    try {
      const transaction = await createTransaction(
        await openTransactionPayload(created, await personNameOf(created.personId))
      );
      await Transaction.updateOne({ _id: transaction._id }, { debtId: created._id, debtAction: "open" });
      created.transactionId = transaction._id;
      await created.save();
    } catch (error) {
      // Không để nợ "mồ côi": tạo giao dịch lỗi thì hủy luôn khoản nợ.
      await created.deleteOne();
      throw error;
    }
  }

  return created.populate("personId");
}

export async function updateDebt(id, payload) {
  await assertDebtPersonExists(payload.personId);

  const { recordTransaction: _ignored, ...data } = payload;
  const current = await Debt.findById(id);
  if (current && data.amount < (current.paidAmount || 0)) {
    throw new HttpError(400, "amount must not be less than the paid amount");
  }

  const updated = await Debt.findByIdAndUpdate(
    id,
    {
      ...data,
      debtDate: parseDateInput(data.debtDate, "debtDate")
    },
    {
      new: true,
      runValidators: true
    }
  ).populate("personId");

  if (!updated) {
    throw new HttpError(404, "Debt not found");
  }

  // Sửa nợ → sửa luôn khoản chi/thu lúc tạo nợ cho khớp (số tiền, ngày, người, loại).
  if (updated.transactionId && (await Transaction.exists({ _id: updated.transactionId }))) {
    await updateTransaction(
      updated.transactionId.toString(),
      await openTransactionPayload(updated, updated.personId?.name || "")
    );
  }

  return updated;
}

/**
 * Xóa nợ.
 * - withTransactions = false (mặc định): giữ lại các khoản thu chi đã phát sinh (tiền thật đã ra/vào),
 *   chỉ bỏ liên kết – dùng khi nợ đã trả xong.
 * - withTransactions = true: xóa luôn các khoản thu chi tự tạo từ khoản nợ này – dùng khi nhập nhầm.
 */
export async function deleteDebt(id, { withTransactions = false } = {}) {
  const deleted = await Debt.findByIdAndDelete(id);

  if (!deleted) {
    throw new HttpError(404, "Debt not found");
  }

  const linked = { $or: [{ debtId: deleted._id }, ...(deleted.transactionId ? [{ _id: deleted.transactionId }] : [])] };
  if (withTransactions) {
    const items = await Transaction.find(linked).select("_id").lean();
    const { deleteTransaction } = await import("./transaction.service.js");
    for (const item of items) {
      await deleteTransaction(item._id.toString());
    }
  } else {
    await Transaction.updateMany(linked, { debtId: null, debtAction: null });
  }
}

export async function repayDebt(id, payload) {
  const debt = await Debt.findById(id).populate("personId");

  if (!debt) {
    throw new HttpError(404, "Debt not found");
  }

  const amount = Number(payload.amount);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new HttpError(400, "amount must be greater than 0");
  }

  const remaining = Math.max(debt.amount - (debt.paidAmount || 0), 0);

  if (remaining <= 0) {
    throw new HttpError(400, "Debt has already been fully repaid");
  }

  if (amount > remaining) {
    throw new HttpError(400, "amount must not exceed the remaining balance");
  }

  const personName = debt.personId?.name || "";
  const isIncome = debt.role === "debtor";
  const category = await debtCategory(debt.role, "repay");

  const note = isIncome
    ? `${personName} trả nợ ${formatAmount(amount)}đ`
    : `Trả nợ ${personName} ${formatAmount(amount)}đ`;

  const transaction = await createTransaction({
    categoryId: category._id.toString(),
    amount,
    note,
    date: payload.date || new Date().toISOString()
  });
  await Transaction.updateOne({ _id: transaction._id }, { debtId: debt._id, debtAction: "repay" });

  debt.paidAmount = (debt.paidAmount || 0) + amount;
  await debt.save();

  return {
    debt: withRemaining(debt.toObject()),
    transaction
  };
}

export async function getDebtSummary() {
  return Debt.aggregate([
    {
      $group: {
        _id: {
          personId: "$personId",
          role: "$role"
        },
        totalAmount: { $sum: "$amount" }
      }
    },
    {
      $lookup: {
        from: DebtPerson.collection.name,
        localField: "_id.personId",
        foreignField: "_id",
        as: "person"
      }
    },
    {
      $unwind: {
        path: "$person",
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $project: {
        _id: 0,
        personId: "$_id.personId",
        role: "$_id.role",
        personName: "$person.name",
        totalAmount: 1
      }
    },
    {
      $sort: {
        personName: 1,
        role: 1
      }
    }
  ]);
}
