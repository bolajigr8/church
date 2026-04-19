import type { StaffMember } from '@/types'
import { MemberCard } from './MemberCard'
import { EmptyState } from '@/components/ui/EmptyState'

export function MemberList({ members }: { members: StaffMember[] }) {
  if (members.length === 0) {
    return (
      <EmptyState
        title='No staff members yet'
        description='Add staff members so they can log in and access the church dashboard.'
      />
    )
  }

  return (
    <ul className='space-y-3' role='list'>
      {members.map((member) => (
        <li key={member.membershipId}>
          <MemberCard member={member} />
        </li>
      ))}
    </ul>
  )
}
