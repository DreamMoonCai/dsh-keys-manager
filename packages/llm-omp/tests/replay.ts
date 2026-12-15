/**
 * Recorded-event fixture helpers for the transport adapter tests.
 *
 * Each fixture is a JSONL script of omp `AssistantMessageEvent`s: one event per
 * line, in stream order. A script stands for one recorded turn — the same shape
 * omp pushes over a real `Run` stream, with the wire frames already decoded:
 * a text/reasoning block lifecycle plus the terminal `done`/`error` carrying
 * the assembled message and usage.
 *
 * The transport is scripted, not recorded from the network: the plan forbids
 * live endpoints, and the adapter under test only consumes this event level.
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import type {
  OmpAssistantMessageEvent,
  OmpContext,
  OmpCursorContext,
  OmpCursorModel,
  OmpCursorOptions,
  OmpCursorTransport,
  OmpDevinModel,
  OmpDevinOptions,
  OmpDevinTransport,
  OmpFactoryDroidModel,
  OmpFactoryDroidOptions,
  OmpFactoryDroidTransport,
} from '../src/omp.js'

const fixturesDir = join(dirname(fileURLToPath(import.meta.url)), 'fixtures')

/** Parse one JSONL fixture into its event script. */
export function recordedScript(name: string): OmpAssistantMessageEvent[] {
  return readFileSync(join(fixturesDir, name), 'utf8')
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .map((line, index) => {
      try {
        return JSON.parse(line) as OmpAssistantMessageEvent
      } catch {
        throw new Error(`fixture ${name} line ${index + 1} is not JSON`)
      }
    })
}

/** One Cursor transport invocation, captured for assertions about the projected request. */
export interface TransportCall {
  readonly model: OmpCursorModel
  readonly context: OmpCursorContext
  readonly options: OmpCursorOptions
}

/**
 * Build a Cursor transport that replays one fixture and records each invocation.
 * @param name - fixture file name under `tests/fixtures/`.
 * @returns the scripted transport plus the calls it received.
 */
export function scriptedTransport(name: string): { transport: OmpCursorTransport; calls: TransportCall[] } {
  const script = recordedScript(name)
  const calls: TransportCall[] = []
  return {
    calls,
    transport: async function* (model, context, options) {
      calls.push({ model, context, options })
      yield* script
    },
  }
}

/** One Devin transport invocation, captured for assertions about the projected request. */
export interface DevinTransportCall {
  readonly model: OmpDevinModel
  readonly context: OmpContext
  readonly options: OmpDevinOptions
}

export interface FactoryDroidTransportCall {
  readonly model: OmpFactoryDroidModel
  readonly context: OmpContext
  readonly options: OmpFactoryDroidOptions
}

/**
 * The Devin twin of {@link scriptedTransport}: same event scripts, the chat
 * route's model/options types.
 * @param name - fixture file name under `tests/fixtures/`.
 * @returns the scripted transport plus the calls it received.
 */
export function scriptedDevinTransport(name: string): {
  transport: OmpDevinTransport
  calls: DevinTransportCall[]
} {
  const script = recordedScript(name)
  const calls: DevinTransportCall[] = []
  return {
    calls,
    transport: async function* (model, context, options) {
      calls.push({ model, context, options })
      yield* script
    },
  }
}

export function scriptedFactoryDroidTransport(name: string): {
  transport: OmpFactoryDroidTransport
  calls: FactoryDroidTransportCall[]
} {
  const script = recordedScript(name)
  const calls: FactoryDroidTransportCall[] = []
  return {
    calls,
    transport: async function* (model, context, options) {
      calls.push({ model, context, options })
      yield* script
    },
  }
}
