import { Debt } from "../models/Debt.js";
import { Transaction } from "../models/Transaction.js";
import { Category } from "../models/Category.js";
import { getMonthRange } from "../utils/date.js";
import { HttpError } from "../utils/httpError.js";
import { findOrCreateCategory } from "./category.service.js";
import { createTransaction } from "./transaction.service.js";

function formatAmount(value) {
  return new Intl.NumberFormat("vi-VN").format(value || 0);
}

function buildTypeTotals(rows) {
  const totals = { income: 0, expense: 0 };

  for (const row of rows) {
    if (row._id === "income" || row._id === "expense") {
      totals[row._id] = row.total;
    }
  }

  return totals;
}

async function sumByCategoryType(match) {
  return Transaction.aggregate([
    { $match: match },
    {
      $lookup: {
        from: Category.collection.name,
        localField: "categoryId",
        foreignField: "_id",
        as: "category"
      }
    },
    { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
    {
      $group: {
        _id: "$category.type",
        total: { $sum: "$amount" }
      }
    }
  ]);
}

export async function getDashboardMetrics(year, month) {
  const range = getMonthRange(year, month);

  const [monthRows, openingRows, debtRows] = await Promise.all([
    sumByCategoryType({ date: { $gte: range.start, $lt: range.end } }),
    sumByCategoryType({ date: { $lt: range.start } }),
    Debt.aggregate([
      {
        $group: {
          _id: "$role",
          total: { $sum: "$amount" }
        }
      }
    ])
  ]);

  const monthTotals = buildTypeTotals(monthRows);
  const openingTotals = buildTypeTotals(openingRows);

  const totalIncome = monthTotals.income;
  const totalExpense = monthTotals.expense;
  const balance = totalIncome - totalExpense;
  const openingBalance = openingTotals.income - openingTotals.expense;

  const debtMap = {
    debtor: 0,
    creditor: 0
  };

  for (const row of debtRows) {
    debtMap[row._id] = row.total;
  }

  return {
    totalIncome,
    totalExpense,
    balance,
    openingBalance,
    cumulativeBalance: openingBalance + balance,
    totalPeopleOweYou: debtMap.debtor,
    totalYouOweOthers: debtMap.creditor,
    debtNet: debtMap.debtor - debtMap.creditor
  };
}

export async function adjustBalance(payload) {
  const target = Number(payload.amount);

  if (!Number.isFinite(target) || target < 0) {
    throw new HttpError(400, "amount must be zero or greater");
  }

  const now = new Date();
  const range = getMonthRange(now.getFullYear(), now.getMonth() + 1);
  const currentRows = await sumByCategoryType({ date: { $lt: range.end } });
  const currentTotals = buildTypeTotals(currentRows);
  const current = currentTotals.income - currentTotals.expense;

  const diff = Math.round(target - current);

  if (diff === 0) {
    return {
      adjustment: 0,
      previousBalance: current,
      newBalance: current,
      transaction: null
    };
  }

  const isIncome = diff > 0;
  const category = isIncome
    ? await findOrCreateCategory("Điều chỉnh tăng", "income")
    : await findOrCreateCategory("Điều chỉnh giảm", "expense");

  const transaction = await createTransaction({
    categoryId: category._id.toString(),
    amount: Math.abs(diff),
    note: `Cân bằng số dư về ${formatAmount(target)}đ`,
    date: payload.date || now.toISOString()
  });

  return {
    adjustment: diff,
    previousBalance: current,
    newBalance: target,
    transaction
  };
}
