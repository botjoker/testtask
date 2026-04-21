import { Card, CardContent, CardHeader } from '@/shared/ui/card'
import { Badge } from '@/shared/ui/badge'
import type { ReportMeta } from '../model/types'

interface Props {
  report: ReportMeta
  children?: React.ReactNode
}

export function ReportCard({ report, children }: Props) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <span className="font-semibold">{report.name}</span>
        <Badge variant={report.outputFormat === 'pdf' ? 'destructive' : 'secondary'}>
          {report.outputFormat.toUpperCase()}
        </Badge>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {children}
      </CardContent>
    </Card>
  )
}
