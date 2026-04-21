import { Pool } from 'pg'
import { PostgresDataSource } from '../../data-sources/PostgresDataSource'
import { XlsxRenderer } from '../../renderers/XlsxRenderer'
import type { ReportDefinition } from '../../../domain/interfaces/IReportRegistry'

export function createOrdersSummaryReport(pool: Pool): ReportDefinition {
  return {
    id: 'orders-summary',
    name: 'Orders Summary',
    description: 'Summary of all orders grouped by status',
    outputFormat: 'xlsx',
    dataSource: new PostgresDataSource(pool, `
      SELECT
        customer,
        product,
        amount::float,
        status,
        TO_CHAR(created_at, 'YYYY-MM-DD') AS date
      FROM orders
      ORDER BY created_at DESC
    `),
    renderer: new XlsxRenderer([
      { header: 'Customer', key: 'customer', width: 25 },
      { header: 'Product',  key: 'product',  width: 20 },
      { header: 'Amount',   key: 'amount',   width: 12 },
      { header: 'Status',   key: 'status',   width: 12 },
      { header: 'Date',     key: 'date',     width: 15 },
    ]),
  }
}
