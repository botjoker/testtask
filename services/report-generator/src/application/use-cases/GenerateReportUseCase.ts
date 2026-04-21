import type { IReportRegistry } from '../../domain/interfaces/IReportRegistry'

export interface GenerateReportResult {
  buffer: Buffer
  filename: string
  outputFormat: string
}

export class GenerateReportUseCase {
  constructor(private readonly registry: IReportRegistry) {}

  /** Fetches data, renders the report, and returns the file buffer with its suggested filename. */
  async execute(
    reportId: string,
    params: Record<string, unknown>,
  ): Promise<GenerateReportResult> {
    const report = this.registry.get(reportId)
    if (!report) throw new Error(`Report not found: ${reportId}`)

    const data = await report.dataSource.fetch(params)
    const buffer = await report.renderer.render(data)
    const filename = `${report.id}-${Date.now()}.${report.outputFormat}`

    return { buffer, filename, outputFormat: report.outputFormat }
  }
}
