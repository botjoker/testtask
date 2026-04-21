import { describe, it, expect, vi, beforeEach } from 'vitest'
import { CreateRunUseCase } from '../application/use-cases/CreateRunUseCase'
import type { IRunRepository, ReportRun } from '../domain/interfaces/IRunRepository'
import type { EventBus } from '../infrastructure/messaging/EventBus'

const mockRun: ReportRun = {
  id: 'run-uuid-123',
  reportId: 'orders-summary',
  status: 'PENDING',
  params: { year: '2024' },
  fileId: null,
  error: null,
  createdAt: new Date(),
  updatedAt: new Date(),
}

function makeMockRepo(run = mockRun): IRunRepository {
  return {
    create: vi.fn().mockResolvedValue(run),
    findById: vi.fn().mockResolvedValue(run),
    findAll: vi.fn().mockResolvedValue([run]),
  }
}

function makeMockBus(): Pick<EventBus, 'publish'> {
  return { publish: vi.fn() }
}

describe('CreateRunUseCase', () => {
  let repo: IRunRepository
  let bus: Pick<EventBus, 'publish'>
  let useCase: CreateRunUseCase

  beforeEach(() => {
    repo = makeMockRepo()
    bus = makeMockBus()
    useCase = new CreateRunUseCase(repo, bus as EventBus)
  })

  it('creates a run record in the repository', async () => {
    await useCase.execute('orders-summary', { year: '2024' })
    expect(repo.create).toHaveBeenCalledWith('orders-summary', { year: '2024' })
  })

  it('returns the created run', async () => {
    const result = await useCase.execute('orders-summary', {})
    expect(result).toEqual(mockRun)
  })

  it('publishes a job.created event with the correct shape', async () => {
    await useCase.execute('orders-summary', { year: '2024' })

    expect(bus.publish).toHaveBeenCalledOnce()
    const [event] = (bus.publish as ReturnType<typeof vi.fn>).mock.calls[0]

    expect(event.type).toBe('job.created')
    expect(event.correlationId).toBe(mockRun.id)
    expect(event.payload).toMatchObject({
      jobType: 'generate-report',
      reportId: 'orders-summary',
      params: { year: '2024' },
    })
  })

  it('publishes exactly once per execute call', async () => {
    await useCase.execute('orders-summary', {})
    expect(bus.publish).toHaveBeenCalledOnce()
  })
})
