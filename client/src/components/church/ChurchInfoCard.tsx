import type { Church } from '@/types'

interface ChurchInfoCardProps {
  church: Church
  memberCount: number
}

export function ChurchInfoCard({ church, memberCount }: ChurchInfoCardProps) {
  const since = new Date(church.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className='rounded-xl border border-gray-200 bg-white p-6 shadow-sm'>
      <div className='flex items-start justify-between gap-4'>
        <div>
          <h2 className='text-xl font-bold text-gray-900'>{church.name}</h2>
          {church.description && (
            <p className='mt-1 text-sm text-gray-500'>{church.description}</p>
          )}
          <p className='mt-1 text-xs text-gray-400 font-mono'>/{church.slug}</p>
        </div>
        <span className='inline-flex shrink-0 items-center rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700'>
          Active
        </span>
      </div>
      <dl className='mt-6 grid grid-cols-2 gap-4 border-t border-gray-100 pt-5'>
        <div>
          <dt className='text-xs font-medium uppercase tracking-wide text-gray-400'>
            Members
          </dt>
          <dd className='mt-1 text-3xl font-bold text-gray-900'>
            {memberCount}
          </dd>
        </div>
        <div>
          <dt className='text-xs font-medium uppercase tracking-wide text-gray-400'>
            Since
          </dt>
          <dd className='mt-1 text-sm font-medium text-gray-700'>{since}</dd>
        </div>
      </dl>
    </div>
  )
}
