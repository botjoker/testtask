export interface IRenderer {
  /** Renders data rows into a binary buffer (XLSX, PDF, etc.). */
  render(data: unknown[]): Promise<Buffer>
}
