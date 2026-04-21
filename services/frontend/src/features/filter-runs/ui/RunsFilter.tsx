import { Input } from '@/shared/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select'
import type { RunStatus } from '@/entities/run'

const STATUSES: Array<RunStatus | 'ALL'> = ['ALL', 'PENDING', 'RUNNING', 'COMPLETED', 'FAILED']

interface Props {
  search: string
  onSearchChange: (v: string) => void
  status: RunStatus | 'ALL'
  onStatusChange: (v: RunStatus | 'ALL') => void
}

export function RunsFilter({ search, onSearchChange, status, onStatusChange }: Props) {
  return (
    <div className="flex gap-2 flex-wrap">
      <Input
        className="w-48"
        placeholder="Search by report…"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <Select value={status} onValueChange={(v) => onStatusChange(v as RunStatus | 'ALL')}>
        <SelectTrigger className="w-36">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUSES.map((s) => (
            <SelectItem key={s} value={s}>{s}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
