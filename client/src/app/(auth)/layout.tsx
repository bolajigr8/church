'use client'

import { useEffect, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { Spinner } from '@/components/ui/Spinner'

export default function AuthLayout({ children }: { children: ReactNode }) {
  const { user, isLoading, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return
    if (isAuthenticated) {
      router.replace(
        user?.churchSlug ? `/${user.churchSlug}/dashboard` : '/church/create',
      )
    }
  }, [isLoading, isAuthenticated, user, router])

  if (isLoading) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <Spinner size='lg' className='text-indigo-600' />
      </div>
    )
  }

  if (isAuthenticated) return null

  return (
    <div className='min-h-screen bg-linear-to-br from-indigo-50 via-white to-gray-50'>
      {children}
    </div>
  )
}
