import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { useGenerateReport } from '../model/useGenerateReport'

interface ParamField {
  key: string
  label: string
  placeholder: string
}

interface Props {
  reportId: string
  paramFields?: ParamField[]
}

export function GenerateReportForm({ reportId, paramFields = [] }: Props) {
  const [params, setParams] = useState<Record<string, string>>({})
  const mutation = useGenerateReport(reportId)

  return (
    <div className="flex flex-col gap-3">
      {paramFields.map(({ key, label, placeholder }) => (
        <div key={key} className="flex flex-col gap-1">
          <label className="text-sm text-muted-foreground">{label}</label>
          <Input
            placeholder={placeholder}
            value={params[key] ?? ''}
            onChange={(e) => setParams((p) => ({ ...p, [key]: e.target.value }))}
          />
        </div>
      ))}
      <Button onClick={() => mutation.mutate(params)} disabled={mutation.isPending}>
        {mutation.isPending ? 'Submitting…' : 'Generate'}
      </Button>
      {mutation.isError && (
        <p className="text-destructive text-sm">Failed to start run</p>
      )}
    </div>
  )
}
