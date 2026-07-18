import { z } from "zod";

export const createDebtSchema = z.object({
  personId: z.string().trim().min(1, "personId is required"),
  role: z.enum(["debtor", "creditor"]),
  amount: z.coerce.number().positive("amount must be greater than 0"),
  note: z.string().trim().optional().default(""),
  debtDate: z.string().trim().min(1, "debtDate is required")
});

export const repayDebtSchema = z.object({
  amount: z.coerce.number().positive("amount must be greater than 0"),
  date: z.string().trim().min(1).optional()
});
