/**
 * Projection unit tests: request mapping and event translation.
 *
 * The request cases pin the seam contract (system prompt placement, history
 * roles, tool declarations and tool-result replay, effort → wire model routing,
 * and the typed refusals this task owns); the event cases pin block indexes,
 * terminal usage/finish mapping, tool-call translation, and the deliberate
 * failure modes for events the route cannot carry.
 */
import {
  ToolCallId,
  attributionHeaders,
  createAssistantMessage,
  createDeveloperMessage,
  createSystemMessage,
  createToolResultMessage,
  createUserMessage,
} from '@deepseek-ai/dsh-llm'
import type { GenerateOptions, StreamChunk, TokenUsage } from '@deepseek-ai/dsh-llm'
import { describe, expect, it } from 'vitest'

import { CURSOR_MODELS } from '../src/catalog/cursor.js'
import { DEVIN_MODELS } from '../src/catalog/devin.js'
import type { OmpAssistantMessage, OmpAssistantMessageEvent, OmpToolCallBlock, OmpUsage } from '../src/omp.js'
import {
  CONTENT_UNSUPPORTED,
  CURSOR_PROFILE,
  MALFORMED_TOOL_CALL,
  STREAM_CLOSED,
  TOOL_ALIAS_COLLISION,
  TOOL_ARGUMENTS_INVALID,
  UNKNOWN_EVENT,
  UNKNOWN_FINISH,
  UNSUPPORTED_REASONING_EFFORT,
  projectDevinRequest,
  projectEvents,
  projectRequest,
} from '../src/projection.js'

const SONNET = CURSOR_MODELS.find(row => row.id === 'claude-4.5-sonnet')
if (SONNET === undefined) throw new Error('the generated catalog lost claude-4.5-sonnet')
const PLAIN = CURSOR_MODELS.find(row => row.thinking === undefined)
if (PLAIN === undefined) throw new Error('the generated catalog lost a non-reasoning row')
/** An advertised `high` effort with no routing entry; omp resolves it to its own id. */
const UNROUTED = CURSOR_MODELS.find(
  row => row.thinking?.efforts.includes('high') === true && row.thinking.effortRouting?.high === undefined,
)
if (UNROUTED === undefined) throw new Error('the generated catalog has no unrouted high effort row')
/** A routed K3 row: the family whose thinking the transport replays. */
const K3 = CURSOR_MODELS.find(row => row.id === 'kimi-k3-high')
if (K3 === undefined) throw new Error('the generated catalog lost kimi-k3-high')
const DEVIN = DEVIN_MODELS[0]
if (DEVIN === undefined) throw new Error('the generated catalog lost its Devin rows')
const IMAGE = {
  type: 'image' as const,
  attachment: { attachmentId: 'img-1', mediaType: 'image/png', width: 1, height: 1, bytes: 1 },
}

function usage(overrides: Partial<OmpUsage> = {}): OmpUsage {
  return { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0, ...overrides }
}

function request(
  messages: GenerateOptions['messages'],
  extra: Partial<GenerateOptions<string>> = {},
): GenerateOptions<string> {
  return { provider: 'cursor', model: 'claude-4.5-sonnet', messages, ...extra }
}

async function collect(events: readonly OmpAssistantMessageEvent[], signal?: AbortSignal): Promise<StreamChunk[]> {
  const chunks: StreamChunk[] = []
  for await (const chunk of projectEvents(
    (async function* () {
      yield* events
    })(),
    CURSOR_PROFILE,
    signal,
  )) {
    chunks.push(chunk)
  }
  return chunks
}

describe('projectRequest', () => {
  it('moves the system prompt to the rule slot and keeps user turns in order', () => {
    const projected = projectRequest(
      SONNET,
      request([
        createSystemMessage('You are terse.'),
        createUserMessage({ content: [{ type: 'text', text: 'Hello' }], source: { kind: 'user' } }),
      ]),
      'token',
    )

    expect(projected.model.id).toBe('claude-4.5-sonnet')
    expect(projected.model.api).toBe('cursor-agent')
    expect(projected.model.provider).toBe('cursor')
    expect(projected.context.systemPrompt).toEqual(['You are terse.'])
    expect(projected.context.messages).toEqual([
      { role: 'user', content: [{ type: 'text', text: 'Hello' }], timestamp: 0 },
    ])
  })

  it('places a one-shot system argument ahead of system messages', () => {
    const projected = projectRequest(
      SONNET,
      request([createSystemMessage('recorded prompt'), createUserMessage({ content: [], source: { kind: 'user' } })], {
        system: 'one-shot prompt',
      }),
      'token',
    )

    expect(projected.context.systemPrompt).toEqual(['one-shot prompt', 'recorded prompt'])
  })

  it('keeps assistant text and reasoning as replayable history steps', () => {
    const projected = projectRequest(
      SONNET,
      request([
        createUserMessage({ content: [{ type: 'text', text: 'Hi' }], source: { kind: 'user' } }),
        createAssistantMessage({
          content: [
            { type: 'reasoning', text: 'thinking it over' },
            { type: 'text', text: 'Hi there' },
          ],
          source: { provider: 'cursor', model: 'claude-4.5-sonnet' },
        }),
        createUserMessage({ content: [{ type: 'text', text: 'Again' }], source: { kind: 'user' } }),
      ]),
      'token',
    )

    const assistant = projected.context.messages[1] as OmpAssistantMessage
    expect(assistant).toMatchObject({
      role: 'assistant',
      api: 'cursor-agent',
      provider: 'cursor',
      model: 'claude-4.5-sonnet',
      content: [
        { type: 'thinking', thinking: 'thinking it over' },
        { type: 'text', text: 'Hi there' },
      ],
      usage: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0 },
    })
  })

  it('keeps a foreign provider identity and drops its reasoning on same-id K3 history', () => {
    // `canReplayCursorThinking` keys on `api`/`provider`/`model`, and the
    // transport refuses a K3 target whose history names another model. A turn
    // produced by another route that happens to share the id must therefore
    // keep its own provider, and its reasoning must not be forwarded as
    // Cursor-native thinking.
    const projected = projectRequest(
      K3,
      request([
        createUserMessage({ content: [{ type: 'text', text: 'Hi' }], source: { kind: 'user' } }),
        createAssistantMessage({
          content: [
            { type: 'reasoning', text: 'foreign chain of thought' },
            { type: 'text', text: 'Hi there' },
          ],
          source: { provider: 'openai', model: 'kimi-k3-high' },
        }),
      ]),
      'token',
    )

    const assistant = projected.context.messages[1] as OmpAssistantMessage
    expect(assistant).toMatchObject({
      role: 'assistant',
      api: 'openai',
      provider: 'openai',
      model: 'kimi-k3-high',
      content: [{ type: 'text', text: 'Hi there' }],
    })
  })

  it('routes a reasoning effort to its wire model id', () => {
    const routed = projectRequest(SONNET, request([], { reasoningEffort: 'high' as never }), 'token')
    expect(routed.options.wireModelId).toBe('claude-4.5-sonnet-thinking')

    const unrouted = projectRequest(SONNET, request([]), 'token')
    expect(unrouted.options.wireModelId).toBeUndefined()
  })

  it('sends the row\'s own wire id for an advertised effort with no routing entry', () => {
    // omp's own resolution falls back to `requestModelId ?? id` for an effort
    // without a route, so the projection omits `wireModelId` and the transport
    // sends the row's own id. This is the fallback the unrouted catalog rows
    // depend on: without it, every effort they advertise throws.
    const projected = projectRequest(UNROUTED, request([], { reasoningEffort: 'high' as never }), 'token')

    expect(projected.options.wireModelId).toBeUndefined()
    expect(projected.model.id).toBe(UNROUTED.id)
  })

  it('refuses an effort the model does not advertise', () => {
    expect(() => projectRequest(SONNET, request([], { reasoningEffort: 'xhigh' as never }), 'token')).toThrowError(
      expect.objectContaining({ code: UNSUPPORTED_REASONING_EFFORT }),
    )
    expect(() => projectRequest(PLAIN, request([], { reasoningEffort: 'high' as never }), 'token')).toThrowError(
      expect.objectContaining({ code: UNSUPPORTED_REASONING_EFFORT }),
    )
  })

  it('refuses an inherited object key as a reasoning effort', () => {
    // `effortRouting` is a plain object: without an own-property check,
    // `toString` would be accepted as a wire model id.
    expect(() =>
      projectRequest(SONNET, request([], { reasoningEffort: 'toString' as never }), 'token'),
    ).toThrowError(expect.objectContaining({ code: UNSUPPORTED_REASONING_EFFORT }))
  })

  it('sends no wire model override when no effort is selected', () => {
    // No effort selected stays the transport's own default on every row.
    expect(projectRequest(PLAIN, request([]), 'token').options.wireModelId).toBeUndefined()
  })

  it('ignores advisory request fields the Cursor wire cannot carry', () => {
    // `maxTokens`, `temperature`, `stop` and `purpose` have no field on Cursor's
    // agent protocol, so they are advisory here: never forwarded, never a throw.
    const projected = projectRequest(
      SONNET,
      request([], { maxTokens: 1024, temperature: 0.2, stop: ['\n\nUser:'], purpose: 'compaction' }),
      't',
    )

    expect(projected.options).toEqual({ apiKey: 't', headers: attributionHeaders() })
  })

  it('projects a compaction-shaped request instead of refusing its purpose and cap', () => {
    // DSH's compaction producer (`dsh-compaction-basic`) always sets `purpose`
    // and forwards a configured `maxTokens`; refusing either would kill every
    // compaction before the transport. Both are ignored, so the compacted
    // history projects exactly like any other turn.
    const projected = projectRequest(
      SONNET,
      request(
        [
          createSystemMessage('Summarize the conversation.'),
          createUserMessage({ content: [{ type: 'text', text: 'Hi' }], source: { kind: 'user' } }),
          createAssistantMessage({
            content: [{ type: 'text', text: 'Hello' }],
            source: { provider: 'cursor', model: 'claude-4.5-sonnet' },
          }),
          createUserMessage({ content: [{ type: 'text', text: 'Now' }], source: { kind: 'user' } }),
        ],
        { purpose: 'compaction', maxTokens: 8192, sessionId: 'session-1' as never },
      ),
      'token',
    )

    expect(projected.model.id).toBe('claude-4.5-sonnet')
    expect(projected.context.systemPrompt).toEqual(['Summarize the conversation.'])
    expect(projected.context.messages.map(message => message.role)).toEqual(['user', 'assistant', 'user'])
    // Neither the cap nor the purpose may reappear in the transport call.
    expect(projected.options).toEqual({
      apiKey: 'token',
      sessionId: 'session-1',
      headers: attributionHeaders(),
    })
  })

  it('accepts the tool history real compaction carries', () => {
    // `dsh-compaction-basic` sends the session's `toolHistory`. Cursor's wire
    // advertises one declaration set per request and carries no declaration
    // updates, so the history is consumed (DSH already folded the active set
    // into `tools`) rather than refused; a compaction with no active tools
    // therefore advertises none and claims no external executor.
    const projected = projectRequest(
      SONNET,
      request([createUserMessage({ content: [{ type: 'text', text: 'Summarize' }], source: { kind: 'user' } })], {
        purpose: 'compaction',
        maxTokens: 8192,
        toolHistory: {
          tools: [{ name: 'read', description: 'read', parameters: {} }],
          updates: [
            { messageId: 'message-1' as never, additions: [{ name: 'grep', description: 'grep', parameters: {} }] },
          ],
        },
      }),
      't',
    )

    expect(projected.context.tools).toBeUndefined()
    expect(projected.options.externalToolExecutor).toBeUndefined()
  })

  it('projects a session-title-shaped request', () => {
    // `dsh-session-title-llm` sets `purpose: 'session-title'` and always carries
    // `maxTokens`, which the projection ignores like every other knob.
    const projected = projectRequest(
      SONNET,
      request(
        [createUserMessage({ content: [{ type: 'text', text: 'Name this session' }], source: { kind: 'user' } })],
        { purpose: 'session-title', maxTokens: 256 },
      ),
      'token',
    )

    expect(projected.context.messages).toEqual([
      { role: 'user', content: [{ type: 'text', text: 'Name this session' }], timestamp: 0 },
    ])
    expect(projected.options).toEqual({ apiKey: 'token', headers: attributionHeaders() })
  })

  it('carries the token, signal, session and headers', () => {
    const controller = new AbortController()
    const projected = projectRequest(
      SONNET,
      request([], { sessionId: 'session-1' as never, signal: controller.signal }),
      'the-token',
    )

    // No `externalToolExecutor`: the request advertises no tool, so there is no
    // DSH tool loop the transport could hand an MCP call to.
    expect(projected.options).toEqual({
      apiKey: 'the-token',
      signal: controller.signal,
      sessionId: 'session-1',
      headers: attributionHeaders(),
    })
  })

  it('projects the active tool declarations and claims the external executor', () => {
    const projected = projectRequest(
      SONNET,
      request(
        [createUserMessage({ content: [{ type: 'text', text: 'Hi' }], source: { kind: 'user' } })],
        {
          tools: [
            {
              name: 'lookup_doc',
              description: 'Look a document up',
              parameters: { type: 'object', properties: { query: { type: 'string' } } },
            },
            // A duplicate name keeps the last declaration, matching DSH's own
            // name-keyed declaration folding.
            { name: 'lookup_doc', description: 'Look it up again', parameters: {} },
          ],
        },
      ),
      't',
    )

    expect(projected.context.tools).toEqual([
      { name: 'lookup_doc', description: 'Look it up again', parameters: {} },
    ])
    // The executor is claimed exactly when a declaration is advertised.
    expect(projected.options.externalToolExecutor).toBe(true)
  })

  it('advertises a colliding DSH tool under its alias, on the Cursor route only', () => {
    // The pinned transport drops these names from the MCP declaration list, so
    // the route needs the alias to hand the tool to DSH at all.
    const tools = [
      { name: 'read', description: 'Read a file', parameters: { type: 'object' } },
      { name: 'lookup_doc', description: 'Look a document up', parameters: {} },
    ]
    const messages = [createUserMessage({ content: [{ type: 'text', text: 'Hi' }], source: { kind: 'user' } })]
    const wireNames = (context: { tools?: readonly { name: string }[] }): string[] =>
      (context.tools ?? []).map(tool => tool.name)

    expect(wireNames(projectRequest(SONNET, request(messages, { tools }), 't').context)).toEqual([
      'dsh_read',
      'lookup_doc',
    ])
    const devin = projectDevinRequest(DEVIN, { provider: 'devin', model: DEVIN.id, messages, tools }, 't')
    expect(wireNames(devin.context)).toEqual(['read', 'lookup_doc'])
  })

  it('replays assistant tool calls and their results as paired history steps', () => {
    const projected = projectRequest(
      SONNET,
      request([
        createUserMessage({ content: [{ type: 'text', text: 'Read it' }], source: { kind: 'user' } }),
        createAssistantMessage({
          content: [{ type: 'tool-call', id: ToolCallId('call-1'), name: 'lookup_doc', arguments: '{"query":"hi"}' }],
          source: { provider: 'cursor', model: 'claude-4.5-sonnet' },
        }),
        createToolResultMessage({
          callId: ToolCallId('call-1'),
          content: [{ type: 'text', text: 'document body' }],
          isError: false,
        }),
        createUserMessage({ content: [{ type: 'text', text: 'Summarize it' }], source: { kind: 'user' } }),
      ]),
      't',
    )

    expect(projected.context.messages).toEqual([
      { role: 'user', content: [{ type: 'text', text: 'Read it' }], timestamp: 0 },
      expect.objectContaining({
        role: 'assistant',
        content: [{ type: 'toolCall', id: 'call-1', name: 'lookup_doc', arguments: { query: 'hi' } }],
      }),
      {
        role: 'toolResult',
        toolCallId: 'call-1',
        toolName: 'lookup_doc',
        content: [{ type: 'text', text: 'document body' }],
        isError: false,
        timestamp: 0,
      },
      { role: 'user', content: [{ type: 'text', text: 'Summarize it' }], timestamp: 0 },
    ])
  })

  it('refuses a DSH tool already named like one of the route aliases', () => {
    // A declared `dsh_read` would map back to `read` on the event stream, so it
    // cannot coexist with the alias the route reserves.
    expect(() =>
      projectRequest(
        SONNET,
        request([], {
          tools: [
            { name: 'read', description: 'Read a file', parameters: {} },
            { name: 'dsh_read', description: 'Already aliased', parameters: {} },
          ],
        }),
        't',
      ),
    ).toThrowError(expect.objectContaining({ code: TOOL_ALIAS_COLLISION }))
  })

  it('keeps a dsh_-prefixed tool whose suffix is not a reserved alias', async () => {
    // The prefix alone is not reserved: only the seven native suffixes are, so
    // a foreign `dsh_custom` passes through the request and the event stream.
    const projected = projectRequest(
      SONNET,
      request([], { tools: [{ name: 'dsh_custom', description: 'Custom tool', parameters: {} }] }),
      't',
    )
    expect(projected.context.tools).toEqual([{ name: 'dsh_custom', description: 'Custom tool', parameters: {} }])

    const partial: OmpAssistantMessage = {
      role: 'assistant',
      model: 'claude-4.5-sonnet',
      content: [{ type: 'toolCall', id: 'call-custom', name: 'dsh_custom', arguments: {} }],
      usage: usage(),
      stopReason: 'stop',
    }
    const chunks = await collect([
      {
        type: 'toolcall_end',
        contentIndex: 0,
        toolCall: { type: 'toolCall', id: 'call-custom', name: 'dsh_custom', arguments: { value: 1 } },
      },
      { type: 'done', reason: 'stop', message: partial },
    ])
    const blockEnd = chunks.find(
      (chunk): chunk is Extract<StreamChunk, { type: 'block-end' }> => chunk.type === 'block-end',
    )
    expect(blockEnd?.block).toMatchObject({ type: 'tool-call', name: 'dsh_custom' })
  })

  it('replays a colliding DSH tool call under its alias and pairs the result', () => {
    // History has to agree with the declaration set the same request
    // advertises: the server saw `dsh_read`, so the replay must say so too.
    const projected = projectRequest(
      SONNET,
      request([
        createUserMessage({ content: [{ type: 'text', text: 'Read it' }], source: { kind: 'user' } }),
        createAssistantMessage({
          content: [{ type: 'tool-call', id: ToolCallId('call-1'), name: 'read', arguments: '{"path":"a.ts"}' }],
          source: { provider: 'cursor', model: 'claude-4.5-sonnet' },
        }),
        createToolResultMessage({
          callId: ToolCallId('call-1'),
          content: [{ type: 'text', text: 'file body' }],
          isError: false,
        }),
      ]),
      't',
    )

    expect(projected.context.messages).toEqual([
      { role: 'user', content: [{ type: 'text', text: 'Read it' }], timestamp: 0 },
      expect.objectContaining({
        role: 'assistant',
        content: [{ type: 'toolCall', id: 'call-1', name: 'dsh_read', arguments: { path: 'a.ts' } }],
      }),
      expect.objectContaining({ role: 'toolResult', toolCallId: 'call-1', toolName: 'dsh_read' }),
    ])
  })

  it('replays an orphan tool result without a name instead of refusing the history', () => {
    // A compacted/truncated history can start with a result whose call is gone.
    // The transport renders it as text; the projection must not lose the turn.
    const projected = projectRequest(
      SONNET,
      request([
        createToolResultMessage({
          callId: ToolCallId('call-orphan'),
          content: [{ type: 'text', text: 'orphan output' }],
          isError: true,
        }),
      ]),
      't',
    )

    expect(projected.context.messages).toEqual([
      expect.objectContaining({ role: 'toolResult', toolCallId: 'call-orphan', toolName: '', isError: true }),
    ])
  })

  it('folds tool-update blocks out of developer history', () => {
    // Cursor cannot replay a declaration change; the active declarations are
    // sent as MCP tools, so an update-only developer message projects to nothing.
    const projected = projectRequest(
      SONNET,
      request([
        createUserMessage({ content: [{ type: 'text', text: 'Hi' }], source: { kind: 'user' } }),
        createDeveloperMessage({
          content: [{ type: 'tool-addition', toolName: 'lookup_doc' }],
          source: { kind: 'user' },
        }),
      ]),
      't',
    )

    expect(projected.context.messages).toEqual([
      { role: 'user', content: [{ type: 'text', text: 'Hi' }], timestamp: 0 },
    ])
  })

  it('refuses historical tool arguments that are not a JSON object', () => {
    const call = (argumentsText: string): GenerateOptions<string> =>
      request([
        createAssistantMessage({
          content: [{ type: 'tool-call', id: ToolCallId('call-1'), name: 'lookup_doc', arguments: argumentsText }],
          source: { provider: 'cursor', model: 'claude-4.5-sonnet' },
        }),
      ])

    expect(() => projectRequest(SONNET, call('not json'), 't')).toThrowError(
      expect.objectContaining({ code: TOOL_ARGUMENTS_INVALID }),
    )
    expect(() => projectRequest(SONNET, call('[1,2]'), 't')).toThrowError(
      expect.objectContaining({ code: TOOL_ARGUMENTS_INVALID }),
    )
    // Empty arguments are a legal no-argument call.
    expect(projectRequest(SONNET, call(''), 't').context.messages[0]).toMatchObject({
      content: [{ type: 'toolCall', arguments: {} }],
    })
  })

  it('refuses non-text tool result content instead of dropping it', () => {
    expect(() =>
      projectRequest(
        SONNET,
        request([
          createToolResultMessage({ callId: ToolCallId('call-1'), content: [IMAGE], isError: false }),
        ]),
        't',
      ),
    ).toThrowError(expect.objectContaining({ code: CONTENT_UNSUPPORTED }))
  })

  it('refuses image content instead of dropping it', () => {
    expect(() =>
      projectRequest(SONNET, request([createUserMessage({ content: [IMAGE], source: { kind: 'user' } })]), 't'),
    ).toThrowError(expect.objectContaining({ code: CONTENT_UNSUPPORTED }))
  })

  it('refuses non-text content in assistant history', () => {
    expect(() =>
      projectRequest(
        SONNET,
        request([
          createAssistantMessage({
            content: [IMAGE],
            source: { provider: 'cursor', model: 'claude-4.5-sonnet' },
          }),
        ]),
        't',
      ),
    ).toThrowError(expect.objectContaining({ code: CONTENT_UNSUPPORTED }))
  })

  it('refuses non-text content in a system message', () => {
    const systemWithImage = { ...createSystemMessage('prompt'), content: [IMAGE] }
    expect(() => projectRequest(SONNET, request([systemWithImage]), 't')).toThrowError(
      expect.objectContaining({ code: CONTENT_UNSUPPORTED }),
    )
  })

  it('folds a system message that follows a non-system message into the prefix', () => {
    // The transport carries system text only as a prompt prefix. DSH emits a
    // system message when the persona changes mid-session, so the late text
    // joins the prefix instead of failing the step.
    const projected = projectRequest(
      SONNET,
      request([
        createUserMessage({ content: [{ type: 'text', text: 'Hi' }], source: { kind: 'user' } }),
        createSystemMessage('late instructions'),
      ]),
      't',
    )
    expect(projected.context.systemPrompt).toContain('late instructions')
    expect(projected.context.messages).toHaveLength(1)
  })
})

describe('projectEvents', () => {
  const textScript: OmpAssistantMessageEvent[] = [
    { type: 'start' },
    { type: 'thinking_start', contentIndex: 0 },
    { type: 'thinking_delta', contentIndex: 0, delta: 'Let me ' },
    { type: 'thinking_delta', contentIndex: 0, delta: 'think.' },
    { type: 'thinking_end', contentIndex: 0, content: 'Let me think.' },
    { type: 'text_start', contentIndex: 1 },
    { type: 'text_delta', contentIndex: 1, delta: 'Hello ' },
    { type: 'text_delta', contentIndex: 1, delta: 'world' },
    { type: 'text_end', contentIndex: 1, content: 'Hello world' },
    {
      type: 'done',
      reason: 'stop',
      message: {
        role: 'assistant',
        model: 'claude-4.5-sonnet',
        stopReason: 'stop',
        content: [{ type: 'thinking' }, { type: 'text' }],
        usage: usage({ input: 1200, output: 34, cacheRead: 800, totalTokens: 2034, reasoningTokens: 12 }),
      },
    },
  ]

  it('maps reasoning and text blocks with omp content indexes', async () => {
    const chunks = await collect(textScript)

    expect(chunks).toEqual([
      { type: 'block-start', index: 0, blockType: 'reasoning' },
      { type: 'reasoning-delta', index: 0, text: 'Let me ' },
      { type: 'reasoning-delta', index: 0, text: 'think.' },
      { type: 'block-end', index: 0, block: { type: 'reasoning', text: 'Let me think.' } },
      { type: 'block-start', index: 1, blockType: 'text' },
      { type: 'text-delta', index: 1, text: 'Hello ' },
      { type: 'text-delta', index: 1, text: 'world' },
      { type: 'block-end', index: 1, block: { type: 'text', text: 'Hello world' } },
      {
        type: 'usage',
        usage: { inputTokens: 1200, outputTokens: 34, totalTokens: 2034, cacheReadTokens: 800, reasoningTokens: 12 } satisfies TokenUsage,
      },
      { type: 'finish', reason: { kind: 'stop' } },
    ])
  })

  it('maps length and toolUse stop reasons', async () => {
    const terminal = (reason: 'length' | 'toolUse'): OmpAssistantMessageEvent[] => [
      {
        type: 'done',
        reason,
        message: {
          role: 'assistant',
          model: 'claude-4.5-sonnet',
          stopReason: reason,
          content: [{ type: 'text' }],
          usage: usage({ output: 5 }),
        },
      },
    ]

    expect((await collect(terminal('length'))).at(-1)).toEqual({ type: 'finish', reason: { kind: 'max-tokens' } })
    expect((await collect(terminal('toolUse'))).at(-1)).toEqual({ type: 'finish', reason: { kind: 'tool-calls' } })
  })

  it('refuses an unrecognized stop reason instead of guessing a finish', async () => {
    const chunks: OmpAssistantMessageEvent[] = [
      {
        type: 'done',
        reason: 'mystery' as never,
        message: {
          role: 'assistant',
          model: 'claude-4.5-sonnet',
          stopReason: 'mystery',
          content: [{ type: 'text' }],
          usage: usage(),
        },
      },
    ]

    await expect(collect(chunks)).rejects.toMatchObject({ code: UNKNOWN_FINISH })
  })

  it('classifies an empty successful turn as EMPTY_RESPONSE', async () => {
    const chunks = await collect([
      {
        type: 'done',
        reason: 'stop',
        message: {
          role: 'assistant',
          model: 'claude-4.5-sonnet',
          stopReason: 'stop',
          content: [],
          usage: usage(),
        },
      },
    ])

    expect(chunks.at(-1)).toMatchObject({ type: 'finish', reason: { kind: 'error', failure: { code: 'EMPTY_RESPONSE' } } })
  })

  it('translates a tool-call lifecycle and finishes tool-calls on a default stop', async () => {
    // The external handoff leaves `stopReason` at `stop`: DSH's loop, not the
    // provider, decides the turn ends on a call. The assembled content is what
    // makes the finish `tool-calls`.
    const partial: OmpAssistantMessage = {
      role: 'assistant',
      model: 'claude-4.5-sonnet',
      content: [{ type: 'toolCall', id: 'call-1', name: 'lookup_doc', arguments: {} }],
      usage: usage(),
      stopReason: 'stop',
    }
    const chunks = await collect([
      { type: 'toolcall_start', contentIndex: 0, partial },
      { type: 'toolcall_delta', contentIndex: 0, delta: '{"query":', partial },
      { type: 'toolcall_delta', contentIndex: 0, delta: '"hi"}', partial },
      {
        type: 'toolcall_end',
        contentIndex: 0,
        toolCall: { type: 'toolCall', id: 'call-1', name: 'lookup_doc', arguments: { query: 'hi' } },
      },
      {
        type: 'done',
        reason: 'stop',
        message: {
          ...partial,
          content: [{ type: 'toolCall', id: 'call-1', name: 'lookup_doc', arguments: { query: 'hi' } }],
          usage: usage({ input: 5, output: 2, totalTokens: 7 }),
        },
      },
    ])

    expect(chunks).toEqual([
      { type: 'block-start', index: 0, blockType: 'tool-call' },
      { type: 'tool-call-delta', index: 0, id: ToolCallId('call-1'), name: 'lookup_doc', argumentsDelta: '{"query":' },
      { type: 'tool-call-delta', index: 0, id: ToolCallId('call-1'), name: 'lookup_doc', argumentsDelta: '"hi"}' },
      {
        type: 'block-end',
        index: 0,
        block: { type: 'tool-call', id: ToolCallId('call-1'), name: 'lookup_doc', arguments: '{"query":"hi"}' },
      },
      { type: 'usage', usage: { inputTokens: 5, outputTokens: 2, totalTokens: 7 } },
      { type: 'finish', reason: { kind: 'tool-calls' } },
    ])
  })

  it('restores the DSH tool name behind an alias on the event stream', async () => {
    // The server calls the advertised MCP name; DSH's tool loop knows the
    // original one.
    const partial: OmpAssistantMessage = {
      role: 'assistant',
      model: 'claude-4.5-sonnet',
      content: [{ type: 'toolCall', id: 'call-1', name: 'dsh_read', arguments: {} }],
      usage: usage(),
      stopReason: 'stop',
    }
    const chunks = await collect([
      { type: 'toolcall_start', contentIndex: 0, partial },
      { type: 'toolcall_delta', contentIndex: 0, delta: '{"path":"README.md"}', partial },
      {
        type: 'toolcall_end',
        contentIndex: 0,
        toolCall: { type: 'toolCall', id: 'call-1', name: 'dsh_read', arguments: { path: 'README.md' } },
      },
      { type: 'done', reason: 'stop', message: partial },
    ])

    expect(chunks.filter(chunk => chunk.type === 'tool-call-delta' || chunk.type === 'block-end')).toEqual([
      { type: 'tool-call-delta', index: 0, id: ToolCallId('call-1'), name: 'read', argumentsDelta: '{"path":"README.md"}' },
      {
        type: 'block-end',
        index: 0,
        block: { type: 'tool-call', id: ToolCallId('call-1'), name: 'read', arguments: '{"path":"README.md"}' },
      },
    ])
  })

  it('leaves a call the transport settled itself out of the DSH tool loop', async () => {
    // Native exec frames (read/shell/write/... and the streamed edit display)
    // are answered by the transport and only replayed for display. Handing one
    // to DSH would run the tool again, or fail it as an unknown tool.
    const resolved: OmpToolCallBlock = { type: 'toolCall', id: 'call-native', name: 'read', arguments: { path: 'a.ts' } }
    Object.defineProperty(resolved, Symbol('provider.block.cursorExecResolved'), { value: true })
    const partial: OmpAssistantMessage = {
      role: 'assistant',
      model: 'claude-4.5-sonnet',
      content: [resolved],
      usage: usage(),
      stopReason: 'stop',
    }
    const withText: OmpAssistantMessage = {
      ...partial,
      content: [resolved, { type: 'text', text: 'read it' }],
    }

    const chunks = await collect([
      { type: 'toolcall_start', contentIndex: 0, partial },
      { type: 'toolcall_end', contentIndex: 0, toolCall: resolved },
      { type: 'text_start', contentIndex: 1 },
      { type: 'text_delta', contentIndex: 1, delta: 'read it' },
      { type: 'text_end', contentIndex: 1, content: 'read it' },
      { type: 'done', reason: 'stop', message: withText },
    ])

    expect(chunks.some(chunk => 'block' in chunk && chunk.block.type === 'tool-call')).toBe(false)
    expect(chunks.at(-1)).toEqual({ type: 'finish', reason: { kind: 'stop' } })

    // A turn whose whole content was such a call still happened: it is a stop,
    // not the empty-response error.
    const onlyNative = await collect([
      { type: 'toolcall_start', contentIndex: 0, partial },
      { type: 'toolcall_end', contentIndex: 0, toolCall: resolved },
      { type: 'done', reason: 'stop', message: partial },
    ])
    expect(onlyNative.at(-1)).toEqual({ type: 'finish', reason: { kind: 'stop' } })

    // The marker, not the name, decides: an MCP call that happens to be named
    // `read` (a DSH tool name) is still the handoff DSH must run.
    const mcpCall: OmpToolCallBlock = { type: 'toolCall', id: 'call-mcp', name: 'read', arguments: { path: 'a.ts' } }
    const mcpPartial: OmpAssistantMessage = { ...partial, content: [mcpCall] }
    const handedOff = await collect([
      { type: 'toolcall_start', contentIndex: 0, partial: mcpPartial },
      { type: 'toolcall_end', contentIndex: 0, toolCall: mcpCall },
      { type: 'done', reason: 'stop', message: mcpPartial },
    ])
    expect(handedOff).toContainEqual({
      type: 'block-end',
      index: 0,
      block: { type: 'tool-call', id: ToolCallId('call-mcp'), name: 'read', arguments: '{"path":"a.ts"}' },
    })
    expect(handedOff.at(-1)).toEqual({ type: 'finish', reason: { kind: 'tool-calls' } })
  })

  it('refuses a tool-call event that carries no call block', async () => {
    await expect(collect([{ type: 'toolcall_start', contentIndex: 0 }])).rejects.toMatchObject({
      code: MALFORMED_TOOL_CALL,
    })
  })

  it('refuses image events with a typed code', async () => {
    await expect(collect([{ type: 'image_end', contentIndex: 0 }])).rejects.toMatchObject({
      code: CONTENT_UNSUPPORTED,
    })
  })

  it('refuses an unknown event kind instead of skipping it', async () => {
    await expect(collect([{ type: 'mystery_start' } as unknown as OmpAssistantMessageEvent])).rejects.toMatchObject({
      code: UNKNOWN_EVENT,
    })
  })

  it('fails the turn when the source ends without a terminal event', async () => {
    await expect(collect([{ type: 'text_start', contentIndex: 0 }])).rejects.toMatchObject({ code: STREAM_CLOSED })
  })

  it('turns a provider error into an error finish carrying its status', async () => {
    const chunks = await collect([
      {
        type: 'error',
        reason: 'error',
        error: {
          role: 'assistant',
          model: 'claude-4.5-sonnet',
          stopReason: 'error',
          content: [],
          usage: usage({ input: 12, totalTokens: 12 }),
          errorMessage: 'Cursor PROVIDER_ERROR: upstream failed',
          errorStatus: 503,
        },
      },
    ])

    expect(chunks).toEqual([
      { type: 'usage', usage: { inputTokens: 12, outputTokens: 0, totalTokens: 12 } },
      {
        type: 'finish',
        reason: {
          kind: 'error',
          failure: { message: 'Cursor PROVIDER_ERROR: upstream failed', code: 'SERVER', status: 503 },
        },
      },
    ])
  })

  it('classifies an aborted provider error as an aborted finish', async () => {
    const controller = new AbortController()
    controller.abort()
    const chunks = await collect(
      [
        {
          type: 'error',
          reason: 'error',
          error: {
            role: 'assistant',
            model: 'claude-4.5-sonnet',
            stopReason: 'error',
            content: [],
            usage: usage(),
            errorMessage: 'transport closed',
          },
        },
      ],
      controller.signal,
    )

    expect(chunks.at(-1)).toMatchObject({ type: 'finish', reason: { kind: 'aborted', failure: { code: 'ABORTED' } } })
  })

  it('reports a rejection the transport marked transient as TRANSPORT', async () => {
    // Cursor answers a poisoned conversation with 400 and rotates the wire id for
    // the next attempt. The transport says so with Flag.Transient, and the
    // projection forwards that verdict: a status-only reading would call the 400
    // terminal and the prepared rotation would never be used.
    const chunks = await collect([
      {
        type: 'error',
        reason: 'error',
        error: {
          role: 'assistant',
          model: 'claude-opus-5-5',
          stopReason: 'error',
          content: [],
          usage: usage(),
          errorMessage: 'Cursor PROVIDER_ERROR: We are having trouble connecting to the model provider.',
          errorStatus: 400,
          errorId: 0x0002_0000,
        },
      },
    ])

    expect(chunks.at(-1)).toMatchObject({
      type: 'finish',
      reason: { kind: 'error', failure: { code: 'TRANSPORT', status: 400 } },
    })
  })

  it('classifies a 400 PROVIDER_ERROR as SERVER, not as a malformed request', async () => {
    // Cursor reports an upstream model-connectivity failure as 400 PROVIDER_ERROR.
    // The request is well-formed; the provider could not be reached. A status-only
    // reading calls it INVALID_REQUEST, which ends the retry loop after the one
    // attempt whose errorId was still transient.
    const chunks = await collect([
      {
        type: 'error',
        reason: 'error',
        error: {
          role: 'assistant',
          model: 'claude-opus-5-5',
          stopReason: 'error',
          content: [],
          usage: usage(),
          errorMessage: "Cursor PROVIDER_ERROR: Provider Error: We're having trouble connecting to the model provider.",
          errorStatus: 400,
          errorId: 400,
        },
      },
    ])

    expect(chunks.at(-1)).toMatchObject({
      type: 'finish',
      reason: { kind: 'error', failure: { code: 'SERVER', status: 400 } },
    })
  })

  it('keeps a 400 without PROVIDER_ERROR terminal', async () => {
    const chunks = await collect([
      {
        type: 'error',
        reason: 'error',
        error: {
          role: 'assistant',
          model: 'claude-opus-5-5',
          stopReason: 'error',
          content: [],
          usage: usage(),
          errorMessage: 'Cursor INVALID_REQUEST: bad request',
          errorStatus: 400,
          errorId: 400,
        },
      },
    ])

    expect(chunks.at(-1)).toMatchObject({
      type: 'finish',
      reason: { kind: 'error', failure: { code: 'INVALID_REQUEST' } },
    })
  })
})
