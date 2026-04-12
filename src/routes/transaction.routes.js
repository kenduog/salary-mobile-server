import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createTransactionHandler,
  deleteTransactionHandler,
  getTransactions,
  updateTransactionHandler
} from "../controllers/transaction.controller.js";
import { validate } from "../middlewares/validate.js";
import { createTransactionSchema } from "../validations/transaction.validation.js";

const router = Router();

router.get("/", asyncHandler(getTransactions));
router.post("/", validate(createTransactionSchema), asyncHandler(createTransactionHandler));
router.put("/:id", validate(createTransactionSchema), asyncHandler(updateTransactionHandler));
router.delete("/:id", asyncHandler(deleteTransactionHandler));

export default router;
