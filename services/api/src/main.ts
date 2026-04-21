import { Pool } from 'pg'
import { PostgresRunRepository } from './infrastructure/repositories/PostgresRunRepository'
import { EventBus } from './infrastructure/messaging/EventBus'
import { CreateRunUseCase } from './application/use-cases/CreateRunUseCase'
import { createApp } from './app'

async function start() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  const runRepository = new PostgresRunRepository(pool)

  const bus = new EventBus()
  await bus.connect(process.env.RABBITMQ_URL!)

  const createRun = new CreateRunUseCase(runRepository, bus)

  await bus.subscribe('api.started.queue', 'job.started', async (event) => {
    await pool.query(
      `UPDATE report_runs SET status='RUNNING', updated_at=NOW() WHERE id=$1`,
      [event.correlationId],
    )
    console.log(`Run started: ${event.correlationId}`)
  })

  await bus.subscribe('api.results.queue', 'job.completed', async (event) => {
    const { fileId } = event.payload as { fileId: string }
    await pool.query(
      `UPDATE report_runs SET status='COMPLETED', file_id=$1, updated_at=NOW() WHERE id=$2`,
      [fileId, event.correlationId],
    )
    console.log(`Run completed: ${event.correlationId}`)
  })

  await bus.subscribe('api.failures.queue', 'job.failed', async (event) => {
    const { error } = event.payload as { error: string }
    await pool.query(
      `UPDATE report_runs SET status='FAILED', error=$1, updated_at=NOW() WHERE id=$2`,
      [error, event.correlationId],
    )
    console.error(`Run failed: ${event.correlationId} — ${error}`)
  })

  const app = await createApp({ createRun, runs: runRepository, storageUrl: process.env.STORAGE_URL!, logger: true })

  const port = Number(process.env.PORT ?? 3000)
  await app.listen({ port, host: '0.0.0.0' })
}

start().catch((err) => { console.error(err); process.exit(1) })
