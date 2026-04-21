import type { FastifyInstance } from 'fastify'
import type { CreateRunUseCase } from '../../application/use-cases/CreateRunUseCase'
import type { IRunRepository } from '../../domain/interfaces/IRunRepository'

export function runsRoutes(
  app: FastifyInstance,
  createRun: CreateRunUseCase,
  runs: IRunRepository,
  storageUrl: string,
): void {
  app.post<{ Params: { reportId: string }; Body: { params?: Record<string, unknown> } }>(
    '/reports/:reportId/runs',
    {
      schema: {
        params: {
          type: 'object',
          required: ['reportId'],
          properties: { reportId: { type: 'string', minLength: 1 } },
        },
        body: {
          type: 'object',
          properties: {
            params: { type: 'object', additionalProperties: { type: 'string' } },
          },
          additionalProperties: false,
        },
      },
    },
    async (req, reply) => {
      const run = await createRun.execute(req.params.reportId, req.body.params ?? {})
      return reply.status(202).send(run)
    },
  )

  app.get('/runs', async (_req, reply) => {
    return reply.send(await runs.findAll())
  })

  app.get<{ Params: { id: string } }>('/runs/:id', async (req, reply) => {
    const run = await runs.findById(req.params.id)
    if (!run) return reply.status(404).send({ error: 'Not found' })
    return reply.send(run)
  })

  app.get<{ Params: { id: string } }>('/runs/:id/download', async (req, reply) => {
    const run = await runs.findById(req.params.id)
    if (!run) return reply.status(404).send({ error: 'Not found' })
    if (run.status !== 'COMPLETED' || !run.fileId) {
      return reply.status(400).send({ error: 'Report is not ready' })
    }

    const res = await fetch(`${storageUrl}/files/${run.fileId}`)
    if (!res.ok) return reply.status(502).send({ error: 'Storage error' })

    const { url } = await res.json() as { url: string }
    return reply.redirect(url)
  })
}
