import type { FastifyInstance } from 'fastify'
import { uploadFile, getDownloadUrl, deleteFile } from '../minio-client'

/** Registers file storage routes: upload, get presigned URL, delete. */
export function filesRoutes(app: FastifyInstance): void {
  app.post('/files', async (req, reply) => {
    const data = await req.file()
    if (!data) return reply.status(400).send({ error: 'No file uploaded' })

    const buffer = await data.toBuffer()
    const fileId = await uploadFile(buffer, data.filename, data.mimetype)
    return reply.status(201).send({ fileId })
  })

  app.get<{ Params: { fileId: string } }>('/files/:fileId', async (req, reply) => {
    const url = await getDownloadUrl(req.params.fileId)
    return reply.send({ url })
  })

  app.delete<{ Params: { fileId: string } }>('/files/:fileId', async (req, reply) => {
    await deleteFile(req.params.fileId)
    return reply.status(204).send()
  })
}
