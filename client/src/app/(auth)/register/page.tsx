import Link from 'next/link'
import { RegisterForm } from '@/components/auth/RegisterForm'

export default function RegisterPage() {
  return (
    <div className='flex min-h-screen items-center justify-center px-4 py-12'>
      <div className='w-full max-w-md'>
        <div className='mb-8 text-center'>
          <h1 className='text-3xl font-bold text-indigo-600'>MultipliChurch</h1>
          <p className='mt-2 text-gray-500'>Create your account</p>
        </div>
        <div className='rounded-2xl border border-gray-200 bg-white p-8 shadow-sm'>
          <RegisterForm />
          <p className='mt-6 text-center text-sm text-gray-500'>
            Already have an account?{' '}
            <Link
              href='/login'
              className='font-medium text-indigo-600 hover:text-indigo-500'
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
