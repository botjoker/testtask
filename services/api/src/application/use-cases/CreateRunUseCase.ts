import type { IRunRepository, ReportRun } from '../../domain/interfaces/IRunRepository'
import { EventBus, createEvent } from '../../infrastructure/messaging/EventBus'

export class CreateRunUseCase {
  constructor(
    private readonly runs: IRunRepository,
    private readonly bus: EventBus,
  ) {}

  /** Creates a run record and publishes job.created to trigger async processing. */
  async execute(reportId: string, params: Record<string, unknown>): Promise<ReportRun> {
    const run = await this.runs.create(reportId, params)

    this.bus.publish(createEvent('job.created', run.id, {
      jobType: 'generate-report',
      reportId,
      params,
    }))

    return run
  }
}
