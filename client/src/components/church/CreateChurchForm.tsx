'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import {
  createChurchSchema,
  type CreateChurchInput,
} from '@/schemas/church.schema'
import { useCreateChurch } from '@/hooks/useChurch'
import { useAuth } from '@/context/AuthContext'
import { FormField } from '../ui/FormField'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'

export function CreateChurchForm() {
  const router = useRouter()
  const { refetch } = useAuth()
  const { mutate: createChurch, isPending, error } = useCreateChurch()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CreateChurchInput>({ resolver: zodResolver(createChurchSchema) })

  const onSubmit = (data: CreateChurchInput) => {
    createChurch(data, {
      onSuccess: async (church) => {
        // Refresh AuthContext so churchId + churchSlug are populated
        refetch()
        router.push(`/${church.slug}/dashboard`)
      },
      onError: (err) => {
        Object.entries(err.fieldErrors).forEach(([field, message]) => {
          setError(field as keyof CreateChurchInput, { message })
        })
      },
    })
  }

  const hasGlobalError = error && Object.keys(error.fieldErrors).length === 0

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='space-y-5' noValidate>
      {hasGlobalError && (
        <div className='rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'>
          {error.message}
        </div>
      )}

      <FormField
        label='Church name'
        htmlFor='name'
        error={errors.name?.message}
      >
        <Input
          id='name'
          type='text'
          placeholder='Grace Community Church'
          error={errors.name?.message}
          {...register('name')}
        />
      </FormField>

      <FormField
        label='Description'
        htmlFor='description'
        error={errors.description?.message}
        hint='Optional'
      >
        <textarea
          id='description'
          rows={3}
          placeholder='A welcoming community of believers…'
          className={[
            'block w-full rounded-lg border px-3 py-2 text-sm text-gray-900',
            'placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:border-transparent',
            'transition-colors duration-150 resize-none',
            errors.description
              ? 'border-red-400 bg-red-50 focus:ring-red-400'
              : 'border-gray-300 bg-white focus:ring-indigo-500',
          ].join(' ')}
          {...register('description')}
        />
      </FormField>

      <Button type='submit' isLoading={isPending} size='lg' className='w-full'>
        Create church
      </Button>
    </form>
  )
}
