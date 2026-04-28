import type { SessionDistrict, District } from '../types'

export async function fetchSession(): Promise<SessionDistrict[]> {
  const res = await fetch('/api/session')
  if (!res.ok) throw new Error(`fetchSession failed: ${res.status}`)
  const data = await res.json()
  return data.districts
}

export async function fetchDistrict(id: string): Promise<District> {
  const res = await fetch(`/api/district/${id}`)
  if (!res.ok) throw new Error(`fetchDistrict failed: ${res.status}`)
  return res.json()
}
