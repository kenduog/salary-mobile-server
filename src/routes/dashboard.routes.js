import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { adjustBalanceHandler, getDashboard } from "../controllers/dashboard.controller.js";
import { validate } from "../middlewares/validate.js";
import { adjustBalanceSchema } from "../validations/dashboard.validation.js";

const router = Router();

router.get("/", asyncHandler(getDashboard));
router.post("/balance", validate(adjustBalanceSchema), asyncHandler(adjustBalanceHandler));

export default router;
