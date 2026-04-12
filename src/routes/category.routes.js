import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createCategoryHandler,
  deleteCategoryHandler,
  getCategories,
  updateCategoryHandler
} from "../controllers/category.controller.js";
import { validate } from "../middlewares/validate.js";
import { createCategorySchema } from "../validations/category.validation.js";

const router = Router();

router.get("/", asyncHandler(getCategories));
router.post("/", validate(createCategorySchema), asyncHandler(createCategoryHandler));
router.put("/:id", validate(createCategorySchema), asyncHandler(updateCategoryHandler));
router.delete("/:id", asyncHandler(deleteCategoryHandler));

export default router;
