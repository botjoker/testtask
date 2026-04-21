import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table'
import { fetchRuns, RunStatusBadge, RunDetailModal, type Run } from '@/entities/run'
import { RunsFilter, useRunsFilter } from '@/features/filter-runs'
import { DownloadButton } from '@/features/download-run'
import { formatDate } from '@/shared/lib/format'

export function RunList() {
  const [selectedRun, setSelectedRun] = useState<Run | null>(null)

  const { data: runs = [], isLoading, error } = useQuery({
    queryKey: ['runs'],
    queryFn: fetchRuns,
    refetchInterval: (query) => {
      const hasPending = query.state.data?.some(
        (r) => r.status === 'PENDING' || r.status === 'RUNNING',
      )
      return hasPending ? 2000 : false
    },
  })

  const { search, setSearch, status, setStatus, filtered } = useRunsFilter(runs)

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading…</p>
  if (error) return <p className="text-destructive text-sm">Failed to load runs</p>

  return (
    <>
      <div className="flex flex-col gap-4">
        <RunsFilter
          search={search}
          onSearchChange={setSearch}
          status={status}
          onStatusChange={setStatus}
        />

        {filtered.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            {runs.length === 0
              ? 'No runs yet. Generate a report above.'
              : 'No runs match the filter.'}
          </p>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Report</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((run) => (
                  <TableRow
                    key={run.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedRun(run)}
                  >
                    <TableCell>{run.reportId}</TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <RunStatusBadge status={run.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(run.createdAt)}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      {run.status === 'COMPLETED' && <DownloadButton runId={run.id} />}
                      {run.status === 'FAILED' && (
                        <span className="text-destructive text-sm" title={run.error ?? ''}>
                          Error
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <RunDetailModal run={selectedRun} onClose={() => setSelectedRun(null)} />
    </>
  )
}
