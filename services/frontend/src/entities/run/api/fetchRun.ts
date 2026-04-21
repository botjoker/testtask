import { apiFetch } from '@/shared/api/client'
import type { Run } from '../model/types'

export function fetchRun(id: string): Promise<Run> {
  return apiFetch<Run>(`/runs/${id}`)
}
