import { Badge } from '@/shared/ui/badge'
import type { RunStatus } from '../model/types'

const variantMap: Record<RunStatus, 'secondary' | 'outline' | 'default' | 'destructive'> = {
  PENDING: 'secondary',
  RUNNING: 'outline',
  COMPLETED: 'default',
  FAILED: 'destructive',
}

export function RunStatusBadge({ status }: { status: RunStatus }) {
  return <Badge variant={variantMap[status]}>{status}</Badge>
}
