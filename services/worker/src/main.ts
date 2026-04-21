import { EventBus, createEvent } from './EventBus'
import { routing } from './routing'

async function start() {
  const bus = new EventBus()
  await bus.connect(process.env.RABBITMQ_URL!)

  await bus.subscribe('worker.queue', 'job.created', async (event) => {
    const { jobType, ...rest } = event.payload as { jobType: string;[key: string]: unknown }
    const targetEvent = routing[jobType]

    if (!targetEvent) {
      console.error(`No routing for jobType: ${jobType}`)
      return
    }

    bus.publish(createEvent(targetEvent, event.correlationId, rest))
    console.log(`Routed: ${jobType} → ${targetEvent} (job: ${event.correlationId})`)
  })

  console.log('Worker ready, routing:', Object.keys(routing).join(', '))
}

start().catch((err) => { console.error(err); process.exit(1) })
