import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createApp } from '../app'
import type { IRunRepository, ReportRun } from '../domain/interfaces/IRunRepository'
import type { CreateRunUseCase } from '../application/use-cases/CreateRunUseCase'
import type { FastifyInstance } from 'fastify'

const baseRun: ReportRun = {
  id: 'run-abc',
  reportId: 'orders-summary',
  status: 'PENDING',
  params: {},
  fileId: null,
  error: null,
  createdAt: new Date('2024-01-01T00:00:00Z'),
  updatedAt: new Date('2024-01-01T00:00:00Z'),
}

function makeApp(overrides?: Partial<ReportRun>) {
  const run = { ...baseRun, ...overrides }

  const runs: IRunRepository = {
    create: vi.fn().mockResolvedValue(run),
    findById: vi.fn().mockResolvedValue(run),
    findAll: vi.fn().mockResolvedValue([run]),
  }

  const createRun = {
    execute: vi.fn().mockResolvedValue(run),
  } as unknown as CreateRunUseCase

  return createApp({ createRun, runs, storageUrl: 'http://storage:4000' })
}

describe('GET /health', () => {
  it('returns 200 with status ok', async () => {
    const app = await makeApp()
    const res = await app.inject({ method: 'GET', url: '/health' })
    expect(res.statusCode).toBe(200)
    expect(res.json()).toEqual({ status: 'ok' })
  })
})

describe('GET /reports', () => {
  it('returns the static list of reports', async () => {
    const app = await makeApp()
    const res = await app.inject({ method: 'GET', url: '/reports' })
    expect(res.statusCode).toBe(200)
    const body = res.json<Array<{ id: string }>>()
    expect(body.map((r) => r.id)).toContain('orders-summary')
    expect(body.map((r) => r.id)).toContain('github-activity')
  })
})

describe('POST /reports/:reportId/runs', () => {
  it('returns 202 with the created run', async () => {
    const app = await makeApp()
    const res = await app.inject({
      method: 'POST',
      url: '/reports/orders-summary/runs',
      payload: { params: { year: '2024' } },
    })
    expect(res.statusCode).toBe(202)
    expect(res.json().id).toBe('run-abc')
  })

  it('ignores unknown body fields (removeAdditional strips them)', async () => {
    const app = await makeApp()
    const res = await app.inject({
      method: 'POST',
      url: '/reports/orders-summary/runs',
      payload: { params: {}, unknownField: 'oops' },
    })
    expect(res.statusCode).toBe(202)
  })

  it('returns 400 when params values are not strings', async () => {
    const app = await makeApp()
    const res = await app.inject({
      method: 'POST',
      url: '/reports/orders-summary/runs',
      payload: { params: { year: 2024 } },
    })
    expect(res.statusCode).toBe(400)
  })
})

describe('GET /runs/:id', () => {
  it('returns the run when found', async () => {
    const app = await makeApp()
    const res = await app.inject({ method: 'GET', url: '/runs/run-abc' })
    expect(res.statusCode).toBe(200)
    expect(res.json().id).toBe('run-abc')
  })
})

describe('GET /runs/:id/download', () => {
  it('returns 400 when run is not COMPLETED', async () => {
    const app = await makeApp({ status: 'PENDING' })
    const res = await app.inject({ method: 'GET', url: '/runs/run-abc/download' })
    expect(res.statusCode).toBe(400)
  })

  it('redirects when run is COMPLETED', async () => {
    // mock fetch used inside the route
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ url: 'http://localhost:9000/reports/file.xlsx?signed=1' }),
    })
    vi.stubGlobal('fetch', mockFetch)

    const app = await makeApp({ status: 'COMPLETED', fileId: 'some-file-id' })
    const res = await app.inject({ method: 'GET', url: '/runs/run-abc/download' })
    expect(res.statusCode).toBe(302)
    expect(res.headers.location).toContain('localhost:9000')

    vi.unstubAllGlobals()
  })
})
