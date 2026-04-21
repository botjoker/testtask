import { apiFetch } from '@/shared/api/client'
import type { ReportMeta } from '../model/types'

export function fetchReports(): Promise<ReportMeta[]> {
  return apiFetch<ReportMeta[]>('/reports')
}
