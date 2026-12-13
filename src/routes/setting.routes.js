import { Router } from "express";

import { validate } from "../middlewares/validate.js";
import { getAutoAllocateSetting, updateAutoAllocateSetting } from "../services/autoAllocate.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { autoAllocateSchema } from "../validations/setting.validation.js";

const router = Router();

router.get(
  "/auto-allocate",
  asyncHandler(async (_req, res) => {
    res.json({ success: true, data: await getAutoAllocateSetting() });
  })
);

router.put(
  "/auto-allocate",
  validate(autoAllocateSchema),
  asyncHandler(async (req, res) => {
    res.json({ success: true, data: await updateAutoAllocateSetting(req.validatedBody) });
  })
);

export default router;
