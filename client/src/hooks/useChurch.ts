'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api, { type NormalizedError } from '@/lib/api'
import type { Church, ApiSuccessResponse } from '@/types'
import type { CreateChurchInput } from '@/schemas/church.schema'

/** Resolves a church by slug and validates membership. Used by tenant layout. */
export function useResolveChurch(slug: string) {
  return useQuery<
    { church: Church; role: 'admin' | 'member' },
    NormalizedError
  >({
    queryKey: ['church', 'resolve', slug],
    queryFn: async () => {
      const { data } = await api.get<
        ApiSuccessResponse<{ church: Church; role: 'admin' | 'member' }>
      >(`/churches/resolve/${slug}`)

      return data.data
    },
    retry: false, // 403 and 404 should surface immediately, not retry
    staleTime: 1000 * 60 * 5, // 5 min  church name/slug rarely changes
  })
}

export function useCreateChurch() {
  const queryClient = useQueryClient()

  return useMutation<Church, NormalizedError, CreateChurchInput>({
    mutationFn: async (input) => {
      const { data } = await api.post<ApiSuccessResponse<{ church: Church }>>(
        '/churches',
        input,
      )
      return data.data.church
    },
    onSuccess: (church) => {
      queryClient.setQueryData(['church', 'resolve', church.slug], {
        church,
        role: 'admin',
      })
      // Invalidate /me so AuthContext gets the updated churchId + churchSlug
      void queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })
    },
  })
}
