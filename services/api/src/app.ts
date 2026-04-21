import Fastify from 'fastify'
import cors from '@fastify/cors'
import type { CreateRunUseCase } from './application/use-cases/CreateRunUseCase'
import type { IRunRepository } from './domain/interfaces/IRunRepository'
import { reportsRoutes } from './presentation/routes/reports'
import { runsRoutes } from './presentation/routes/runs'

interface AppDeps {
  createRun: CreateRunUseCase
  runs: IRunRepository
  storageUrl: string
  logger?: boolean
}

export async function createApp(deps: AppDeps) {
  const app = Fastify({
    logger: deps.logger ?? false,
    ajv: {
      customOptions: {
        coerceTypes: false,
        removeAdditional: true,
      },
    },
  })
  await app.register(cors, { origin: true })

  app.get('/health', async () => ({ status: 'ok' }))
  reportsRoutes(app)
  runsRoutes(app, deps.createRun, deps.runs, deps.storageUrl)

  return app
}
