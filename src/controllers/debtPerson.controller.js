import {
  createDebtPerson,
  deleteDebtPerson,
  listDebtPersons,
  updateDebtPerson
} from "../services/debtPerson.service.js";

export async function getDebtPersons(_req, res) {
  const data = await listDebtPersons();
  res.json({ success: true, data });
}

export async function createDebtPersonHandler(req, res) {
  const data = await createDebtPerson(req.validatedBody);
  res.status(201).json({ success: true, data, message: "Debt person created" });
}

export async function updateDebtPersonHandler(req, res) {
  const data = await updateDebtPerson(req.params.id, req.validatedBody);
  res.json({ success: true, data, message: "Debt person updated" });
}

export async function deleteDebtPersonHandler(req, res) {
  await deleteDebtPerson(req.params.id);
  res.json({ success: true, message: "Debt person deleted" });
}
