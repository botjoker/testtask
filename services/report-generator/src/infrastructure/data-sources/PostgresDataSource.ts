import { Pool } from 'pg'
import type { QueryResultRow } from 'pg'
import type { IDataSource } from '../../domain/interfaces/IDataSource'

export class PostgresDataSource<T extends QueryResultRow = Record<string, unknown>> implements IDataSource<T> {
  constructor(
    private readonly pool: Pool,
    /** Parameterized SQL query. Values from params are passed in Object.values() order. */
    private readonly query: string,
  ) {}

  /** Executes the SQL query, passing params values as positional arguments ($1, $2, ...). */
  async fetch(params: Record<string, unknown>): Promise<T[]> {
    const values = Object.values(params)
    const { rows } = await this.pool.query<T>(this.query, values.length ? values : undefined)
    return rows
  }
}
