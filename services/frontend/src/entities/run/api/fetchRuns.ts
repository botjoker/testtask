import { apiFetch } from '@/shared/api/client'
import type { Run } from '../model/types'

export function fetchRuns(): Promise<Run[]> {
  return apiFetch<Run[]>('/runs')
}
