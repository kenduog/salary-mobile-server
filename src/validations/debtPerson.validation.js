import { z } from "zod";

export const createDebtPersonSchema = z.object({
  name: z.string().trim().min(1, "Debt person name is required")
});
