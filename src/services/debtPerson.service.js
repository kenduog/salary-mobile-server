import { Debt } from "../models/Debt.js";
import { DebtPerson } from "../models/DebtPerson.js";
import { HttpError } from "../utils/httpError.js";

export async function listDebtPersons() {
  return DebtPerson.find().sort({ name: 1 });
}

export async function createDebtPerson(payload) {
  return DebtPerson.create(payload);
}

export async function updateDebtPerson(id, payload) {
  const updated = await DebtPerson.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true
  });

  if (!updated) {
    throw new HttpError(404, "Debt person not found");
  }

  return updated;
}

export async function deleteDebtPerson(id) {
  const exists = await Debt.exists({ personId: id });

  if (exists) {
    throw new HttpError(
      400,
      "Debt person already has debts and cannot be deleted"
    );
  }

  const deleted = await DebtPerson.findByIdAndDelete(id);

  if (!deleted) {
    throw new HttpError(404, "Debt person not found");
  }
}
