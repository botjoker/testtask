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
