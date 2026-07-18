import { Category } from "../models/Category.js";
import { Transaction } from "../models/Transaction.js";
import { getMonthRange, parseDateInput } from "../utils/date.js";
import { HttpError } from "../utils/httpError.js";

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

  return created.populate("categoryId");
}

export async function updateTransaction(id, payload) {
  await assertCategoryExists(payload.categoryId);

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

  return updated;
}

export async function deleteTransaction(id) {
  const deleted = await Transaction.findByIdAndDelete(id);

  if (!deleted) {
    throw new HttpError(404, "Transaction not found");
  }
}
