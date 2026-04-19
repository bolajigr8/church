import { Request, Response, NextFunction, RequestHandler } from 'express'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

// requireRole('admin') returns 403 if the authenticated user is not an admin.
// requireChurch        returns 403 if the user has not yet created/joined a church.

// Restricts the route to users whose role matches one of the allowed roles.

export const requireRole = (
  ...roles: Array<'admin' | 'member'>
): RequestHandler =>
  asyncHandler(
    async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
      if (!req.user) throw ApiError.unauthorized('Not authenticated.')

      if (!roles.includes(req.user.role)) {
        throw ApiError.forbidden(
          'You do not have permission to perform this action.',
        )
      }
      next()
    },
  )

// Ensures the user belongs to a church before accessing church scoped routes.

export const requireChurch: RequestHandler = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized('Not authenticated.')

    if (!req.user.churchId) {
      throw ApiError.forbidden(
        'You must create or belong to a church to access this resource.',
      )
    }
    next()
  },
)
