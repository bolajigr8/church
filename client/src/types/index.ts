export interface User {
  id: string
  fullName: string
  email: string
  role: 'admin' | 'member'
  churchId: string | null
  churchSlug: string | null
  createdAt: string
  updatedAt: string
}

export interface Church {
  id: string
  name: string
  slug: string
  description?: string
  createdBy: string
  createdAt: string
  updatedAt: string
}

/**
 * A staff member — a real User account connected to the church via Membership.
 * membershipId is used for deletion since that's what the backend deletes.
 */
export interface StaffMember {
  membershipId: string
  userId: string
  fullName: string
  email: string
  role: 'admin' | 'member'
  churchId: string
  joinedAt: string
}

export interface ApiSuccessResponse<T> {
  success: true
  message: string
  data: T
}
