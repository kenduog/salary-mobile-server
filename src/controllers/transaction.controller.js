import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction
} from "../services/transaction.service.js";

export async function getTransactions(req, res) {
  const data = await listTransactions(req.query);
  res.json({ success: true, data });
}

export async function createTransactionHandler(req, res) {
  const data = await createTransaction(req.validatedBody);
  res.status(201).json({ success: true, data, message: "Transaction created" });
}

export async function updateTransactionHandler(req, res) {
  const data = await updateTransaction(req.params.id, req.validatedBody);
  res.json({ success: true, data, message: "Transaction updated" });
}

export async function deleteTransactionHandler(req, res) {
  await deleteTransaction(req.params.id);
  res.json({ success: true, message: "Transaction deleted" });
}
