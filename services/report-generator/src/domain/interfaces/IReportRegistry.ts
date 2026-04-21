import type { IDataSource } from './IDataSource'
import type { IRenderer } from './IRenderer'

export interface ReportMeta {
  id: string
  name: string
  description: string
  outputFormat: 'xlsx' | 'pdf'
}

export interface ReportDefinition extends ReportMeta {
  dataSource: IDataSource
  renderer: IRenderer
}

export interface IReportRegistry {
  /** Returns the full report definition by ID, or undefined if not registered. */
  get(id: string): ReportDefinition | undefined

  /** Returns metadata for all registered reports (without data source / renderer). */
  list(): ReportMeta[]
}
