'use client'

import { use, useEffect, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { TenantProvider } from '@/context/TenantContext'
import { useResolveChurch } from '@/hooks/useChurch'
import { Navbar } from '@/components/layout/Navbar'
import { Spinner } from '@/components/ui/Spinner'

interface TenantLayoutProps {
  children: ReactNode
  params: Promise<{ churchSlug: string }>
}

export default function TenantLayout({ children, params }: TenantLayoutProps) {
  const { churchSlug } = use(params)
  const { isLoading: authLoading, isAuthenticated } = useAuth()
  const router = useRouter()

  const {
    data: tenant,
    isLoading: tenantLoading,
    error: tenantError,
  } = useResolveChurch(churchSlug)

  useEffect(() => {
    if (authLoading) return

    if (!isAuthenticated) {
      router.replace('/login')
      return
    }

    if (tenantError) {
      const status = (tenantError as { status?: number }).status
      router.replace(status === 404 ? '/' : '/church/create')
    }
  }, [authLoading, isAuthenticated, tenantError, router])

  if (authLoading || tenantLoading) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <Spinner size='lg' className='text-indigo-600' />
      </div>
    )
  }

  if (!tenant) return null

  return (
    <TenantProvider church={tenant.church} role={tenant.role}>
      <div className='min-h-screen bg-gray-50'>
        <Navbar />
        <main className='mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8'>
          {children}
        </main>
      </div>
    </TenantProvider>
  )
}
