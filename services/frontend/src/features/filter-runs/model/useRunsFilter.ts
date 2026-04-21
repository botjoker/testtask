import { useState, useMemo } from 'react'
import type { Run, RunStatus } from '@/entities/run'

export function useRunsFilter(runs: Run[]) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<RunStatus | 'ALL'>('ALL')

  const filtered = useMemo(() => {
    return runs.filter((r) => {
      const matchSearch = r.reportId.toLowerCase().includes(search.toLowerCase())
      const matchStatus = status === 'ALL' || r.status === status
      return matchSearch && matchStatus
    })
  }, [runs, search, status])

  return { search, setSearch, status, setStatus, filtered }
}
