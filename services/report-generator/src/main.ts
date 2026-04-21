import { Pool } from 'pg'
import { ReportRegistry } from './infrastructure/registry/ReportRegistry'
import { createOrdersSummaryReport } from './infrastructure/registry/reports/orders-summary'
import { createGithubActivityReport } from './infrastructure/registry/reports/github-activity'
import { GenerateReportUseCase } from './application/use-cases/GenerateReportUseCase'
import { EventBus } from './infrastructure/messaging/EventBus'
import { createEvent } from './infrastructure/messaging/Event'

const QUEUE = 'report-generator.queue'

async function start() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })

  const registry = new ReportRegistry()
  registry.register(createOrdersSummaryReport(pool))
  registry.register(createGithubActivityReport())

  const generateReport = new GenerateReportUseCase(registry)
  const storageUrl = process.env.STORAGE_URL!

  const bus = new EventBus()
  await bus.connect(process.env.RABBITMQ_URL!)

  await bus.subscribe(QUEUE, 'report.execute', async (event) => {
    const { reportId, params } = event.payload as { reportId: string; params: Record<string, unknown> }
    const jobId = event.correlationId

    console.log(`Generating report: ${reportId} (job: ${jobId})`)
    bus.publish(createEvent('job.started', jobId, {}))

    try {
      const { buffer, filename } = await generateReport.execute(reportId, params ?? {})

      const form = new FormData()
      form.append('file', new Blob([new Uint8Array(buffer)]), filename)
      const uploadRes = await fetch(`${storageUrl}/files`, { method: 'POST', body: form })
      if (!uploadRes.ok) throw new Error(`Storage upload failed: ${uploadRes.status}`)
      const { fileId } = await uploadRes.json() as { fileId: string }

      bus.publish(createEvent('job.completed', jobId, { fileId }))
      console.log(`Done: ${reportId} → fileId: ${fileId}`)
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err)
      bus.publish(createEvent('job.failed', jobId, { error }))
      console.error(`Failed: ${reportId}:`, error)
    }
  })

  console.log('report-generator listening on report.execute')
}

start().catch((err) => { console.error(err); process.exit(1) })
