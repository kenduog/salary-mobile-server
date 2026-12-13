import { Router } from "express";

import {
  addFundEntriesBatchHandler,
  addFundEntryHandler,
  createFundHandler,
  deleteFundEntryHandler,
  deleteFundHandler,
  getFunds,
  updateFundHandler
} from "../controllers/fund.controller.js";
import { validate } from "../middlewares/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { fundBodySchema, fundEntriesBatchSchema, fundEntrySchema } from "../validations/fund.validation.js";

const router = Router();

router.get("/", asyncHandler(getFunds));
router.post("/", validate(fundBodySchema), asyncHandler(createFundHandler));
router.post("/entries/batch", validate(fundEntriesBatchSchema), asyncHandler(addFundEntriesBatchHandler));
router.put("/:id", validate(fundBodySchema), asyncHandler(updateFundHandler));
router.delete("/:id", asyncHandler(deleteFundHandler));
router.post("/:id/entries", validate(fundEntrySchema), asyncHandler(addFundEntryHandler));
router.delete("/:id/entries/:entryId", asyncHandler(deleteFundEntryHandler));

export default router;
