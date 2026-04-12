import { Debt } from "../models/Debt.js";
import { DebtPerson } from "../models/DebtPerson.js";
import { parseDateInput } from "../utils/date.js";
import { HttpError } from "../utils/httpError.js";

function buildDebtFilter({ role, personId, fromDate, toDate }) {
  const filter = {};

  if (role) {
    if (!["debtor", "creditor"].includes(role)) {
      throw new HttpError(400, "role must be debtor or creditor");
    }

    filter.role = role;
  }

  if (personId) {
    filter.personId = personId;
  }

  if (fromDate || toDate) {
    filter.debtDate = {};

    if (fromDate) {
      filter.debtDate.$gte = parseDateInput(fromDate, "fromDate");
    }

    if (toDate) {
      filter.debtDate.$lte = parseDateInput(toDate, "toDate");
    }
  }

  return filter;
}

async function assertDebtPersonExists(personId) {
  const exists = await DebtPerson.exists({ _id: personId });

  if (!exists) {
    throw new HttpError(400, "Debt person does not exist");
  }
}

export async function listDebts(query) {
  return Debt.find(buildDebtFilter(query))
    .populate("personId")
    .sort({ debtDate: -1, createdAt: -1 });
}

export async function createDebt(payload) {
  await assertDebtPersonExists(payload.personId);

  const created = await Debt.create({
    ...payload,
    debtDate: parseDateInput(payload.debtDate, "debtDate")
  });

  return created.populate("personId");
}

export async function updateDebt(id, payload) {
  await assertDebtPersonExists(payload.personId);

  const updated = await Debt.findByIdAndUpdate(
    id,
    {
      ...payload,
      debtDate: parseDateInput(payload.debtDate, "debtDate")
    },
    {
      new: true,
      runValidators: true
    }
  ).populate("personId");

  if (!updated) {
    throw new HttpError(404, "Debt not found");
  }

  return updated;
}

export async function deleteDebt(id) {
  const deleted = await Debt.findByIdAndDelete(id);

  if (!deleted) {
    throw new HttpError(404, "Debt not found");
  }
}

export async function getDebtSummary() {
  return Debt.aggregate([
    {
      $group: {
        _id: {
          personId: "$personId",
          role: "$role"
        },
        totalAmount: { $sum: "$amount" }
      }
    },
    {
      $lookup: {
        from: DebtPerson.collection.name,
        localField: "_id.personId",
        foreignField: "_id",
        as: "person"
      }
    },
    {
      $unwind: {
        path: "$person",
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $project: {
        _id: 0,
        personId: "$_id.personId",
        role: "$_id.role",
        personName: "$person.name",
        totalAmount: 1
      }
    },
    {
      $sort: {
        personName: 1,
        role: 1
      }
    }
  ]);
}
