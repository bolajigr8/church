import { z } from 'zod'

export const createChurchSchema = z.object({
  name: z.string().trim().nonempty('Church name is required.').min(2).max(100),
  description: z.string().trim().max(500).optional(),
})

export type CreateChurchInput = z.infer<typeof createChurchSchema>
