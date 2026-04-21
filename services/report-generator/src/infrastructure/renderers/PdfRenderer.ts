import puppeteer from 'puppeteer'
import { readFile } from 'fs/promises'
import type { IRenderer } from '../../domain/interfaces/IRenderer'

export class PdfRenderer implements IRenderer {
  /** @param templatePath Absolute path to an HTML template with a __DATA__ placeholder. */
  constructor(private readonly templatePath: string) {}

  /** Injects data into the HTML template and renders it to PDF via headless Chromium. */
  async render(data: unknown[]): Promise<Buffer> {
    const template = await readFile(this.templatePath, 'utf-8')
    const html = template.replace('__DATA__', JSON.stringify(data))

    const browser = await puppeteer.launch({
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    })

    try {
      const page = await browser.newPage()
      await page.setContent(html, { waitUntil: 'networkidle0' })
      const pdf = await page.pdf({ format: 'A4', printBackground: true })
      return Buffer.from(pdf)
    } finally {
      await browser.close()
    }
  }
}
