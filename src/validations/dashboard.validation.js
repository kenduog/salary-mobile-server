import { z } from "zod";

export const adjustBalanceSchema = z.object({
  amount: z.coerce.number().min(0, "amount must be zero or greater"),
  date: z.string().trim().min(1).optional()
});
