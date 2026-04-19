import { type ReactNode } from 'react'

interface FormFieldProps {
  label: string
  htmlFor: string
  error?: string
  hint?: string
  children: ReactNode
}

export function FormField({
  label,
  htmlFor,
  error,
  hint,
  children,
}: FormFieldProps) {
  return (
    <div className='space-y-1.5'>
      <label
        htmlFor={htmlFor}
        className='block text-sm font-medium text-gray-700'
      >
        {label}
      </label>
      {children}
      {hint && !error && <p className='text-xs text-gray-500'>{hint}</p>}
      {error && (
        <p className='text-xs text-red-600' role='alert'>
          {error}
        </p>
      )}
    </div>
  )
}
