import { z } from 'zod'

export const createChurchSchema = z.object({
  name: z
    .string()
    .trim()
    .nonempty('Church name is required.')
    .min(2, 'Church name must be at least 2 characters.')
    .max(100, 'Church name must not exceed 100 characters.'),
  description: z
    .string()
    .trim()
    .max(500, 'Description must not exceed 500 characters.')
    .optional(),
})

export type CreateChurchInput = z.infer<typeof createChurchSchema>
