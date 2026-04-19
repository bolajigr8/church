import { Router } from 'express'
import { verifyToken } from '../middleware/auth.middleware.js'
import { requireChurch } from '../middleware/rbac.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import { createChurchSchema } from '../schemas/church.schema.js'
import {
  createChurchHandler,
  getMyChurchHandler,
  resolveChurchHandler,
} from '../controllers/church.controller.js'

const router = Router()

router.post('/', verifyToken, validate(createChurchSchema), createChurchHandler)

router.get('/me', verifyToken, requireChurch, getMyChurchHandler)

router.get('/resolve/:slug', verifyToken, resolveChurchHandler)

export default router
