'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import {
  addStaffMemberSchema,
  type AddStaffMemberInput,
} from '@/schemas/member.schema'
import { useTenant } from '@/context/TenantContext'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { FormField } from '@/components/ui/FormField'
import { useAddMember } from '@/hooks/useMember'

export function AddMemberForm() {
  const router = useRouter()
  const { church } = useTenant()
  const { mutate: addMember, isPending, error } = useAddMember(church.slug)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AddStaffMemberInput>({
    resolver: zodResolver(addStaffMemberSchema),
  })

  const onSubmit = (data: AddStaffMemberInput) => {
    addMember(data, {
      onSuccess: () => router.push(`/${church.slug}/members`),
      onError: (err) => {
        Object.entries(err.fieldErrors).forEach(([field, message]) => {
          setError(field as keyof AddStaffMemberInput, { message })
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
        label='Full name'
        htmlFor='fullName'
        error={errors.fullName?.message}
      >
        <Input
          id='fullName'
          type='text'
          placeholder='Jane Smith'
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
          placeholder='jane@church.com'
          error={errors.email?.message}
          {...register('email')}
        />
      </FormField>

      <FormField
        label='Temporary password'
        htmlFor='temporaryPassword'
        error={errors.temporaryPassword?.message}
        hint='Share this with the staff member. They should change it after first login.'
      >
        <Input
          id='temporaryPassword'
          type='text'
          placeholder='e.g. Welcome@2024'
          error={errors.temporaryPassword?.message}
          {...register('temporaryPassword')}
        />
      </FormField>

      <div className='flex gap-3 pt-2'>
        <Button
          type='button'
          variant='secondary'
          className='flex-1'
          onClick={() => router.push(`/${church.slug}/members`)}
        >
          Cancel
        </Button>
        <Button type='submit' isLoading={isPending} className='flex-1'>
          Add staff member
        </Button>
      </div>
    </form>
  )
}
