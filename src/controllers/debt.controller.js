import {
  createDebt,
  deleteDebt,
  getDebtSummary,
  listDebts,
  repayDebt,
  updateDebt
} from "../services/debt.service.js";

export async function getDebts(req, res) {
  const data = await listDebts(req.query);
  res.json({ success: true, data });
}

export async function createDebtHandler(req, res) {
  const data = await createDebt(req.validatedBody);
  res.status(201).json({ success: true, data, message: "Debt created" });
}

export async function updateDebtHandler(req, res) {
  const data = await updateDebt(req.params.id, req.validatedBody);
  res.json({ success: true, data, message: "Debt updated" });
}

export async function deleteDebtHandler(req, res) {
  await deleteDebt(req.params.id, { withTransactions: req.query.withTransactions === "true" });
  res.json({ success: true, message: "Debt deleted" });
}

export async function repayDebtHandler(req, res) {
  const data = await repayDebt(req.params.id, req.validatedBody);
  res.json({ success: true, data, message: "Debt repayment recorded" });
}

export async function getDebtSummaryHandler(_req, res) {
  const data = await getDebtSummary();
  res.json({ success: true, data });
}
