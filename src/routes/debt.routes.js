import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createDebtHandler,
  deleteDebtHandler,
  getDebtSummaryHandler,
  getDebts,
  repayDebtHandler,
  updateDebtHandler
} from "../controllers/debt.controller.js";
import { validate } from "../middlewares/validate.js";
import { createDebtSchema, repayDebtSchema } from "../validations/debt.validation.js";

const router = Router();

router.get("/", asyncHandler(getDebts));
router.get("/report/summary", asyncHandler(getDebtSummaryHandler));
router.post("/", validate(createDebtSchema), asyncHandler(createDebtHandler));
router.post("/:id/repay", validate(repayDebtSchema), asyncHandler(repayDebtHandler));
router.put("/:id", validate(createDebtSchema), asyncHandler(updateDebtHandler));
router.delete("/:id", asyncHandler(deleteDebtHandler));

export default router;
