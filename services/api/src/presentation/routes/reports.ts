import type { FastifyInstance } from 'fastify'

export interface ReportMeta {
  id: string
  name: string
  outputFormat: string
}

const REPORTS: ReportMeta[] = [
  { id: 'orders-summary',  name: 'Orders Summary',  outputFormat: 'xlsx' },
  { id: 'github-activity', name: 'GitHub Activity', outputFormat: 'pdf'  },
]

export function reportsRoutes(app: FastifyInstance): void {
  app.get('/reports', async (_req, reply) => {
    return reply.send(REPORTS)
  })
}
