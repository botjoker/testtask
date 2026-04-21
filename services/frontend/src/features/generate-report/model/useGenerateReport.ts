import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/shared/api/client'
import type { Run } from '@/entities/run'

export function useGenerateReport(reportId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: Record<string, string>) =>
      apiFetch<Run>(`/reports/${reportId}/runs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ params }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['runs'] }),
  })
}
