import Fastify from 'fastify'
import multipart from '@fastify/multipart'
import { filesRoutes } from './routes/files'

async function start() {
  const app = Fastify({ logger: true })
  await app.register(multipart)
  filesRoutes(app)

  const port = Number(process.env.PORT ?? 4000)
  await app.listen({ port, host: '0.0.0.0' })
}

start().catch((err) => { console.error(err); process.exit(1) })
