import { createCategory, deleteCategory, listCategories, updateCategory } from "../services/category.service.js";

export async function getCategories(_req, res) {
  const data = await listCategories();
  res.json({ success: true, data });
}

export async function createCategoryHandler(req, res) {
  const data = await createCategory(req.validatedBody);
  res.status(201).json({ success: true, data, message: "Category created" });
}

export async function updateCategoryHandler(req, res) {
  const data = await updateCategory(req.params.id, req.validatedBody);
  res.json({ success: true, data, message: "Category updated" });
}

export async function deleteCategoryHandler(req, res) {
  await deleteCategory(req.params.id);
  res.json({ success: true, message: "Category deleted" });
}
