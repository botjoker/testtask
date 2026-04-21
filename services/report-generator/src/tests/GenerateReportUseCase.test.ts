import { describe, it, expect, vi } from 'vitest'
import { GenerateReportUseCase } from '../application/use-cases/GenerateReportUseCase'
import type { IReportRegistry } from '../domain/interfaces/IReportRegistry'
import type { IDataSource } from '../domain/interfaces/IDataSource'
import type { IRenderer } from '../domain/interfaces/IRenderer'

function makeRegistry(overrides?: {
  id?: string
  outputFormat?: string
  data?: unknown[]
  buffer?: Buffer
}): IReportRegistry {
  const id = overrides?.id ?? 'test-report'
  const data = overrides?.data ?? [{ row: 1 }]
  const buffer = overrides?.buffer ?? Buffer.from('pdf-content')

  const dataSource: IDataSource = { fetch: vi.fn().mockResolvedValue(data) }
  const renderer: IRenderer = { render: vi.fn().mockResolvedValue(buffer) }

  return {
    get: vi.fn().mockReturnValue({
      id,
      name: 'Test Report',
      description: '',
      outputFormat: overrides?.outputFormat ?? 'xlsx',
      dataSource,
      renderer,
    }),
    list: vi.fn().mockReturnValue([]),
  }
}

describe('GenerateReportUseCase', () => {
  it('fetches data and renders the report', async () => {
    const registry = makeRegistry()
    const useCase = new GenerateReportUseCase(registry)

    const result = await useCase.execute('test-report', { year: '2024' })

    const report = (registry.get as ReturnType<typeof vi.fn>).mock.results[0].value
    expect(report.dataSource.fetch).toHaveBeenCalledWith({ year: '2024' })
    expect(report.renderer.render).toHaveBeenCalledWith([{ row: 1 }])
    expect(result.buffer).toBeInstanceOf(Buffer)
  })

  it('returns the correct filename and outputFormat', async () => {
    const registry = makeRegistry({ id: 'orders-summary', outputFormat: 'xlsx' })
    const useCase = new GenerateReportUseCase(registry)

    const result = await useCase.execute('orders-summary', {})

    expect(result.outputFormat).toBe('xlsx')
    expect(result.filename).toMatch(/^orders-summary-\d+\.xlsx$/)
  })

  it('throws when the report is not found', async () => {
    const registry: IReportRegistry = {
      get: vi.fn().mockReturnValue(undefined),
      list: vi.fn().mockReturnValue([]),
    }
    const useCase = new GenerateReportUseCase(registry)

    await expect(useCase.execute('nonexistent', {})).rejects.toThrow('Report not found')
  })
})
