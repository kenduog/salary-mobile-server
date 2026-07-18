import { Debt } from "../models/Debt.js";
import { DebtPerson } from "../models/DebtPerson.js";
import { parseDateInput } from "../utils/date.js";
import { HttpError } from "../utils/httpError.js";
import { findOrCreateCategory } from "./category.service.js";
import { createTransaction } from "./transaction.service.js";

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

  const created = await Debt.create({
    ...payload,
    debtDate: parseDateInput(payload.debtDate, "debtDate")
  });

  return created.populate("personId");
}

export async function updateDebt(id, payload) {
  await assertDebtPersonExists(payload.personId);

  const updated = await Debt.findByIdAndUpdate(
    id,
    {
      ...payload,
      debtDate: parseDateInput(payload.debtDate, "debtDate")
    },
    {
      new: true,
      runValidators: true
    }
  ).populate("personId");

  if (!updated) {
    throw new HttpError(404, "Debt not found");
  }

  return updated;
}

export async function deleteDebt(id) {
  const deleted = await Debt.findByIdAndDelete(id);

  if (!deleted) {
    throw new HttpError(404, "Debt not found");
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
  const category = isIncome
    ? await findOrCreateCategory("Thu nợ", "income")
    : await findOrCreateCategory("Trả nợ", "expense");

  const note = isIncome
    ? `${personName} trả nợ ${formatAmount(amount)}đ`
    : `Trả nợ ${personName} ${formatAmount(amount)}đ`;

  const transaction = await createTransaction({
    categoryId: category._id.toString(),
    amount,
    note,
    date: payload.date || new Date().toISOString()
  });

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
