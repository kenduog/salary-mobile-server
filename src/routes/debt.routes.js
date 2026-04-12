import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createDebtHandler,
  deleteDebtHandler,
  getDebtSummaryHandler,
  getDebts,
  updateDebtHandler
} from "../controllers/debt.controller.js";
import { validate } from "../middlewares/validate.js";
import { createDebtSchema } from "../validations/debt.validation.js";

const router = Router();

router.get("/", asyncHandler(getDebts));
router.get("/report/summary", asyncHandler(getDebtSummaryHandler));
router.post("/", validate(createDebtSchema), asyncHandler(createDebtHandler));
router.put("/:id", validate(createDebtSchema), asyncHandler(updateDebtHandler));
router.delete("/:id", asyncHandler(deleteDebtHandler));

export default router;
