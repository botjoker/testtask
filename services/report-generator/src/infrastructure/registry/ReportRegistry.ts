import type { IReportRegistry, ReportDefinition, ReportMeta } from '../../domain/interfaces/IReportRegistry'

export class ReportRegistry implements IReportRegistry {
  private readonly reports = new Map<string, ReportDefinition>()

  /** Adds a report definition to the registry. Overwrites if the same ID is registered twice. */
  register(def: ReportDefinition): void {
    this.reports.set(def.id, def)
  }

  /** Returns the full report definition by ID, or undefined if not registered. */
  get(id: string): ReportDefinition | undefined {
    return this.reports.get(id)
  }

  /** Returns metadata for all registered reports (without data source / renderer). */
  list(): ReportMeta[] {
    return Array.from(this.reports.values()).map(({ id, name, description, outputFormat }) => ({
      id, name, description, outputFormat,
    }))
  }
}
