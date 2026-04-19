'use client'

import type { StaffMember } from '@/types'
import { useAuth } from '@/context/AuthContext'
import { useTenant } from '@/context/TenantContext'
import { DeleteMemberButton } from './DeleteMemberButton'
import { Badge } from '@/components/ui/Badge'

interface MemberCardProps {
  member: StaffMember
}

export function MemberCard({ member }: MemberCardProps) {
  const { user } = useAuth()
  const { role, church } = useTenant()

  const initials = member.fullName
    .split(' ')
    .map((n) => n[0] ?? '')
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const isCurrentUser = user?.id === member.userId
  const canDelete = role === 'admin' && !isCurrentUser

  return (
    <div className='flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:border-indigo-100'>
      <div className='flex items-center gap-3'>
        <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700'>
          {initials}
        </div>
        <div>
          <div className='flex items-center gap-2'>
            <p className='text-sm font-medium text-gray-900'>
              {member.fullName}
            </p>
            {isCurrentUser && (
              <span className='text-xs text-gray-400'>(you)</span>
            )}
          </div>
          <p className='text-xs text-gray-500'>{member.email}</p>
        </div>
      </div>

      <div className='flex items-center gap-2'>
        <Badge
          label={member.role}
          variant={member.role === 'admin' ? 'success' : 'default'}
        />
        {canDelete && (
          <DeleteMemberButton
            membershipId={member.membershipId}
            memberName={member.fullName}
            churchSlug={church.slug}
          />
        )}
      </div>
    </div>
  )
}
