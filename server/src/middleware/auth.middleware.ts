import { Request, Response, NextFunction } from 'express'
import {
  extractTokenFromCookie,
  isTokenBlacklisted,
  verifyToken as verifyJwt,
} from '../services/token.service.js'
import { UserModel } from '../models/User.js'
import { MembershipModel } from '../models/Membership.js'
import { IChurch } from '../models/Church.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const verifyToken = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const token = extractTokenFromCookie(req)

    const blacklisted = await isTokenBlacklisted(token)
    if (blacklisted) {
      throw ApiError.unauthorized(
        'Your session is no longer valid. Please log in again.',
      )
    }

    const decoded = verifyJwt(token)

    const user = await UserModel.findById(decoded.id).select('-password').lean()
    if (!user) {
      throw ApiError.unauthorized('User account no longer exists.')
    }

    const membership = await MembershipModel.findOne({ userId: user._id })
      .populate<{ churchId: IChurch }>('churchId', 'slug')
      .lean()

    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: membership?.role ?? 'member',
      ...(membership?.churchId?._id !== undefined && {
        churchId: membership.churchId._id.toString(),
      }),
      ...(membership?.churchId?.slug !== undefined && {
        churchSlug: membership.churchId.slug,
      }),
    }

    next()
  },
)
