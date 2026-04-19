import { Request, Response } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { sendSuccess } from '../utils/response.js'
import {
  createChurch,
  getMyChurch,
  resolveChurchBySlug,
} from '../services/church.service.js'
import { CreateChurchInput } from '../schemas/church.schema.js'

export const createChurchHandler = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const input = req.body as CreateChurchInput
    const church = await createChurch(input, req.user!.id)
    sendSuccess(res, 201, 'Church created successfully.', { church })
  },
)

export const getMyChurchHandler = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const church = await getMyChurch(req.user!.churchId!)
    sendSuccess(res, 200, 'Church retrieved.', { church })
  },
)

export const resolveChurchHandler = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const slug = req.params.slug as string
    const church = await resolveChurchBySlug(
      slug,
      req.user!.id,
      req.user!.churchId,
    )
    sendSuccess(res, 200, 'Church resolved.', {
      church,
      role: req.user!.role,
    })
  },
)
