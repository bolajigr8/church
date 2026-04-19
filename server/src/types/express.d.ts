import 'express'

declare module 'express' {
  interface Request {
    user?: {
      id: string
      email: string
      role: 'admin' | 'member'
      churchId?: string
      churchSlug?: string
    }
  }
}
