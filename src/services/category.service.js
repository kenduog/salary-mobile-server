import { Category } from "../models/Category.js";
import { Transaction } from "../models/Transaction.js";
import { HttpError } from "../utils/httpError.js";

export async function listCategories() {
  return Category.find().sort({ type: 1, name: 1 });
}

export async function createCategory(payload) {
  return Category.create(payload);
}

export async function findOrCreateCategory(name, type) {
  return Category.findOneAndUpdate(
    { name },
    { $setOnInsert: { name, type } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

export async function updateCategory(id, payload) {
  const updated = await Category.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true
  });

  if (!updated) {
    throw new HttpError(404, "Category not found");
  }

  return updated;
}

export async function deleteCategory(id) {
  const exists = await Transaction.exists({ categoryId: id });

  if (exists) {
    throw new HttpError(
      400,
      "Category is being used by transactions and cannot be deleted"
    );
  }

  const deleted = await Category.findByIdAndDelete(id);

  if (!deleted) {
    throw new HttpError(404, "Category not found");
  }
}
