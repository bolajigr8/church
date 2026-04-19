import { type ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className='flex flex-col items-center justify-center py-20 text-center'>
      <div className='mb-4 rounded-full bg-gray-100 p-4'>
        <svg
          className='h-8 w-8 text-gray-400'
          fill='none'
          stroke='currentColor'
          viewBox='0 0 24 24'
          aria-hidden='true'
        >
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={1.5}
            d='M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z'
          />
        </svg>
      </div>
      <h3 className='text-base font-semibold text-gray-900'>{title}</h3>
      <p className='mt-1 max-w-xs text-sm text-gray-500'>{description}</p>
      {action && <div className='mt-6'>{action}</div>}
    </div>
  )
}
