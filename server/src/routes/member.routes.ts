import { Router } from 'express'
import { verifyToken } from '../middleware/auth.middleware.js'
import { requireChurch, requireRole } from '../middleware/rbac.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import { addStaffMemberSchema } from '../schemas/member.schema.js'
import {
  addMemberHandler,
  getMembersHandler,
  getMemberByIdHandler,
  deleteMemberHandler,
} from '../controllers/member.controller.js'

const router = Router()

router.use(verifyToken, requireChurch)

router.post(
  '/',
  requireRole('admin'),
  validate(addStaffMemberSchema),
  addMemberHandler,
)
router.get('/', getMembersHandler)
router.get('/:id', getMemberByIdHandler)
router.delete('/:id', requireRole('admin'), deleteMemberHandler)

export default router
