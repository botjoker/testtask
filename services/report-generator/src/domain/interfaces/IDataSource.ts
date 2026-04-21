export interface IDataSource<T = Record<string, unknown>> {
  /** Fetches raw records that will be passed to a renderer. */
  fetch(params: Record<string, unknown>): Promise<T[]>
}
