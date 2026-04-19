'use client'

import { Button } from '@/components/ui/Button'
import { useDeleteMember } from '@/hooks/useMember'

interface DeleteMemberButtonProps {
  membershipId: string
  memberName: string
  churchSlug: string
}

export function DeleteMemberButton({
  membershipId,
  memberName,
  churchSlug,
}: DeleteMemberButtonProps) {
  const { mutate: deleteMember, isPending } = useDeleteMember(churchSlug)

  const handleDelete = () => {
    if (
      !window.confirm(
        `Remove ${memberName} from this church? Their account will be preserved but they will lose access.`,
      )
    )
      return
    deleteMember(membershipId)
  }

  return (
    <Button
      variant='ghost'
      size='sm'
      isLoading={isPending}
      onClick={handleDelete}
      className='text-red-500 hover:bg-red-50 hover:text-red-700'
      aria-label={`Remove ${memberName}`}
    >
      Remove
    </Button>
  )
}
