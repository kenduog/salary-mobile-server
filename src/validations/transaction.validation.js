import { z } from "zod";

export const createTransactionSchema = z.object({
  categoryId: z.string().trim().min(1, "categoryId is required"),
  amount: z.coerce.number().positive("amount must be greater than 0"),
  note: z.string().trim().optional().default(""),
  date: z.string().trim().min(1, "date is required")
});
