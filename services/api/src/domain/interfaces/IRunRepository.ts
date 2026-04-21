export type RunStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED'

export interface ReportRun {
  id: string
  reportId: string
  status: RunStatus
  params: Record<string, unknown> | null
  fileId: string | null
  error: string | null
  createdAt: Date
  updatedAt: Date
}

export interface IRunRepository {
  /** Inserts a new run with PENDING status and returns the created record. */
  create(reportId: string, params: Record<string, unknown>): Promise<ReportRun>

  /** Returns a run by ID, or null if not found. */
  findById(id: string): Promise<ReportRun | null>

  /** Returns all runs ordered by creation date descending. */
  findAll(): Promise<ReportRun[]>
}
