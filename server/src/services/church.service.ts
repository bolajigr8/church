import slugify from 'slugify'
import { ChurchModel, IChurch } from '../models/Church.js'
import { MembershipModel } from '../models/Membership.js'
import { ApiError } from '../utils/ApiError.js'
import { CreateChurchInput } from '../schemas/church.schema.js'

const generateUniqueSlug = async (name: string): Promise<string> => {
  const base = slugify(name, { lower: true, strict: true })
  const existing = await ChurchModel.findOne({ slug: base }).lean()

  if (!existing) return base

  const suffix = Math.random().toString(16).slice(2, 6)
  return `${base}-${suffix}`
}

export const createChurch = async (
  input: CreateChurchInput,
  userId: string,
): Promise<IChurch> => {
  const existingMembership = await MembershipModel.findOne({ userId }).lean()
  if (existingMembership) {
    throw ApiError.conflict('You already belong to a church.')
  }

  const slug = await generateUniqueSlug(input.name)

  const church = await ChurchModel.create({
    name: input.name,
    slug,
    ...(input.description !== undefined && { description: input.description }),
    createdBy: userId,
  })

  await MembershipModel.create({
    userId,
    churchId: church._id,
    role: 'admin',
  })

  return church
}

export const getMyChurch = async (churchId: string): Promise<IChurch> => {
  const church = await ChurchModel.findById(churchId).lean()
  if (!church) throw ApiError.notFound('Church not found.')
  return church
}

export const resolveChurchBySlug = async (
  slug: string,
  userId: string,
  userChurchId?: string,
): Promise<IChurch> => {
  const church = await ChurchModel.findOne({ slug }).lean()
  if (!church) throw ApiError.notFound('Church not found.')

  if (!userChurchId || church._id.toString() !== userChurchId) {
    throw ApiError.forbidden('You are not a member of this church.')
  }

  return church
}
