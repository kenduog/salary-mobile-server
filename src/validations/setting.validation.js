import { z } from "zod";

export const autoAllocateSchema = z.object({
  enabled: z.boolean(),
  categoryIds: z.array(z.string().regex(/^[a-f\d]{24}$/i, "Invalid category id")).default([])
});
