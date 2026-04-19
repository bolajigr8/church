import { z } from 'zod'

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .nonempty('Email is required.')
    .email('Invalid email address.'),
  password: z.string().nonempty('Password is required.'),
})

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .nonempty('Full name is required.')
    .min(2)
    .max(100),
  email: z
    .string()
    .trim()
    .nonempty('Email is required.')
    .email('Invalid email address.'),
  password: z
    .string()
    .nonempty('Password is required.')
    .min(8, 'Must be at least 8 characters.')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter.')
    .regex(/[0-9]/, 'Must contain at least one number.')
    .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character.'),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
