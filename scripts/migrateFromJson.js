import fs from "fs";
import path from "path";

import dotenv from "dotenv";
import mongoose from "mongoose";

import { Category } from "../src/models/Category.js";
import { Debt } from "../src/models/Debt.js";
import { DebtPerson } from "../src/models/DebtPerson.js";
import { Transaction } from "../src/models/Transaction.js";

dotenv.config();

const filePath = path.join(process.cwd(), "scripts", "data", "personal_finance.json");

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);

  const raw = fs.readFileSync(filePath, "utf-8");
  const data = JSON.parse(raw);

  const categoryMap = new Map();
  const personMap = new Map();

  for (const cat of data.categories || []) {
    const doc = await Category.findOneAndUpdate(
      { name: cat.name },
      { $set: { name: cat.name, type: cat.type } },
      { new: true, upsert: true }
    );
    categoryMap.set(cat.name, doc._id);
  }

  for (const name of data.debt_persons || []) {
    const doc = await DebtPerson.findOneAndUpdate(
      { name },
      { $set: { name } },
      { new: true, upsert: true }
    );
    personMap.set(name, doc._id);
  }

  for (const debt of data.debts || []) {
    let personId = personMap.get(debt.name);

    if (!personId) {
      const person = await DebtPerson.findOneAndUpdate(
        { name: debt.name },
        { $set: { name: debt.name } },
        { new: true, upsert: true }
      );

      personId = person._id;
      personMap.set(debt.name, personId);
    }

    await Debt.create({
      personId,
      role: debt.role,
      amount: Number(debt.amount),
      note: debt.note || "",
      debtDate: debt.date ? new Date(debt.date) : new Date()
    });
  }

  for (const txn of data.transactions || []) {
    let categoryId = categoryMap.get(txn.category);

    if (!categoryId) {
      const guessedType = txn.type === "income" ? "income" : "expense";
      const category = await Category.findOneAndUpdate(
        { name: txn.category },
        { $set: { name: txn.category, type: guessedType } },
        { new: true, upsert: true }
      );

      categoryId = category._id;
      categoryMap.set(txn.category, categoryId);
    }

    await Transaction.create({
      categoryId,
      amount: Number(txn.amount),
      note: txn.note || "",
      date: new Date(txn.date)
    });
  }

  console.log("Migrate JSON completed");
  await mongoose.disconnect();
}

run().catch((error) => {
  console.error("Migrate failed:", error);
  process.exit(1);
});
