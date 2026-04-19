'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { registerSchema, type RegisterInput } from '@/schemas/auth.schema'
import { useAuth } from '@/context/AuthContext'
import { Input } from '@/components/ui/Input'
import { FormField } from '@/components/ui/FormField'
import api, { type NormalizedError } from '@/lib/api'
import type { User, ApiSuccessResponse } from '@/types'
import { Button } from '../ui/Button'

export function RegisterForm() {
  const router = useRouter()
  const { refetch } = useAuth()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) })
  const {
    mutate: registerUser,
    isPending,
    error: mutationError,
  } = useMutation<{ user: User }, NormalizedError, RegisterInput>({
    mutationFn: async (input) => {
      const { data } = await api.post<ApiSuccessResponse<{ user: User }>>(
        '/auth/register',
        input,
      )
      return data.data
    },

    onSuccess: () => {
      refetch()
      router.push('/church/create')
    },

    onError: (error) => {
      Object.entries(error.fieldErrors).forEach(([field, message]) => {
        setError(field as keyof RegisterInput, { message })
      })
    },
  })
  const hasGlobalError =
    mutationError && Object.keys(mutationError.fieldErrors).length === 0

  return (
    <form
      onSubmit={handleSubmit((data) => registerUser(data))}
      className='space-y-5'
      noValidate
    >
      {hasGlobalError && (
        <div className='rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'>
          {mutationError.message}
        </div>
      )}

      <FormField
        label='Full name'
        htmlFor='fullName'
        error={errors.fullName?.message}
      >
        <Input
          id='fullName'
          type='text'
          autoComplete='name'
          placeholder='John Doe'
          error={errors.fullName?.message}
          {...register('fullName')}
        />
      </FormField>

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
        hint='Min 8 chars, one uppercase, one number, one special character.'
      >
        <Input
          id='password'
          type='password'
          autoComplete='new-password'
          placeholder='••••••••'
          error={errors.password?.message}
          {...register('password')}
        />
      </FormField>

      <Button type='submit' isLoading={isPending} size='lg' className='w-full'>
        Create account
      </Button>
    </form>
  )
}
