// TenantContext manages church-specific data and user roles scoped to the current [churchSlug] route.
// This separation keeps AuthContext focused on identity and allows for easier tenant switching without re-fetching global user data.

'use client'

import { createContext, useContext, type ReactNode } from 'react'
import type { Church } from '@/types'

interface TenantContextValue {
  church: Church
  role: 'admin' | 'member'
}

export const TenantContext = createContext<TenantContextValue | null>(null)

export function TenantProvider({
  children,
  church,
  role,
}: {
  children: ReactNode
  church: Church
  role: 'admin' | 'member'
}) {
  return (
    <TenantContext.Provider value={{ church, role }}>
      {children}
    </TenantContext.Provider>
  )
}

export function useTenant() {
  const context = useContext(TenantContext)
  if (!context)
    throw new Error('useTenant must be used within a [churchSlug] route.')
  return context
}
