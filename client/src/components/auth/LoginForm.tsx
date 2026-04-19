'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { loginSchema, type LoginInput } from '@/schemas/auth.schema'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { FormField } from '@/components/ui/FormField'
import api, { type NormalizedError } from '@/lib/api'
import type { User, ApiSuccessResponse } from '@/types'

export function LoginForm() {
  const router = useRouter()
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) })

  const {
    mutate: login,
    isPending,
    error: mutationError,
  } = useMutation<{ user: User }, NormalizedError, LoginInput>({
    mutationFn: async (input) => {
      const { data } = await api.post<ApiSuccessResponse<{ user: User }>>(
        '/auth/login',
        input,
      )
      return data.data
    },
    onSuccess: ({ user }) => {
      /**
       * Invalidate the auth query so AuthContext refetches /me with the new
       * cookie. We then push to '/' — the root page waits for isLoading to
       * settle before routing, so the redirect always uses fresh user data
       * including churchSlug from the Membership lookup.
       *
       * Previously called refetch() directly which could no-op if the query
       * was in an error state from a prior 401.
       */
      void queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })

      // Route directly based on what we already know from the login response
      // rather than waiting for the root page — faster perceived navigation
      if (user.churchSlug) {
        router.push(`/${user.churchSlug}/dashboard`)
      } else {
        router.push('/church/create')
      }
    },
    onError: (error) => {
      Object.entries(error.fieldErrors).forEach(([field, message]) => {
        setError(field as keyof LoginInput, { message })
      })
    },
  })

  const hasGlobalError =
    mutationError && Object.keys(mutationError.fieldErrors).length === 0

  return (
    <form
      onSubmit={handleSubmit((data) => login(data))}
      className='space-y-5'
      noValidate
    >
      {hasGlobalError && (
        <div className='rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'>
          {mutationError.message}
        </div>
      )}

      <FormField
        label='Email address'
        htmlFor='email'
        error={errors.email?.message}
      >
        <Input
          id='email'
          type='email'
          autoComplete='email'
          placeholder='you@example.com'
          error={errors.email?.message}
          {...register('email')}
        />
      </FormField>

      <FormField
        label='Password'
        htmlFor='password'
        error={errors.password?.message}
      >
        <Input
          id='password'
          type='password'
          autoComplete='current-password'
          placeholder='••••••••'
          error={errors.password?.message}
          {...register('password')}
        />
      </FormField>

      <Button type='submit' isLoading={isPending} size='lg' className='w-full'>
        Sign in
      </Button>
    </form>
  )
}
