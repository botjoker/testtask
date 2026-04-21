import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useRunsFilter } from './useRunsFilter'
import type { Run } from '@/entities/run'

const runs: Run[] = [
  { id: '1', reportId: 'orders-summary', status: 'COMPLETED', fileId: 'f1', error: null, createdAt: '', updatedAt: '' },
  { id: '2', reportId: 'github-activity', status: 'FAILED', fileId: null, error: 'timeout', createdAt: '', updatedAt: '' },
  { id: '3', reportId: 'orders-summary', status: 'PENDING', fileId: null, error: null, createdAt: '', updatedAt: '' },
]

describe('useRunsFilter', () => {
  it('returns all runs when search and status are at defaults', () => {
    const { result } = renderHook(() => useRunsFilter(runs))
    expect(result.current.filtered).toHaveLength(3)
  })

  it('filters by reportId search (case-insensitive)', () => {
    const { result } = renderHook(() => useRunsFilter(runs))
    act(() => result.current.setSearch('GITHUB'))
    expect(result.current.filtered).toHaveLength(1)
    expect(result.current.filtered[0].reportId).toBe('github-activity')
  })

  it('filters by status', () => {
    const { result } = renderHook(() => useRunsFilter(runs))
    act(() => result.current.setStatus('COMPLETED'))
    expect(result.current.filtered).toHaveLength(1)
    expect(result.current.filtered[0].id).toBe('1')
  })

  it('combines search and status filters', () => {
    const { result } = renderHook(() => useRunsFilter(runs))
    act(() => {
      result.current.setSearch('orders')
      result.current.setStatus('PENDING')
    })
    expect(result.current.filtered).toHaveLength(1)
    expect(result.current.filtered[0].id).toBe('3')
  })

  it('returns empty array when no runs match', () => {
    const { result } = renderHook(() => useRunsFilter(runs))
    act(() => result.current.setSearch('nonexistent-report'))
    expect(result.current.filtered).toHaveLength(0)
  })

  it('shows all runs when status is ALL', () => {
    const { result } = renderHook(() => useRunsFilter(runs))
    act(() => {
      result.current.setStatus('FAILED')
      result.current.setStatus('ALL')
    })
    expect(result.current.filtered).toHaveLength(3)
  })
})
