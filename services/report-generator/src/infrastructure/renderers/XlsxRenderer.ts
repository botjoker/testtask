import ExcelJS from 'exceljs'
import type { IRenderer } from '../../domain/interfaces/IRenderer'

export interface ColumnDef {
  header: string
  key: string
  width?: number
}

export class XlsxRenderer implements IRenderer {
  constructor(private readonly columns: ColumnDef[]) {}

  /** Builds an XLSX workbook with a header row and data rows, returns it as a Buffer. */
  async render(data: unknown[]): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook()
    const sheet = workbook.addWorksheet('Report')

    sheet.columns = this.columns.map(c => ({
      header: c.header,
      key: c.key,
      width: c.width ?? 20,
    }))

    sheet.getRow(1).font = { bold: true }
    sheet.addRows(data as Record<string, unknown>[])

    return Buffer.from(await workbook.xlsx.writeBuffer())
  }
}
