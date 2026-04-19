'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api, { type NormalizedError } from '@/lib/api'
import type { StaffMember, ApiSuccessResponse } from '@/types'
import type { AddStaffMemberInput } from '@/schemas/member.schema'

export function useMembers(churchSlug: string | null | undefined) {
  return useQuery<StaffMember[], NormalizedError>({
    queryKey: ['members', churchSlug],
    queryFn: async () => {
      const { data } =
        await api.get<ApiSuccessResponse<{ members: StaffMember[] }>>(
          '/members',
        )
      return data.data.members
    },
    enabled: !!churchSlug,
  })
}

export function useAddMember(churchSlug: string) {
  const queryClient = useQueryClient()

  return useMutation<StaffMember, NormalizedError, AddStaffMemberInput>({
    mutationFn: async (input) => {
      const { data } = await api.post<
        ApiSuccessResponse<{ member: StaffMember }>
      >('/members', input)
      return data.data.member
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['members', churchSlug] })
    },
  })
}

export function useDeleteMember(churchSlug: string) {
  const queryClient = useQueryClient()

  return useMutation<void, NormalizedError, string>({
    mutationFn: (membershipId) => api.delete(`/members/${membershipId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['members', churchSlug] })
    },
  })
}
