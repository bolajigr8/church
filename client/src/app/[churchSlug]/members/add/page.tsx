'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useTenant } from '@/context/TenantContext'
import { AddMemberForm } from '@/components/members/AddMemberForm'
import { PageHeader } from '@/components/layout/PageHeader'

export default function AddMemberPage() {
  const { church, role } = useTenant()
  const router = useRouter()

  useEffect(() => {
    if (role !== 'admin') router.replace(`/${church.slug}/dashboard`)
  }, [role, church.slug, router])

  if (role !== 'admin') return null

  return (
    <div className='mx-auto max-w-xl'>
      <div className='mb-8'>
        <PageHeader
          title='Add a staff member'
          description={`Adding to ${church.name}`}
        />
      </div>
      <div className='rounded-2xl border border-gray-200 bg-white p-8 shadow-sm'>
        <AddMemberForm />
      </div>
    </div>
  )
}
