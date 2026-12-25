/**
 * Adapter-level tests: the DSH seam contract over recorded Cursor turns.
 *
 * The transport is a scripted fake replaying the JSONL fixtures, so every
 * assertion here is about the adapter's own translation: the projected request
 * (token, signal, session, wire model id, headers), the exact `StreamChunk`
 * sequence, the catalog answers, and the typed failures for turns this task
 * cannot carry. No network is involved.
 */
import {
  LlmError,
  ReasoningEffortId,
  attributionHeaders,
  createSystemMessage,
  createUserMessage,
} from '@deepseek-ai/dsh-llm'
import type { ContentBlock, GenerateOptions, ModelModality, StreamChunk } from '@deepseek-ai/dsh-llm'
import { describe, expect, it } from 'vitest'

import { CURSOR_ROUTE, OmpCursorAdapter, UNKNOWN_MODEL, UNKNOWN_PROVIDER } from '../src/adapter.js'
import { CURSOR_MODELS } from '../src/catalog/cursor.js'
import { CONTENT_UNSUPPORTED, STREAM_CLOSED, projectRequest } from '../src/projection.js'
import { scriptedTransport } from './replay.js'

const SONNET = CURSOR_MODELS.find(row => row.id === 'claude-4.5-sonnet')
if (SONNET === undefined) throw new Error('the generated catalog lost claude-4.5-sonnet')

function request(extra: Partial<GenerateOptions> = {}): GenerateOptions {
  return {
    provider: CURSOR_ROUTE,
    model: 'claude-4.5-sonnet',
    system: 'You are terse.',
    messages: [
      createSystemMessage('recorded prompt'),
      createUserMessage({ content: [{ type: 'text', text: 'Hello' }], source: { kind: 'user' } }),
    ],
    ...extra,
  }
}

async function collect(stream: AsyncIterable<StreamChunk>): Promise<StreamChunk[]> {
  const chunks: StreamChunk[] = []
  for await (const chunk of stream) chunks.push(chunk)
  return chunks
}

function adapterFor(fixture: string): {
  adapter: OmpCursorAdapter
  calls: ReturnType<typeof scriptedTransport>['calls']
} {
  const { transport, calls } = scriptedTransport(fixture)
  return { adapter: new OmpCursorAdapter({ access: async () => 'test-token', transport }), calls }
}

describe('OmpCursorAdapter text streaming', () => {
  it('streams reasoning and text chunks with terminal usage and stop', async () => {
    const { adapter } = adapterFor('cursor-text.jsonl')
    const chunks = await collect(adapter.stream(request()))

    expect(chunks).toEqual([
      { type: 'block-start', index: 0, blockType: 'reasoning' },
      { type: 'reasoning-delta', index: 0, text: 'The user ' },
      { type: 'reasoning-delta', index: 0, text: 'greets me.' },
      { type: 'block-end', index: 0, block: { type: 'reasoning', text: 'The user greets me.' } },
      { type: 'block-start', index: 1, blockType: 'text' },
      { type: 'text-delta', index: 1, text: 'Hello ' },
      { type: 'text-delta', index: 1, text: 'from Cursor' },
      { type: 'block-end', index: 1, block: { type: 'text', text: 'Hello from Cursor' } },
      {
        type: 'usage',
        usage: { inputTokens: 1200, outputTokens: 34, totalTokens: 2034, cacheReadTokens: 800, reasoningTokens: 12 },
      },
      { type: 'finish', reason: { kind: 'stop' } },
    ])
  })

  it('hands the transport the catalog model, history, token, signal and routed wire id', async () => {
    const { adapter, calls } = adapterFor('cursor-text.jsonl')
    const controller = new AbortController()
    await collect(
      adapter.stream(
        request({
          reasoningEffort: ReasoningEffortId('high'),
          sessionId: 'session-1' as GenerateOptions['sessionId'],
          signal: controller.signal,
        }),
      ),
    )

    expect(calls).toHaveLength(1)
    const [call] = calls
    expect(call.model).toMatchObject({
      id: 'claude-4.5-sonnet',
      api: 'cursor-agent',
      provider: 'cursor',
      contextWindow: 200000,
      maxTokens: 64000,
      requiresGlyphTokenization: true,
    })
    expect(call.context).toEqual({
      systemPrompt: ['You are terse.', 'recorded prompt'],
      messages: [{ role: 'user', content: [{ type: 'text', text: 'Hello' }], timestamp: 0 }],
    })
    expect(call.options).toEqual({
      apiKey: 'test-token',
      signal: controller.signal,
      sessionId: 'session-1',
      wireModelId: 'claude-4.5-sonnet-thinking',
      headers: attributionHeaders(),
      providerSessionState: expect.any(Map),
    })
  })

  it('resolves a fresh token for every call', async () => {
    const { transport } = scriptedTransport('cursor-text.jsonl')
    let issued = 0
    const adapter = new OmpCursorAdapter({ access: async () => `token-${++issued}`, transport })
    await collect(adapter.stream(request()))
    await collect(adapter.stream(request()))

    expect(issued).toBe(2)
  })

  it('forwards the request signal to the access resolver, so a refresh can be abandoned', async () => {
    const { transport } = scriptedTransport('cursor-text.jsonl')
    const controller = new AbortController()
    let received: AbortSignal | undefined
    const adapter = new OmpCursorAdapter({
      access: async signal => {
        received = signal
        return 'test-token'
      },
      transport,
    })

    await collect(adapter.stream(request({ signal: controller.signal })))

    expect(received).toBe(controller.signal)
  })

  it('surfaces a dead sign-in from the resolver as REAUTH_REQUIRED before the transport runs', async () => {
    const { transport, calls } = scriptedTransport('cursor-text.jsonl')
    const adapter = new OmpCursorAdapter({
      access: async () => {
        throw LlmError.fromFailure({ message: 'llm-omp-transports: Cursor ended this session; sign in again', code: 'REAUTH_REQUIRED' })
      },
      transport,
    })

    // A live (unaborted) signal must not turn a credential failure into a
    // cancellation: only an aborting caller does that.
    const chunks = collect(adapter.stream(request({ signal: new AbortController().signal })))
    await expect(chunks).rejects.toMatchObject({ code: 'REAUTH_REQUIRED' })
    expect(calls).toHaveLength(0)
  })

  it('reports a refresh cancelled by the caller as one aborted finish', async () => {
    const { transport, calls } = scriptedTransport('cursor-text.jsonl')
    const controller = new AbortController()
    let reads = 0
    const adapter = new OmpCursorAdapter({
      access: async () => {
        reads += 1
        // The seam's resolver rejects with AbortError when the caller's signal
        // aborts mid-refresh; that is a cancellation, not a dead sign-in.
        controller.abort()
        throw new DOMException('The operation was aborted', 'AbortError')
      },
      transport,
    })

    const chunks = await collect(adapter.stream(request({ signal: controller.signal })))

    expect(chunks).toEqual([
      {
        type: 'finish',
        reason: {
          kind: 'aborted',
          failure: { message: 'llm-omp-transports: request aborted before it was sent', code: 'ABORTED' },
        },
      },
    ])
    expect(reads).toBe(1)
    expect(calls).toHaveLength(0)
  })

  it('cancels an already-aborted turn without a credential read or transport call', async () => {
    const { transport, calls } = scriptedTransport('cursor-text.jsonl')
    let reads = 0
    const adapter = new OmpCursorAdapter({
      access: async () => {
        reads += 1
        return 'test-token'
      },
      transport,
    })
    const controller = new AbortController()
    controller.abort()

    const chunks = await collect(adapter.stream(request({ signal: controller.signal })))

    expect(chunks).toEqual([
      {
        type: 'finish',
        reason: {
          kind: 'aborted',
          failure: { message: 'llm-omp-transports: request aborted before it was sent', code: 'ABORTED' },
        },
      },
    ])
    expect(reads).toBe(0)
    expect(calls).toHaveLength(0)
  })

  it('cancels a turn whose signal aborts while the credential is read', async () => {
    const { transport, calls } = scriptedTransport('cursor-text.jsonl')
    const controller = new AbortController()
    let reads = 0
    const adapter = new OmpCursorAdapter({
      access: async () => {
        reads += 1
        // The race the second check owns: abort lands during the read.
        controller.abort()
        return 'test-token'
      },
      transport,
    })

    const chunks = await collect(adapter.stream(request({ signal: controller.signal })))

    expect(chunks.at(-1)).toMatchObject({
      type: 'finish',
      reason: { kind: 'aborted', failure: { code: 'ABORTED' } },
    })
    expect(reads).toBe(1)
    expect(calls).toHaveLength(0)
  })

  it('refuses a blank credential before touching the transport', async () => {
    const { transport, calls } = scriptedTransport('cursor-text.jsonl')
    const adapter = new OmpCursorAdapter({ access: async () => '   ', transport })

    await expect(collect(adapter.stream(request()))).rejects.toMatchObject({ code: 'INVALID_CREDENTIAL' })
    expect(calls).toHaveLength(0)
  })

  it('labels a blank-credential refusal with the component id and the record key', async () => {
    const { transport } = scriptedTransport('cursor-text.jsonl')
    const adapter = new OmpCursorAdapter({ access: async () => '   ', transport })

    // The label is the operator's only clue which component owns the grant.
    await expect(collect(adapter.stream(request()))).rejects.toMatchObject({
      code: 'INVALID_CREDENTIAL',
      message: expect.stringMatching(/^llm-omp-transports: .* llm-omp-transports\/cursor is blank/),
    })
  })

  it('does not read the credential for a request the projection refuses', async () => {
    const { transport, calls } = scriptedTransport('cursor-text.jsonl')
    let reads = 0
    const adapter = new OmpCursorAdapter({
      access: async () => {
        reads += 1
        return 'test-token'
      },
      transport,
    })

    // An attachment reference the adapter cannot resolve is the refusal this
    // exercises now: the cursor route does carry images, so a block that still
    // fails is one whose bytes never arrived.
    await expect(
      collect(
        adapter.stream(
          request({
            messages: [
              createUserMessage({
                content: [{ type: 'image', attachment: { attachmentId: 'img', mediaType: 'image/png' } } as never],
                source: { kind: 'user' },
              }),
            ],
          }),
        ),
      ),
    ).rejects.toMatchObject({ code: CONTENT_UNSUPPORTED })
    expect(reads).toBe(0)
    expect(calls).toHaveLength(0)
  })

  it('forwards an image the attachment store resolves', async () => {
    const { transport, calls } = scriptedTransport('cursor-text.jsonl')
    const reads: string[] = []
    const adapter = new OmpCursorAdapter({
      access: async () => 'test-token',
      transport,
      attachments: () => ({
        readImage: async ref => {
          reads.push(String(ref.attachmentId))
          return { data: new Uint8Array([0x89, 0x50, 0x4e, 0x47]) }
        },
      }),
    })

    await collect(
      adapter.stream(
        request({
          messages: [
            createUserMessage({
              content: [
                { type: 'text', text: 'look' },
                {
                  type: 'image',
                  attachment: { attachmentId: 'img-1', mediaType: 'image/png', width: 1, height: 1, bytes: 4 },
                } as never,
              ],
              source: { kind: 'user' },
            }),
          ],
        }),
      ),
    )

    // One read, keyed by the reference, and the projected turn carries the bytes.
    expect(reads).toEqual(['img-1'])
    const first = calls[0]?.context.messages[0]
    const image = first?.content.find(block => block.type === 'image')
    expect(image).toEqual({ type: 'image', data: Buffer.from([0x89, 0x50, 0x4e, 0x47]).toString('base64'), mimeType: 'image/png' })
  })

  it('forwards an image a tool result carries', async () => {
    // A tool that reads a picture hands the bytes back in its result, and the
    // transport encodes that result as MCP image content. The adapter has to read
    // the reference there too, or the turn fails after the tool already ran.
    const { transport, calls } = scriptedTransport('cursor-text.jsonl')
    const reads: string[] = []
    const adapter = new OmpCursorAdapter({
      access: async () => 'test-token',
      transport,
      attachments: () => ({
        readImage: async ref => {
          reads.push(String(ref.attachmentId))
          return { data: new Uint8Array([0x89, 0x50, 0x4e, 0x47]) }
        },
      }),
    })

    await collect(
      adapter.stream(
        request({
          messages: [
            createUserMessage({ content: [{ type: 'text', text: 'read it' }], source: { kind: 'user' } }),
            {
              role: 'tool',
              content: [
                { type: 'text', text: 'here' },
                {
                  type: 'image',
                  attachment: { attachmentId: 'img-2', mediaType: 'image/png', width: 1, height: 1, bytes: 4 },
                },
              ],
              toolCallId: 'call-1',
              source: { kind: 'tool', callId: 'call-1' },
            },
          ],
        } as never),
      ),
    )

    expect(reads).toEqual(['img-2'])
    const result = calls[0]?.context.messages.find(message => message.role === 'toolResult')
    expect(result?.content.find(block => block.type === 'image')).toEqual({
      type: 'image',
      data: Buffer.from([0x89, 0x50, 0x4e, 0x47]).toString('base64'),
      mimeType: 'image/png',
    })
  })

  it('replaces an offloaded image with placeholder text without reading it', async () => {
    const { transport, calls } = scriptedTransport('cursor-text.jsonl')
    const adapter = new OmpCursorAdapter({
      access: async () => 'test-token',
      transport,
      attachments: () => ({
        readImage: async () => {
          throw new Error('an offloaded image must not be read')
        },
      }),
    })

    await collect(
      adapter.stream(
        request({
          messages: [
            createUserMessage({
              content: [
                { type: 'text', text: 'look' },
                {
                  type: 'image',
                  offloaded: true,
                  attachment: { attachmentId: 'img-3', mediaType: 'image/png', width: 1, height: 1, bytes: 4 },
                } as never,
              ],
              source: { kind: 'user' },
            }),
          ],
        }),
      ),
    )

    const first = calls[0]?.context.messages[0]
    expect(first?.content.some(block => block.type === 'image')).toBe(false)
    expect(first?.content.map(block => (block.type === 'text' ? block.text : '')).join('')).toContain('image omitted to fit request image limits')
  })

  it('resizes an image through the store request path when it exposes one', async () => {
    const { transport, calls } = scriptedTransport('cursor-text.jsonl')
    const targets: unknown[] = []
    const adapter = new OmpCursorAdapter({
      access: async () => 'test-token',
      transport,
      attachments: () => ({
        readImage: async () => ({ data: new Uint8Array([1, 2, 3]) }),
        readImageRequest: async (_ref, target) => {
          targets.push(target)
          return { data: new Uint8Array([0x89, 0x50, 0x4e, 0x47]), mediaType: 'image/jpeg', bytes: 4, width: 100, height: 50 }
        },
      }),
    })

    await collect(
      adapter.stream(
        request({
          messages: [
            createUserMessage({
              content: [
                {
                  type: 'image',
                  attachment: { attachmentId: 'img-4', mediaType: 'image/png', width: 4096, height: 2048, bytes: 9000000 },
                } as never,
              ],
              source: { kind: 'user' },
            }),
          ],
        }),
      ),
    )

    expect(targets).toEqual([{ width: 2896, height: 1448, maxImageBytes: 786432, imageTargetBytes: 786432 }])
    const image = calls[0]?.context.messages[0]?.content.find(block => block.type === 'image')
    expect(image).toEqual({ type: 'image', data: Buffer.from([0x89, 0x50, 0x4e, 0x47]).toString('base64'), mimeType: 'image/jpeg' })
  })

  it('fails with the offload count when retained images exceed the route budget', async () => {
    const { transport, calls } = scriptedTransport('cursor-text.jsonl')
    const adapter = new OmpCursorAdapter({
      access: async () => 'test-token',
      transport,
      attachments: () => ({
        readImage: async () => ({ data: new Uint8Array(900 * 1024) }),
      }),
    })
    const messages = Array.from({ length: 33 }, (_, index) =>
      createUserMessage({
        content: [
          {
            type: 'image',
            attachment: { attachmentId: `img-${index}`, mediaType: 'image/png', width: 1, height: 1, bytes: 1 },
          } as never,
        ],
        source: { kind: 'user' },
      }),
    )

    await expect(collect(adapter.stream(request({ messages })))).rejects.toMatchObject({ code: 'IMAGE_OFFLOAD_REQUIRED', failure: { offloadImages: 16 } })
    expect(calls).toHaveLength(0)
  })

  it('declares image only where the transport carries it, so text routes keep the fallback', async () => {
    const { adapter } = adapterFor('cursor-text.jsonl')
    const info = await adapter.resolveModel(CURSOR_ROUTE, 'claude-4.5-sonnet')

    expect(info.inputModalities).toContain('image')
  })
})

describe('OmpCursorAdapter catalog', () => {
  it('lists every pinned cursor model with its modalities', async () => {
    const { adapter } = adapterFor('cursor-text.jsonl')
    const models = await adapter.listModels(CURSOR_ROUTE)

    expect(models).toHaveLength(CURSOR_MODELS.length)
    // The row's own `input` is what gets advertised now that the cursor route
    // carries the bytes it references.
    expect(models.find(model => model.id === 'claude-4.5-sonnet')).toEqual({
      provider: 'cursor',
      id: 'claude-4.5-sonnet',
      name: 'Claude Sonnet 4.5',
      inputModalities: ['text', 'image'],
    })
    expect(models.every(model => model.provider === 'cursor' && model.name.length > 0)).toBe(true)
  })

  it('resolves context and reasoning efforts from the table', async () => {
    const { adapter } = adapterFor('cursor-text.jsonl')

    await expect(adapter.resolveModel(CURSOR_ROUTE, 'claude-4.5-sonnet')).resolves.toEqual({
      provider: 'cursor',
      id: 'claude-4.5-sonnet',
      name: 'Claude Sonnet 4.5',
      inputModalities: ['text', 'image'],
      context: { contextWindow: SONNET.contextWindow },
      reasoning: {
        efforts: [
          { id: 'minimal', name: 'Minimal' },
          { id: 'low', name: 'Low' },
          { id: 'medium', name: 'Medium' },
          { id: 'high', name: 'High' },
        ],
      },
    })
  })

  it('advertises no output cap, because nothing enforces one', async () => {
    // The seam turns `defaultMaxTokens` into a caller-visible `maxTokens` on
    // every request, and the projection ignores that field (Cursor's wire has no
    // per-request cap; the server applies the catalog limit), so advertising a
    // default would promise a cap nothing honors.
    const { adapter } = adapterFor('cursor-text.jsonl')

    const info = await adapter.resolveModel(CURSOR_ROUTE, 'claude-4.5-sonnet')
    expect(info).not.toHaveProperty('defaultMaxTokens')
  })

  it('omits reasoning for a model without thinking', async () => {
    const plain = CURSOR_MODELS.find(row => row.thinking === undefined)
    if (plain === undefined) throw new Error('the generated catalog lost a non-reasoning row')
    const { adapter } = adapterFor('cursor-text.jsonl')

    const info = await adapter.resolveModel(CURSOR_ROUTE, plain.id)
    expect(info.reasoning).toBeUndefined()
  })

  it('advertises only input modalities the projection accepts, on every row', async () => {
    // DSH forwards an image block to a model whose metadata says `image` and
    // skips its own image->text fallback, so an advertised modality the
    // projection refuses turns a user attachment into a hard failure. Whatever
    // `resolveModel` advertises, `projectRequest` must carry.
    const { adapter } = adapterFor('cursor-text.jsonl')
    const blockFor: Record<ModelModality, ContentBlock> = {
      text: { type: 'text', text: 'Hello' },
      image: {
        type: 'image',
        attachment: { attachmentId: 'img-1', mediaType: 'image/png', width: 1, height: 1, bytes: 1 },
      } as unknown as ContentBlock,
    }
    // The bytes the adapter would have read for that reference. An advertised
    // modality has to survive projection with its payload present, which is the
    // only state DSH reaches once it hands over the reference.
    const bytes = new Map([['img-1', { data: 'AA==', mimeType: 'image/png' }]])
    let checked = 0

    for (const row of CURSOR_MODELS) {
      const info = await adapter.resolveModel(CURSOR_ROUTE, row.id)
      for (const modality of info.inputModalities ?? []) {
        const messages = [createUserMessage({ content: [blockFor[modality]], source: { kind: 'user' } })]
        expect(
          () =>
            projectRequest(
              row,
              request({ model: row.id, messages }),
              'token',
              undefined,
              modality === 'image' ? bytes : undefined,
            ),
          `${row.id}/${modality}`,
        ).not.toThrow()
        checked += 1
      }
    }

    // Keep the filter honest: the catalog does advertise `image` on most rows,
    // so advertising `row.input` verbatim fails the loop above, and an empty
    // modality list cannot pass it vacuously.
    expect(CURSOR_MODELS.some(row => row.input.includes('image'))).toBe(true)
    expect(checked).toBeGreaterThanOrEqual(CURSOR_MODELS.length)
  })

  it('advertises only reasoning efforts the projection resolves, on every row', async () => {
    // The catalogue's public contract: whatever `resolveModel` offers must reach
    // the transport. 19 rows advertise efforts with no routing entry; those send
    // the row's own id (omp's own fallback) instead of throwing, so on each of
    // them every advertised effort is the same wire request — selection is a
    // wire-level no-op, exactly as in omp.
    const { adapter } = adapterFor('cursor-text.jsonl')
    let checked = 0

    for (const row of CURSOR_MODELS) {
      const info = await adapter.resolveModel(CURSOR_ROUTE, row.id)
      for (const effort of info.reasoning?.efforts ?? []) {
        const projected = projectRequest(row, request({ model: row.id, reasoningEffort: effort.id }), 'token')
        expect(projected.options.wireModelId, `${row.id}/${effort.id}`).toBe(
          row.thinking?.effortRouting?.[effort.id],
        )
        checked += 1
      }
    }

    // Guard the loop against going vacuous: the unrouted fallback is still
    // exercised by rows that advertise efforts without routing them.
    expect(
      CURSOR_MODELS.some(
        row =>
          row.thinking !== undefined && row.thinking.efforts.length > 0 && row.thinking.effortRouting === undefined,
      ),
    ).toBe(true)
    expect(checked).toBeGreaterThan(0)
  })

  it('refuses unlisted models and foreign routes', async () => {
    const { adapter } = adapterFor('cursor-text.jsonl')

    await expect(adapter.resolveModel(CURSOR_ROUTE, 'not-a-model')).rejects.toMatchObject({ code: UNKNOWN_MODEL })
    await expect(adapter.listModels('openai')).rejects.toMatchObject({ code: UNKNOWN_PROVIDER })
    await expect(
      collect(adapter.stream(request({ model: 'not-a-model' }))),
    ).rejects.toMatchObject({ code: UNKNOWN_MODEL })
  })

  it('advertises the full catalog for an empty allow-list', async () => {
    const { adapter } = adapterFor('cursor-text.jsonl')
    const empty = new OmpCursorAdapter({
      access: async () => 'test-token',
      transport: scriptedTransport('cursor-text.jsonl').transport,
      models: () => [],
    })

    expect(await empty.listModels(CURSOR_ROUTE)).toEqual(await adapter.listModels(CURSOR_ROUTE))
  })

  it('advertises only the configured allow-list', async () => {
    const adapter = new OmpCursorAdapter({
      access: async () => 'test-token',
      transport: scriptedTransport('cursor-text.jsonl').transport,
      models: () => ['claude-4.5-sonnet'],
    })

    const models = await adapter.listModels(CURSOR_ROUTE)
    expect(models.map(model => model.id)).toEqual(['claude-4.5-sonnet'])
    await expect(adapter.resolveModel(CURSOR_ROUTE, 'claude-4.5-sonnet')).resolves.toMatchObject({
      id: 'claude-4.5-sonnet',
    })
  })

  it('refuses a catalog id outside the allow-list without reading a credential', async () => {
    let reads = 0
    const blocked = CURSOR_MODELS.find(row => row.id !== 'claude-4.5-sonnet')
    if (blocked === undefined) throw new Error('the generated catalog has a single row')
    const adapter = new OmpCursorAdapter({
      access: async () => {
        reads += 1
        return 'test-token'
      },
      transport: scriptedTransport('cursor-text.jsonl').transport,
      models: () => ['claude-4.5-sonnet'],
    })

    await expect(adapter.resolveModel(CURSOR_ROUTE, blocked.id)).rejects.toMatchObject({ code: UNKNOWN_MODEL })
    await expect(
      collect(adapter.stream(request({ model: blocked.id }))),
    ).rejects.toMatchObject({ code: UNKNOWN_MODEL })
    expect(reads).toBe(0)
  })

  it('describes the route', async () => {
    const { adapter } = adapterFor('cursor-text.jsonl')
    expect(adapter.providerInfo(CURSOR_ROUTE)).toEqual({ id: 'cursor', name: 'Cursor' })
  })
})

describe('OmpCursorAdapter failures', () => {
  it.each([
    ['cursor-error-resource-exhausted.jsonl', 'RATE_LIMIT', 429],
    ['cursor-error-not-found.jsonl', 'NOT_FOUND', 404],
    ['cursor-error-provider-error.jsonl', 'SERVER', 503],
    ['cursor-error-conversation-too-long.jsonl', 'CONTEXT_WINDOW_EXCEEDED', 413],
  ])('maps %s to an error finish with %s', async (fixture, code, status) => {
    const { adapter } = adapterFor(fixture)
    const chunks = await collect(adapter.stream(request()))

    expect(chunks.map(chunk => chunk.type)).toEqual(['usage', 'finish'])
    expect(chunks.at(-1)).toMatchObject({ type: 'finish', reason: { kind: 'error', failure: { code, status } } })
  })

  it('fails a stream that ended without a terminal event', async () => {
    const { adapter } = adapterFor('cursor-open-stream.jsonl')

    await expect(collect(adapter.stream(request()))).rejects.toMatchObject({ code: STREAM_CLOSED })
    await expect(collect(adapter.stream(request()))).rejects.toBeInstanceOf(LlmError)
  })
})
