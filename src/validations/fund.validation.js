import { z } from "zod";

const optionalDate = z
  .union([z.string().trim(), z.null()])
  .optional()
  .transform((value) => (value ? value : null))
  .refine((value) => value === null || !Number.isNaN(new Date(value).getTime()), "targetDate must be a valid date");

export const fundSchema = z.object({
  name: z.string().trim().min(1, "Fund name is required").max(60),
  kind: z.enum(["saving", "budget"]).optional().default("saving"),
  categoryIds: z.array(z.string().regex(/^[a-f\d]{24}$/i, "Invalid category id")).optional().default([]),
  icon: z.string().trim().max(40).optional(),
  color: z.string().trim().max(20).optional(),
  targetAmount: z.coerce.number().min(0).optional().default(0),
  targetDate: optionalDate,
  allocationPercent: z.coerce.number().min(0).max(100).optional().default(0),
  note: z.string().max(500).optional().default(""),
  archived: z.boolean().optional()
});

export const fundBodySchema = fundSchema.refine(
  (value) => value.kind !== "budget" || (value.categoryIds.length > 0 && value.targetAmount > 0),
  "Budget requires categories and a monthly limit"
);

export const fundEntrySchema = z.object({
  amount: z.coerce.number().refine((value) => value !== 0, "amount must not be 0"),
  date: z.string().trim().optional(),
  note: z.string().max(500).optional().default("")
});

export const fundEntriesBatchSchema = z.object({
  date: z.string().trim().optional(),
  note: z.string().max(500).optional().default(""),
  items: z
    .array(z.object({ fundId: z.string().min(1), amount: z.coerce.number().positive() }))
    .min(1, "items must not be empty")
});
