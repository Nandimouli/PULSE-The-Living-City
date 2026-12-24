import { z } from 'zod';

export const updateProfileSchema = z.object({
  body: z
    .object({
      full_name: z.string().trim().min(2).max(100).optional(),
      avatar_url: z.string().url().max(500).nullable().optional(),
    })
    .refine((d) => Object.keys(d).length > 0, {
      message: 'Provide full_name or avatar_url to update.',
    }),
});
