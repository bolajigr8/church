import { z } from 'zod'

export const addStaffMemberSchema = z.object({
  fullName: z
    .string()
    .trim()
    .nonempty('Full name is required.')
    .min(2, 'Full name must be at least 2 characters.')
    .max(100, 'Full name must not exceed 100 characters.'),
  email: z
    .string()
    .trim()
    .nonempty('Email is required.')
    .email('Please provide a valid email address.'),
  // Temporary password set by the admin.
  temporaryPassword: z
    .string()
    .nonempty('A temporary password is required.')
    .min(8, 'Password must be at least 8 characters.')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter.')
    .regex(/[0-9]/, 'Must contain at least one number.')
    .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character.'),
})

export type AddStaffMemberInput = z.infer<typeof addStaffMemberSchema>
