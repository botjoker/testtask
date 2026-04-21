import { ReportList } from '@/widgets/report-list'
import { RunList } from '@/widgets/run-list'
import { Separator } from '@/shared/ui/separator'

export function MainPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-10">
      <h1 className="text-2xl font-bold tracking-tight">Report Platform</h1>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Available Reports
        </h2>
        <ReportList />
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Recent Runs
        </h2>
        <RunList />
      </section>
    </div>
  )
}
