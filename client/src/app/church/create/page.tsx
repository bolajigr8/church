'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { CreateChurchForm } from '@/components/church/CreateChurchForm'
import { Spinner } from '@/components/ui/Spinner'

export default function CreateChurchPage() {
  const { user, isLoading, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return
    if (!isAuthenticated) router.replace('/login')
    if (user?.churchSlug) router.replace(`/${user.churchSlug}/dashboard`)
  }, [isLoading, isAuthenticated, user, router])

  if (isLoading || !isAuthenticated || user?.churchSlug) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <Spinner size='lg' className='text-indigo-600' />
      </div>
    )
  }

  return (
    <div className='flex min-h-screen items-center justify-center bg-linear-to-br from-indigo-50 via-white to-gray-50 px-4 py-12'>
      <div className='w-full max-w-lg'>
        <div className='mb-8 text-center'>
          <h1 className='text-2xl font-bold text-gray-900'>
            Set up your church
          </h1>
          <p className='mt-2 text-sm text-gray-500'>
            You'll become the admin and get your own church URL.
          </p>
        </div>
        <div className='rounded-2xl border border-gray-200 bg-white p-8 shadow-sm'>
          <CreateChurchForm />
        </div>
      </div>
    </div>
  )
}
