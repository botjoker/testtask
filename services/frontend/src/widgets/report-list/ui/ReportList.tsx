import { useQuery } from '@tanstack/react-query'
import { ReportCard, fetchReports } from '@/entities/report'
import { GenerateReportForm } from '@/features/generate-report'

const PARAM_FIELDS: Record<string, Array<{ key: string; label: string; placeholder: string }>> = {
  'github-activity': [
    { key: 'username', label: 'GitHub username', placeholder: 'torvalds' },
  ],
}

export function ReportList() {
  const { data: reports, isLoading, error } = useQuery({
    queryKey: ['reports'],
    queryFn: fetchReports,
  })

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading…</p>
  if (error) return <p className="text-destructive text-sm">Failed to load reports</p>

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
      {reports?.map((r) => (
        <ReportCard key={r.id} report={r}>
          <GenerateReportForm reportId={r.id} paramFields={PARAM_FIELDS[r.id]} />
        </ReportCard>
      ))}
    </div>
  )
}
