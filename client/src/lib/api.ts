import axios, { AxiosError } from 'axios'

export interface NormalizedError {
  message: string
  fieldErrors: Record<string, string>
  status: number
}

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  (response) => response,
  (
    error: AxiosError<{
      message: string
      errors?: Array<{ field: string; message: string }>
    }>,
  ): Promise<never> => {
    const normalized: NormalizedError = {
      message: error.response?.data?.message ?? 'An unexpected error occurred.',
      fieldErrors: {},
      status: error.response?.status ?? 500,
    }
    if (error.response?.data?.errors) {
      for (const { field, message } of error.response.data.errors) {
        normalized.fieldErrors[field] = message
      }
    }
    return Promise.reject(normalized)
  },
)

export default api
