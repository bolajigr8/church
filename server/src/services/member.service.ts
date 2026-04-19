import { UserModel } from '../models/User.js'
import { MembershipModel, IMembership } from '../models/Membership.js'
import { ApiError } from '../utils/ApiError.js'
import { AddStaffMemberInput } from '../schemas/member.schema.js'
import mongoose from 'mongoose'

export interface StaffMemberResponse {
  membershipId: string
  userId: string
  fullName: string
  email: string
  role: 'admin' | 'member'
  churchId: string
  joinedAt: Date
}

const toStaffMemberResponse = (
  membership: IMembership & {
    userId: { _id: mongoose.Types.ObjectId; fullName: string; email: string }
  },
): StaffMemberResponse => ({
  membershipId: membership._id.toString(),
  userId: membership.userId._id.toString(),
  fullName: membership.userId.fullName,
  email: membership.userId.email,
  role: membership.role,
  churchId: membership.churchId.toString(),
  joinedAt: membership.createdAt,
})

export const addStaffMember = async (
  input: AddStaffMemberInput,
  churchId: string,
): Promise<StaffMemberResponse> => {
  const existingUser = await UserModel.findByEmail(input.email)
  if (existingUser) {
    throw ApiError.conflict(
      'An account with this email already exists. ' +
        'If this person already has an account, contact support to link them to your church.',
    )
  }

  // Password is hashed by the User model's pre-save hook
  const newUser = await UserModel.create({
    fullName: input.fullName,
    email: input.email,
    password: input.temporaryPassword,
  })

  const membership = await MembershipModel.create({
    userId: newUser._id,
    churchId,
    role: 'member',
  })

  return {
    membershipId: membership._id.toString(),
    userId: newUser._id.toString(),
    fullName: newUser.fullName,
    email: newUser.email,
    role: membership.role,
    churchId: membership.churchId.toString(),
    joinedAt: membership.createdAt,
  }
}

export const getStaffMembers = async (
  churchId: string,
): Promise<StaffMemberResponse[]> => {
  const memberships = await MembershipModel.find({ churchId })
    .populate<{
      userId: { _id: mongoose.Types.ObjectId; fullName: string; email: string }
    }>('userId', 'fullName email')
    .sort({ createdAt: -1 })
    .lean()

  return memberships.map(toStaffMemberResponse as any)
}

export const getStaffMemberById = async (
  membershipId: string,
  churchId: string,
): Promise<StaffMemberResponse> => {
  const membership = await MembershipModel.findOne({
    _id: membershipId,
    churchId,
  })
    .populate<{
      userId: { _id: mongoose.Types.ObjectId; fullName: string; email: string }
    }>('userId', 'fullName email')
    .lean()

  if (!membership) throw ApiError.notFound('Staff member not found.')

  return toStaffMemberResponse(membership as any)
}

export const removeStaffMember = async (
  membershipId: string,
  churchId: string,
  requestingUserId: string,
): Promise<void> => {
  const membership = await MembershipModel.findOne({
    _id: membershipId,
    churchId,
  }).lean()

  if (!membership) throw ApiError.notFound('Staff member not found.')

  if (membership.userId.toString() === requestingUserId) {
    throw ApiError.forbidden('You cannot remove yourself from the church.')
  }

  await MembershipModel.findByIdAndDelete(membershipId)
}
