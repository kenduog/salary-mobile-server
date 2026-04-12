import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createDebtPersonHandler,
  deleteDebtPersonHandler,
  getDebtPersons,
  updateDebtPersonHandler
} from "../controllers/debtPerson.controller.js";
import { validate } from "../middlewares/validate.js";
import { createDebtPersonSchema } from "../validations/debtPerson.validation.js";

const router = Router();

router.get("/", asyncHandler(getDebtPersons));
router.post("/", validate(createDebtPersonSchema), asyncHandler(createDebtPersonHandler));
router.put("/:id", validate(createDebtPersonSchema), asyncHandler(updateDebtPersonHandler));
router.delete("/:id", asyncHandler(deleteDebtPersonHandler));

export default router;
