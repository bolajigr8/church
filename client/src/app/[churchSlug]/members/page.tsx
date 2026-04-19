'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTenant } from '@/context/TenantContext'
import { MemberList } from '@/components/members/MemberList'
import { PageHeader } from '@/components/layout/PageHeader'
import { Spinner } from '@/components/ui/Spinner'
import { useMembers } from '@/hooks/useMember'

export default function MembersPage() {
  const { church, role } = useTenant()
  const router = useRouter()
  const { data: members, isLoading, error } = useMembers(church.slug)

  useEffect(() => {
    if (role !== 'admin') {
      router.replace(`/${church.slug}/dashboard`)
    }
  }, [role, church.slug, router])

  // Prevent flash of content before the redirect fires
  if (role !== 'admin') return null

  const count = members?.length ?? 0

  return (
    <div className='space-y-6'>
      <PageHeader
        title='Staff members'
        description={`${count} staff member${count !== 1 ? 's' : ''}`}
        action={
          <Link
            href={`/${church.slug}/members/add`}
            className='inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors'
          >
            Add member
          </Link>
        }
      />

      {isLoading && (
        <div className='flex justify-center py-20'>
          <Spinner size='lg' className='text-indigo-600' />
        </div>
      )}

      {error && (
        <div className='rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'>
          Failed to load members. Please refresh.
        </div>
      )}

      {!isLoading && !error && <MemberList members={members ?? []} />}
    </div>
  )
}
