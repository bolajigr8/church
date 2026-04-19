import { Request, Response } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { sendSuccess } from '../utils/response.js'
import { ApiError } from '../utils/ApiError.js'
import {
  addStaffMember,
  getStaffMembers,
  getStaffMemberById,
  removeStaffMember,
} from '../services/member.service.js'
import { AddStaffMemberInput } from '../schemas/member.schema.js'

export const addMemberHandler = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const input = req.body as AddStaffMemberInput
    const member = await addStaffMember(input, req.user!.churchId!)
    sendSuccess(res, 201, 'Staff member added successfully.', { member })
  },
)

export const getMembersHandler = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const members = await getStaffMembers(req.user!.churchId!)
    sendSuccess(res, 200, 'Staff members retrieved.', { members })
  },
)

export const getMemberByIdHandler = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string }
    if (!id) throw ApiError.badRequest('Member ID is required.')
    const member = await getStaffMemberById(id, req.user!.churchId!)
    sendSuccess(res, 200, 'Staff member retrieved.', { member })
  },
)

export const deleteMemberHandler = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string }
    if (!id) throw ApiError.badRequest('Member ID is required.')
    await removeStaffMember(id, req.user!.churchId!, req.user!.id)
    sendSuccess(res, 200, 'Staff member removed successfully.')
  },
)
