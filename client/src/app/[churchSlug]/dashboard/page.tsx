'use client'

import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { useTenant } from '@/context/TenantContext'
import { ChurchInfoCard } from '@/components/church/ChurchInfoCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { Spinner } from '@/components/ui/Spinner'
import { useMembers } from '@/hooks/useMember'

function AdminDashboard() {
  const { church, role } = useTenant()
  const { user } = useAuth()
  const { data: members, isLoading } = useMembers(church.slug)

  const firstName = user?.fullName.split(' ')[0] ?? ''

  return (
    <div className='space-y-8'>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description="Here's what's happening at your church."
        action={
          <Link
            href={`/${church.slug}/members/add`}
            className='inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors'
          >
            Add staff member
          </Link>
        }
      />

      <ChurchInfoCard church={church} memberCount={members?.length ?? 0} />

      <div className='rounded-xl border border-gray-200 bg-white p-6 shadow-sm'>
        <div className='mb-4 flex items-center justify-between'>
          <div>
            <h2 className='text-base font-semibold text-gray-900'>
              Staff members
            </h2>
            <p className='text-sm text-gray-500'>Recently added</p>
          </div>
          <Link
            href={`/${church.slug}/members`}
            className='text-sm font-medium text-indigo-600 hover:text-indigo-500'
          >
            View all →
          </Link>
        </div>

        {isLoading ? (
          <div className='flex justify-center py-8'>
            <Spinner className='text-indigo-600' />
          </div>
        ) : members && members.length > 0 ? (
          <ul className='divide-y divide-gray-100' role='list'>
            {members.slice(0, 5).map((member) => (
              <li
                key={member.membershipId}
                className='flex items-center justify-between py-3'
              >
                <div className='flex items-center gap-3'>
                  <div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700'>
                    {member.fullName
                      .split(' ')
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join('')
                      .toUpperCase()}
                  </div>
                  <div>
                    <p className='text-sm font-medium text-gray-900'>
                      {member.fullName}
                    </p>
                    <p className='text-xs text-gray-500'>{member.email}</p>
                  </div>
                </div>
                <Badge
                  label={member.role}
                  variant={member.role === 'admin' ? 'success' : 'default'}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className='py-6 text-center text-sm text-gray-500'>
            No staff members yet.{' '}
            <Link
              href={`/${church.slug}/members/add`}
              className='text-indigo-600 hover:underline'
            >
              Add your first one.
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}

function StaffDashboard() {
  const { user } = useAuth()
  const { church, role } = useTenant()

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '—'

  return (
    <div className='space-y-6'>
      <PageHeader
        title='My account'
        description={`Staff member at ${church.name}`}
      />

      <div className='rounded-xl border border-gray-200 bg-white p-6 shadow-sm'>
        <div className='flex items-center gap-4'>
          <div className='flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-700'>
            {user?.fullName
              .split(' ')
              .map((n) => n[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()}
          </div>
          <div>
            <h2 className='text-lg font-semibold text-gray-900'>
              {user?.fullName}
            </h2>
            <p className='text-sm text-gray-500'>{user?.email}</p>
          </div>
        </div>

        <dl className='mt-6 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-3'>
          <div>
            <dt className='text-xs font-medium uppercase tracking-wide text-gray-400'>
              Role
            </dt>
            <dd className='mt-1'>
              <Badge label={role} variant='default' />
            </dd>
          </div>
          <div>
            <dt className='text-xs font-medium uppercase tracking-wide text-gray-400'>
              Church
            </dt>
            <dd className='mt-1 text-sm font-medium text-gray-700'>
              {church.name}
            </dd>
          </div>
          <div>
            <dt className='text-xs font-medium uppercase tracking-wide text-gray-400'>
              Member since
            </dt>
            <dd className='mt-1 text-sm font-medium text-gray-700'>
              {joinedDate}
            </dd>
          </div>
        </dl>
      </div>

      {/* <div className='rounded-xl border border-gray-200 bg-white p-6 shadow-sm'>
        <h3 className='text-sm font-semibold text-gray-900'>Staff directory</h3>
        <p className='mt-1 text-sm text-gray-500'>
          View all staff members at {church.name}.
        </p>
        <div className='mt-4'>
          <Link
            href={`/${church.slug}/members`}
            className='inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-500'
          >
            View staff directory →
          </Link>
        </div>
      </div> */}
    </div>
  )
}

export default function DashboardPage() {
  const { role } = useTenant()

  return role === 'admin' ? <AdminDashboard /> : <StaffDashboard />
}
