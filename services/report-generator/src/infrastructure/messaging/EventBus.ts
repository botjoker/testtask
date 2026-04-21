import amqplib, { type Channel, type ConsumeMessage } from 'amqplib'
import type { Event } from './Event'

export const EXCHANGE = 'platform.events'

export class EventBus {
  private channel!: Channel

  /** Connects to RabbitMQ and asserts the platform.events topic exchange. */
  async connect(url: string): Promise<void> {
    const conn = await amqplib.connect(url)
    this.channel = await conn.createChannel()
    await this.channel.assertExchange(EXCHANGE, 'topic', { durable: true })
  }

  /** Binds a durable queue to the exchange and starts consuming matching events. */
  async subscribe(
    queue: string,
    routingKey: string,
    handler: (event: Event) => Promise<void>,
  ): Promise<void> {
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
    this.channel.publish(
      EXCHANGE,
      event.type,
      Buffer.from(JSON.stringify(event)),
      { persistent: true },
    )
  }
}
