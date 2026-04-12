import { Debt } from "../models/Debt.js";
import { Transaction } from "../models/Transaction.js";
import { getMonthRange } from "../utils/date.js";

export async function getDashboardMetrics(year, month) {
  const range = getMonthRange(year, month);

  const transactions = await Transaction.find({
    date: { $gte: range.start, $lt: range.end }
  }).populate("categoryId");

  let totalIncome = 0;
  let totalExpense = 0;

  for (const item of transactions) {
    if (item.categoryId?.type === "income") {
      totalIncome += item.amount;
    }

    if (item.categoryId?.type === "expense") {
      totalExpense += item.amount;
    }
  }

  const debtRows = await Debt.aggregate([
    {
      $group: {
        _id: "$role",
        total: { $sum: "$amount" }
      }
    }
  ]);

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
    balance: totalIncome - totalExpense,
    totalPeopleOweYou: debtMap.debtor,
    totalYouOweOthers: debtMap.creditor,
    debtNet: debtMap.debtor - debtMap.creditor
  };
}
