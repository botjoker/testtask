import { Download } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { API_BASE } from '@/shared/config/env'

export function DownloadButton({ runId }: { runId: string }) {
  return (
    <Button variant="secondary" size="sm" asChild>
      <a href={`${API_BASE}/runs/${runId}/download`} download>
        <Download className="w-4 h-4 mr-1" />
        Download
      </a>
    </Button>
  )
}
