import mongoose from "mongoose";

import { Fund } from "../models/Fund.js";
import { HttpError } from "../utils/httpError.js";
import { parseDateInput } from "../utils/date.js";

function withBalance(fund) {
  const plain = typeof fund.toObject === "function" ? fund.toObject() : fund;
  const entries = [...(plain.entries || [])].sort((a, b) => new Date(b.date) - new Date(a.date));
  const balance = entries.reduce((sum, entry) => sum + entry.amount, 0);
  return { ...plain, entries, balance };
}

function assertId(id, label = "Fund") {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(404, `${label} not found`);
  }
}

async function getFundOrThrow(id) {
  assertId(id);
  const fund = await Fund.findById(id);
  if (!fund) {
    throw new HttpError(404, "Fund not found");
  }
  return fund;
}

function toDate(value) {
  return value ? parseDateInput(value, "date") : new Date();
}

export async function listFunds() {
  const funds = await Fund.find().sort({ archived: 1, createdAt: 1 });
  return funds.map(withBalance);
}

export async function createFund(payload) {
  const fund = await Fund.create({
    ...payload,
    targetDate: payload.targetDate ? parseDateInput(payload.targetDate, "targetDate") : null
  });
  return withBalance(fund);
}

export async function updateFund(id, payload) {
  const fund = await getFundOrThrow(id);
  Object.assign(fund, {
    ...payload,
    targetDate: payload.targetDate ? parseDateInput(payload.targetDate, "targetDate") : null
  });
  await fund.save();
  return withBalance(fund);
}

export async function deleteFund(id) {
  const fund = await getFundOrThrow(id);
  await fund.deleteOne();
}

export async function addFundEntry(id, payload) {
  const fund = await getFundOrThrow(id);
  const balance = fund.entries.reduce((sum, entry) => sum + entry.amount, 0);

  if (payload.amount < 0 && balance + payload.amount < 0) {
    throw new HttpError(400, "Withdrawal exceeds fund balance");
  }

  fund.entries.push({ amount: payload.amount, date: toDate(payload.date), note: payload.note || "" });
  await fund.save();
  return withBalance(fund);
}

export async function deleteFundEntry(id, entryId) {
  const fund = await getFundOrThrow(id);
  const entry = fund.entries.id(entryId);
  if (!entry) {
    throw new HttpError(404, "Fund entry not found");
  }
  entry.deleteOne();
  await fund.save();
  return withBalance(fund);
}

/** Nạp nhiều quỹ cùng lúc (dùng cho "Chia tiền"). */
export async function addFundEntriesBatch(payload) {
  const date = toDate(payload.date);
  const ids = payload.items.map((item) => item.fundId);
  ids.forEach((fundId) => assertId(fundId));
  const funds = await Fund.find({ _id: { $in: ids } });

  if (funds.length !== new Set(ids).size) {
    throw new HttpError(404, "Fund not found");
  }

  for (const item of payload.items) {
    const fund = funds.find((entry) => entry._id.toString() === item.fundId);
    fund.entries.push({ amount: item.amount, date, note: payload.note || "" });
  }

  await Promise.all(funds.map((fund) => fund.save()));
  return listFunds();
}
