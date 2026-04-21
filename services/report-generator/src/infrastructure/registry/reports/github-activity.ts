import { join } from 'path'
import { HttpDataSource } from '../../data-sources/HttpDataSource'
import { PdfRenderer } from '../../renderers/PdfRenderer'
import type { ReportDefinition } from '../../../domain/interfaces/IReportRegistry'

export function createGithubActivityReport(): ReportDefinition {
  return {
    id: 'github-activity',
    name: 'GitHub Activity',
    description: 'Latest public events from GitHub',
    outputFormat: 'pdf',
    dataSource: new HttpDataSource('https://api.github.com/events?per_page=30'),
    renderer: new PdfRenderer(join(__dirname, '../../../../templates/github-activity.html')),
  }
}
