import { useQuery, QueryClient } from '@tanstack/react-query'
import type { Dashboard, Profile } from './types'

export const client = new QueryClient({
  defaultOptions: {
    queries: { retry: false, staleTime: 15000, refetchOnWindowFocus: false },
  },
})
export const demo = () => sessionStorage.getItem('skillbridge-demo') === '1'
export const uid = () => crypto.randomUUID()
export async function api<T>(
  path: string,
  data?: unknown,
  method = data === undefined ? 'GET' : 'POST',
): Promise<T> {
  const multipart = data instanceof FormData
  const response = await fetch('/api/' + path, {
    method,
    headers: {
      'X-Demo': demo() ? '1' : '0',
      ...(!multipart && data !== undefined
        ? { 'Content-Type': 'application/json' }
        : {}),
    },
    body: multipart ? data : JSON.stringify(data),
  })
  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(
      error.detail || 'Could not reach SkillBridge. Check the local server.',
    )
  }
  if (response.status === 204) return undefined as T
  if (response.headers.get('content-type')?.startsWith('audio/'))
    return (await response.blob()) as T
  return response.json()
}
export function useGet<T>(path: string, enabled = true) {
  return useQuery({
    queryKey: [path, demo()],
    queryFn: () => api<T>(path),
    enabled,
  })
}
export function useProfile() {
  return useGet<Profile | null>('profile')
}
export function useDashboard() {
  return useGet<Dashboard>('dashboard')
}
export async function refresh() {
  await Promise.all(
    ['dashboard', 'profile', 'health'].map((k) =>
      client.invalidateQueries({ queryKey: [k] }),
    ),
  )
}
export function switchProfile(d: boolean) {
  sessionStorage.setItem('skillbridge-demo', d ? '1' : '0')
  client.clear()
}
