import { adjustBalance, getDashboardMetrics } from "../services/dashboard.service.js";

export async function getDashboard(req, res) {
  const now = new Date();
  const year = req.query.year || now.getFullYear();
  const month = req.query.month || now.getMonth() + 1;
  const data = await getDashboardMetrics(year, month);

  res.json({ success: true, data });
}

export async function adjustBalanceHandler(req, res) {
  const data = await adjustBalance(req.validatedBody);
  res.json({ success: true, data, message: "Balance adjusted" });
}
