'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { useTenant } from '@/context/TenantContext'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

export function Navbar() {
  const { logout } = useAuth()
  const { church, role } = useTenant()
  const pathname = usePathname()

  const base = `/${church.slug}`

  const links = [
    { href: `${base}/dashboard`, label: 'Dashboard' },
    // Members page and Add member are admin-only
    ...(role === 'admin'
      ? [
          { href: `${base}/members`, label: 'Members' },
          { href: `${base}/members/add`, label: 'Add member' },
        ]
      : []),
  ]

  return (
    <nav className='border-b border-gray-200 bg-white'>
      <div className='mx-auto max-w-6xl px-4 sm:px-6 lg:px-8'>
        <div className='flex h-16 items-center justify-between'>
          <div className='flex items-center gap-8'>
            <Link
              href={`${base}/dashboard`}
              className='text-lg font-bold text-indigo-600'
            >
              {church.name}
            </Link>
            <div className='hidden sm:flex items-center gap-1'>
              {links.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={[
                    'rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    pathname === href
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                  ].join(' ')}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>

          <div className='flex items-center gap-3'>
            <Badge
              label={role}
              variant={role === 'admin' ? 'success' : 'default'}
            />
            <Button variant='secondary' size='sm' onClick={logout}>
              Sign out
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
