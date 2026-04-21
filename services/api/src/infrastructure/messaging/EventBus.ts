import amqplib, { type Channel, type ConsumeMessage } from 'amqplib'

export const EXCHANGE = 'platform.events'

export interface Event<T = unknown> {
  type: string
  id: string
  /** jobId — cross-service tracing ID passed through the entire job lifecycle. */
  correlationId: string
  timestamp: string
  payload: T
}

/** Creates a new event envelope with a generated ID and current timestamp. */
export function createEvent<T>(type: string, correlationId: string, payload: T): Event<T> {
  return {
    type,
    id: crypto.randomUUID(),
    correlationId,
    timestamp: new Date().toISOString(),
    payload,
  }
}

export class EventBus {
  private channel!: Channel

  /** Connects to RabbitMQ and asserts the platform.events topic exchange. */
  async connect(url: string): Promise<void> {
    const conn = await amqplib.connect(url)
    this.channel = await conn.createChannel()
    await this.channel.assertExchange(EXCHANGE, 'topic', { durable: true })
  }

  /** Binds a durable queue to the exchange and starts consuming matching events. */
  async subscribe(queue: string, routingKey: string, handler: (event: Event) => Promise<void>): Promise<void> {
    await this.channel.assertQueue(queue, { durable: true })
    await this.channel.bindQueue(queue, EXCHANGE, routingKey)
    this.channel.prefetch(1)

    this.channel.consume(queue, async (msg: ConsumeMessage | null) => {
      if (!msg) return
      try {
        const event = JSON.parse(msg.content.toString()) as Event
        await handler(event)
        this.channel.ack(msg)
      } catch (err) {
        console.error('Event handling failed:', err)
        this.channel.nack(msg, false, false)
      }
    })
  }

  /** Publishes an event using its type as the routing key. */
  publish<T>(event: Event<T>): void {
    this.channel.publish(EXCHANGE, event.type, Buffer.from(JSON.stringify(event)), { persistent: true })
  }
}
