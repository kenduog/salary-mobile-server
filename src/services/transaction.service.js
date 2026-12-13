import { Category } from "../models/Category.js";
import { Debt } from "../models/Debt.js";
import { Transaction } from "../models/Transaction.js";
import { getMonthRange, parseDateInput } from "../utils/date.js";
import { HttpError } from "../utils/httpError.js";
import { removeAutoEntries, safeSync, syncAutoAllocation } from "./autoAllocate.service.js";

function buildTransactionFilter({ year, month }) {
  const filter = {};

  if (year || month) {
    if (!year || !month) {
      throw new HttpError(400, "year and month must be provided together");
    }

    const range = getMonthRange(year, month);
    filter.date = {
      $gte: range.start,
      $lt: range.end
    };
  }

  return filter;
}

async function assertCategoryExists(categoryId) {
  const exists = await Category.exists({ _id: categoryId });

  if (!exists) {
    throw new HttpError(400, "Category does not exist");
  }
}

export async function listTransactions(query) {
  return Transaction.find(buildTransactionFilter(query))
    .populate("categoryId")
    .sort({ date: -1, createdAt: -1 })
    .lean();
}

export async function createTransaction(payload) {
  await assertCategoryExists(payload.categoryId);

  const created = await Transaction.create({
    ...payload,
    date: parseDateInput(payload.date, "date")
  });

  const populated = await created.populate("categoryId");
  await safeSync(() => syncAutoAllocation(populated));
  return populated;
}

/**
 * Giao dịch "trả nợ" bị sửa số tiền / bị xóa trực tiếp → cập nhật số đã trả của khoản nợ.
 * Giao dịch "tạo nợ" bị xóa → chỉ bỏ liên kết (khoản nợ vẫn còn).
 */
async function syncDebtAfterChange(previous, nextAmount) {
  if (!previous?.debtId) {
    return;
  }
  if (previous.debtAction === "repay") {
    const debt = await Debt.findById(previous.debtId);
    if (debt) {
      const paid = (debt.paidAmount || 0) - previous.amount + nextAmount;
      debt.paidAmount = Math.min(Math.max(paid, 0), debt.amount);
      await debt.save();
    }
  } else if (previous.debtAction === "open" && nextAmount === 0) {
    await Debt.updateOne({ _id: previous.debtId, transactionId: previous._id }, { transactionId: null });
  }
}

export async function updateTransaction(id, payload) {
  await assertCategoryExists(payload.categoryId);
  const previous = await Transaction.findById(id).lean();

  const updated = await Transaction.findByIdAndUpdate(
    id,
    {
      ...payload,
      date: parseDateInput(payload.date, "date")
    },
    {
      new: true,
      runValidators: true
    }
  ).populate("categoryId");

  if (!updated) {
    throw new HttpError(404, "Transaction not found");
  }

  await safeSync(() => syncAutoAllocation(updated));
  await safeSync(() => syncDebtAfterChange(previous, updated.amount));
  return updated;
}

export async function deleteTransaction(id) {
  const deleted = await Transaction.findByIdAndDelete(id);

  if (!deleted) {
    throw new HttpError(404, "Transaction not found");
  }

  await safeSync(() => removeAutoEntries(deleted._id));
  await safeSync(() => syncDebtAfterChange(deleted, 0));
}
