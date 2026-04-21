import { Pool } from 'pg'
import type { IRunRepository, ReportRun } from '../../domain/interfaces/IRunRepository'

export class PostgresRunRepository implements IRunRepository {
  constructor(private readonly pool: Pool) {}

  /** Inserts a new run with PENDING status. */
  async create(reportId: string, params: Record<string, unknown>): Promise<ReportRun> {
    const { rows } = await this.pool.query<ReportRun>(
      `INSERT INTO report_runs (report_id, params)
       VALUES ($1, $2)
       RETURNING id, report_id AS "reportId", status, params,
                 file_id AS "fileId", error, created_at AS "createdAt", updated_at AS "updatedAt"`,
      [reportId, JSON.stringify(params)],
    )
    return rows[0]
  }

  /** Returns a run by ID, or null if not found. */
  async findById(id: string): Promise<ReportRun | null> {
    const { rows } = await this.pool.query<ReportRun>(
      `SELECT id, report_id AS "reportId", status, params,
              file_id AS "fileId", error, created_at AS "createdAt", updated_at AS "updatedAt"
       FROM report_runs WHERE id = $1`,
      [id],
    )
    return rows[0] ?? null
  }

  /** Returns all runs ordered by creation date descending. */
  async findAll(): Promise<ReportRun[]> {
    const { rows } = await this.pool.query<ReportRun>(
      `SELECT id, report_id AS "reportId", status, params,
              file_id AS "fileId", error, created_at AS "createdAt", updated_at AS "updatedAt"
       FROM report_runs ORDER BY created_at DESC`,
    )
    return rows
  }
}
