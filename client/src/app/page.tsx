'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { Spinner } from '@/components/ui/Spinner'

export default function RootPage() {
  const { user, isLoading, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return

    if (!isAuthenticated) {
      router.replace('/login')
    } else if (!user?.churchSlug) {
      router.replace('/church/create')
    } else {
      router.replace(`/${user.churchSlug}/dashboard`)
    }
  }, [isLoading, isAuthenticated, user, router])

  return (
    <div className='flex min-h-screen items-center justify-center'>
      <Spinner size='lg' className='text-indigo-600' />
    </div>
  )
}
