/** Maps jobType values to their target routing keys on the platform.events exchange. */
export const routing: Record<string, string> = {
  'generate-report': 'report.execute',
  // 'send-invoice':   'invoice.send',
  // 'export-csv':     'csv.export',
}
