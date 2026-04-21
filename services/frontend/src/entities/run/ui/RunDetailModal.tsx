import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'
import { Separator } from '@/shared/ui/separator'
import { formatDate } from '@/shared/lib/format'
import { RunStatusBadge } from './RunStatusBadge'
import type { Run } from '../model/types'

interface Props {
  run: Run | null
  onClose: () => void
}

export function RunDetailModal({ run, onClose }: Props) {
  return (
    <Dialog open={!!run} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Run details</DialogTitle>
        </DialogHeader>
        {run && (
          <div className="flex flex-col gap-3 text-sm">
            <Row label="ID" value={run.id} mono />
            <Row label="Report" value={run.reportId} />
            <Row label="Status" value={<RunStatusBadge status={run.status} />} />
            <Separator />
            <Row label="Created" value={formatDate(run.createdAt)} />
            <Row label="Updated" value={formatDate(run.updatedAt)} />
            {run.fileId && <Row label="File ID" value={run.fileId} mono />}
            {run.error && (
              <div className="rounded-md bg-destructive/10 p-3 text-destructive text-xs font-mono">
                {run.error}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

function Row({
  label,
  value,
  mono,
}: {
  label: string
  value: React.ReactNode
  mono?: boolean
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-muted-foreground shrink-0">{label}</span>
      <span className={mono ? 'font-mono text-xs break-all text-right' : 'text-right'}>
        {value}
      </span>
    </div>
  )
}
