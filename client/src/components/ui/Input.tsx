import { forwardRef, type InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ error, className = '', ...props }, ref) => (
    <input
      ref={ref}
      aria-invalid={!!error}
      className={[
        'block w-full rounded-lg border px-3 py-2 text-sm text-gray-900',
        'placeholder:text-gray-400',
        'focus:outline-none focus:ring-2 focus:border-transparent',
        'disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed',
        'transition-colors duration-150',
        error
          ? 'border-red-400 bg-red-50 focus:ring-red-400'
          : 'border-gray-300 bg-white focus:ring-indigo-500',
        className,
      ].join(' ')}
      {...props}
    />
  ),
)

Input.displayName = 'Input'
