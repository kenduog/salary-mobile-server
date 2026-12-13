import {
  addFundEntriesBatch,
  addFundEntry,
  createFund,
  deleteFund,
  deleteFundEntry,
  listFunds,
  updateFund
} from "../services/fund.service.js";

export async function getFunds(_req, res) {
  res.json({ success: true, data: await listFunds() });
}

export async function createFundHandler(req, res) {
  res.status(201).json({ success: true, data: await createFund(req.validatedBody), message: "Fund created" });
}

export async function updateFundHandler(req, res) {
  res.json({ success: true, data: await updateFund(req.params.id, req.validatedBody), message: "Fund updated" });
}

export async function deleteFundHandler(req, res) {
  await deleteFund(req.params.id);
  res.json({ success: true, message: "Fund deleted" });
}

export async function addFundEntryHandler(req, res) {
  res.status(201).json({ success: true, data: await addFundEntry(req.params.id, req.validatedBody) });
}

export async function deleteFundEntryHandler(req, res) {
  res.json({ success: true, data: await deleteFundEntry(req.params.id, req.params.entryId) });
}

export async function addFundEntriesBatchHandler(req, res) {
  res.status(201).json({ success: true, data: await addFundEntriesBatch(req.validatedBody) });
}
