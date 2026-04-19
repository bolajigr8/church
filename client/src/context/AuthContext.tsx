'use client'

import { createContext, useContext, type ReactNode } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import api, { type NormalizedError } from '@/lib/api'
import type { User, ApiSuccessResponse } from '@/types'

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  refetch: () => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const router = useRouter()

  const {
    data: user,
    isLoading,
    refetch: refetchUser,
  } = useQuery<User, NormalizedError>({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const { data } =
        await api.get<ApiSuccessResponse<{ user: User }>>('/auth/me')
      return data.data.user
    },
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })

  const { mutate: logoutMutate } = useMutation<void, NormalizedError>({
    mutationFn: () => api.post('/auth/logout'),
    onSettled: () => {
      queryClient.removeQueries({ queryKey: ['auth'] })
      queryClient.removeQueries({ queryKey: ['church'] })
      queryClient.removeQueries({ queryKey: ['members'] })
      router.push('/login')
    },
  })

  return (
    <AuthContext.Provider
      value={{
        user: user ?? null,
        isLoading,
        isAuthenticated: !!user,
        refetch: () => {
          void refetchUser()
        },
        logout: () => logoutMutate(),
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within <AuthProvider>.')
  return context
}
