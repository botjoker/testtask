import type { IDataSource } from '../../domain/interfaces/IDataSource'

export class HttpDataSource<T = Record<string, unknown>> implements IDataSource<T> {
  /** @param url Full URL to fetch. Must return a JSON array (or a single object wrapped in an array). */
  constructor(private readonly url: string) {}

  /** Fetches data from the configured URL. Query params are ignored — URL is fixed at construction time. */
  async fetch(_params: Record<string, unknown>): Promise<T[]> {
    const res = await fetch(this.url)
    if (!res.ok) throw new Error(`HTTP ${res.status} from ${this.url}`)
    const data = await res.json()
    return Array.isArray(data) ? data : [data]
  }
}
