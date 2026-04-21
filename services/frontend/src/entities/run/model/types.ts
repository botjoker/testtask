export type RunStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED'

export interface Run {
  id: string
  reportId: string
  status: RunStatus
  fileId: string | null
  error: string | null
  createdAt: string
  updatedAt: string
}
