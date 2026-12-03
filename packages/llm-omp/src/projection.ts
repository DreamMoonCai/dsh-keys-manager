/**
 * Projection between the DSH llm seam and the omp transports.
 *
 * Both routes share one engine: the request builder differs only in the
 * transport identity, which request knobs the wire carries, and the
 * external-executor claim (Cursor's agent protocol has one, Devin's chat stream
 * does not); the event projection differs only in a {@link RouteProfile}. The
 * route-specific pieces are data, not a second implementation:
 *
 * - {@link projectRequest} turns one assembled `GenerateOptions` into the
 *   transport's three arguments (model, context, options): the one-shot
 *   `system` argument and a leading run of system messages move to Cursor's
 *   rule slot, history keeps text, reasoning, tool calls and tool results, the
 *   active tool declarations become MCP tool definitions, and the selected
 *   reasoning effort becomes the routed wire model id.
 * - {@link projectEvents} turns the transport's `AssistantMessageEvent` stream
 *   into `StreamChunk`s. Block indexes stay omp's `contentIndex`, as the
 *   reference pi-ai adapter does, and failures arrive as a terminal `finish`
 *   (usage first) rather than as throws, matching omp's in-band error style.
 *
 * Tool execution stays on DSH's side. Cursor's server drives execution over its
 * exec channel, so the transport runs in external-executor mode: an unhandled
 * MCP call is emitted as an unresolved tool call and answered with a handoff,
 * then DSH's loop runs the tool and the next request replays the result from
 * `toolHistory`/`tool` messages. The adapter never executes a tool itself, and
 * it never hands off a call the transport already answered: a native exec frame
 * (read/shell/write/delete/grep/ls/diagnostics/todo, ...) is synthesized as a
 * tool call the transport has settled, so it is filtered out of the stream —
 * otherwise DSH would run it a second time or fail it as an unknown tool.
 *
 * Scope: this plan's Task 1 carries text, reasoning, tool calls and tool
 * results. Images and files are refused with a typed `LlmError` instead of
 * being dropped, so an unsupported turn fails loudly and names the limit. The
 * same rule covers genuinely unsupported content: a reasoning effort the model
 * does not advertise and a system message that is not part of the leading
 * prompt are refused by name rather than silently dropped or reordered.
 *
 * Request knobs are not content, and this route ignores them. Cursor's agent
 * protocol has no field for an output cap, a sampling temperature, stop
 * sequences or an auxiliary-call purpose, so those `GenerateOptions` fields are
 * advisory here: they never reach the transport and never fail the call. DSH
 * sets `purpose` on every compaction (`dsh-compaction-basic`) and session-title
 * (`dsh-session-title-llm`) request and forwards a configured `maxTokens` with
 * the compaction one, so refusing either would buy nothing the wire can carry;
 * Cursor enforces the catalog `maxTokens` limit server-side, from the model
 * object this projection already sends.
 *
 * `toolHistory` is consumed but cannot be replayed: the transport advertises one
 * declaration set per request (MCP definitions) and its history carries no
 * declaration updates. DSH's own `projectToolUpdates` already folds history
 * into `options.tools` for a route that declares no update mode, so the active
 * set is the projection and `toolHistory` only has to be accepted rather than
 * refused — without that, a session that ever changed tools could not use this
 * route at all.
 *
 * Public surface, deliberately wider than "a profile type and one function":
 * {@link RouteProfile} is the route-record type, and each route record
 * ({@link CURSOR_PROFILE}, {@link DEVIN_PROFILE},
 * {@link GOOGLE_GEMINI_CLI_PROFILE}, {@link GOOGLE_ANTIGRAVITY_PROFILE}) is
 * exported beside its projection function, together with that function's
 * return contract ({@link ProjectedRequest}, {@link ProjectedDevinRequest},
 * {@link ProjectedGoogleRequest}). The adapter takes a route record instead of
 * branching on the provider id, so the records are this package's route-record
 * convention, not incidental exports.
 *
 * @module dsh-llm-omp-transports/projection
 */
import {
  CONTEXT_WINDOW_EXCEEDED_CODE,
  EMPTY_RESPONSE_CODE,
  LlmError,
  ToolCallId,
  attributionHeaders,
  isContextWindowExceededError,
} from '@deepseek-ai/dsh-llm'
import type {
  AssistantMessage as DshAssistantMessage,
  ContentBlock,
  GenerateOptions,
  LlmFailure,
  StreamChunk,
  TokenUsage,
  ToolCallBlock,
  ToolResultMessage,
} from '@deepseek-ai/dsh-llm'

import { attributionPreservingFetch } from './transport/fetch.js'
import type {
  CursorModelRow,
  DevinModelRow,
  FactoryDroidModelRow,
  GitLabDuoAgentModelRow,
  GitLabDuoModelRow,
  GoogleModelRow,
  OmpAssistantMessage,
  OmpAssistantMessageEvent,
  OmpContentBlock,
  OmpContext,
  OmpCursorModel,
  OmpCursorOptions,
  OmpDevinModel,
  OmpDevinOptions,
  OmpFactoryDroidModel,
  OmpAntigravityCliModel,
  OmpAntigravityCliOptions,
  OmpFactoryDroidOptions,
  OmpGitLabDuoAgentModel,
  OmpGitLabDuoModel,
  OmpGitLabDuoOptions,
  OmpGitLabDuoWorkflowOptions,
  OmpGoogleModel,
  OmpGoogleOptions,
  OmpGoogleThinking,
  OmpHistoryMessage,
  OmpTool,
  OmpToolCallBlock,
  OmpUsage,
} from './omp.js'

/** Machine code for content kinds (images, files) the adapter cannot send. */
/**
 * Failure code for a rejection the transport itself marked transient.
 *
 * `TRANSPORT` is the seam's own retryable code for a failed request that never
 * produced an answer, which is exactly what a rotated conversation rejection is.
 */
export const TRANSPORT_RETRYABLE_CODE = 'TRANSPORT'

export const CONTENT_UNSUPPORTED = 'CONTENT_UNSUPPORTED'
/** Machine code for a historical tool call whose arguments are not a JSON object. */
export const TOOL_ARGUMENTS_INVALID = 'TOOL_ARGUMENTS_INVALID'
/** Machine code for a tool-call event that does not carry its call block. */
export const MALFORMED_TOOL_CALL = 'MALFORMED_TOOL_CALL'
/** Machine code for an event kind this adapter does not recognize. */
export const UNKNOWN_EVENT = 'UNKNOWN_EVENT'
/** Machine code for a terminal stop reason the adapter does not recognize. */
export const UNKNOWN_FINISH = 'UNKNOWN_FINISH'
/** Machine code for a transport stream that ended without a terminal event. */
export const STREAM_CLOSED = 'STREAM_CLOSED'
/** Machine code for a reasoning effort the selected model does not advertise. */
export const UNSUPPORTED_REASONING_EFFORT = 'UNSUPPORTED_REASONING_EFFORT'
/** Machine code for a DSH tool already named like one of this route's aliases. */
export const TOOL_ALIAS_COLLISION = 'TOOL_ALIAS_COLLISION'
/** Machine code for a turn the caller's own signal cancelled. */
const ABORTED_CODE = 'ABORTED'

/** A terminal stream chunk; the only chunk that ends one turn. */
type FinishChunk = Extract<StreamChunk, { type: 'finish' }>

/**
 * The route-specific facts of the shared projection.
 *
 * This replaces the module constants the Cursor-only projection carried: the
 * transport identity, the provider-neutral code a transport failure falls back
 * to, and the private mark a transport leaves on a call it answered itself.
 * `devin` has no such mark — every tool call its transport emits is DSH's.
 */
export interface RouteProfile {
  /** Provider route id: history identity and the label inside error messages. */
  readonly provider:
    | 'cursor'
    | 'devin'
    | 'factory-droid'
    | 'gitlab-duo'
    | 'gitlab-duo-agent'
    | 'google-gemini-cli'
    | 'antigravity-cli'
  /** omp's `Api` for the route. */
  readonly api:
    | 'cursor-agent'
    | 'devin-agent'
    | 'factory-droid-agent'
    | 'gitlab-duo-agent'
    | 'gitlab-duo'
    | 'google-gemini-cli'
    | 'antigravity-acp'
  /** Provider-neutral code an unclassified transport failure maps to. */
  readonly fallbackErrorCode: string
  /**
   * The transport-classification bit this route treats as a retryable rejection.
   *
   * A transport that decides a failure is worth another attempt records it as
   * bits on the message (`errorId`). Reading that verdict here keeps the
   * projection aligned with the transport: a status-only reading of the same
   * failure would call a 400 terminal while the transport has already prepared
   * the next attempt's state.
   */
  readonly retryableErrorId?: number
  /**
   * Description of the private symbol marking a transport-resolved tool call.
   *
   * `@oh-my-pi/pi-ai@18.12.3` tags every block the Cursor transport settled
   * itself — the synthesized tool calls for Cursor's own exec frames (`read`,
   * `shell`, `write`, `edit`, `delete`, `grep`, `ls`, `diagnostics`, plus
   * `todo`, `web_fetch` and `connect_scm`) and its streamed edit display — with
   * the private symbol `provider.block.cursorExecResolved`
   * (`src/utils/block-symbols.ts`). It exports neither the symbol nor a name
   * list, so the marker is matched by its description, which the transport
   * never changes without changing what it means. An MCP call awaiting an
   * external executor carries no marker: that one is the handoff.
   * `tests/projection.test.ts` pins the marker and `tests/adapter-wire.test.ts`
   * proves the bundled artifact still sets it.
   */
  readonly transportResolvedMarker?: string
  /**
   * DSH tool names to advertise under an alias on this route.
   *
   * Present only where the transport filters a name out of the MCP declaration
   * list, leaving the route no way to hand the tool to DSH.
   */
  readonly toolAliases?: ReadonlySet<string>
}

/** Prefix an aliased DSH tool takes on the wire. */
const TOOL_ALIAS_PREFIX = 'dsh_'

/**
 * The DSH tools the Cursor transport keeps off the MCP advertisement.
 *
 * `CURSOR_NATIVE_TOOL_NAMES` in `@oh-my-pi/pi-ai@18.12.3`
 * (`src/providers/cursor.ts`) drops these declarations because Cursor drives
 * them over its own exec channel. This adapter installs no exec handlers, so
 * that channel answers "Tool not available" and a model told to read a file has
 * no usable tool. Advertising them under {@link TOOL_ALIAS_PREFIX} keeps them
 * in the MCP list, where an external-executor call becomes a DSH tool call.
 */
const CURSOR_TOOL_ALIASES: ReadonlySet<string> = new Set([
  'bash',
  'read',
  'write',
  'delete',
  'ls',
  'grep',
  'todo',
])

/** The shipped Cursor route's projection facts. */
export const CURSOR_PROFILE = {
  provider: 'cursor',
  api: 'cursor-agent',
  fallbackErrorCode: 'CURSOR_ERROR',
  // `Flag.Transient` from pi-ai's error flags (0x0002_0000). The transport sets it
  // on a rejection it already rotated the conversation for, so retrying reaches a
  // fresh wire id instead of the poisoned one.
  retryableErrorId: 0x0002_0000,
  transportResolvedMarker: 'provider.block.cursorExecResolved',
  toolAliases: CURSOR_TOOL_ALIASES,
} as const satisfies RouteProfile

/**
 * The Devin route's projection facts.
 *
 * No marker: its transport emits `deltaToolCalls` as plain calls and finishes
 * the turn `toolUse`, so DSH's tool loop is the native mode here.
 */
export const DEVIN_PROFILE = {
  provider: 'devin',
  api: 'devin-agent',
  fallbackErrorCode: 'PROVIDER_ERROR',
} as const satisfies RouteProfile

/**
 * The Factory Droid route's projection facts.
 *
 * No marker: the transport emits plain tool calls and finishes the turn
 * `toolUse`, so DSH's own tool loop is the native mode (no exec channel, no
 * `externalToolExecutor` — `FactoryDroidOptions` has no such field).
 */
export const FACTORY_DROID_PROFILE = {
  provider: 'factory-droid',
  api: 'factory-droid-agent',
  fallbackErrorCode: 'PROVIDER_ERROR',
} as const satisfies RouteProfile

/**
 * The GitLab Duo proxy route's projection facts.
 *
 * No marker: the proxy delegates to the three generic transports, whose tool
 * calls are plain and finish `toolUse` — DSH's own loop executes them.
 */
export const GITLAB_DUO_PROFILE = {
  provider: 'gitlab-duo',
  api: 'gitlab-duo',
  fallbackErrorCode: 'PROVIDER_ERROR',
} as const satisfies RouteProfile

/**
 * The GitLab Duo agent route's projection facts.
 *
 * No marker: the server-side workflow loop yields at every tool call with the
 * same plain event shape, so the call is DSH's to execute. No external executor
 * and no wire model id either — the transport drives the workflow, and the row's
 * id is its `selectedModelIdentifier`.
 */
export const GITLAB_DUO_AGENT_PROFILE = {
  provider: 'gitlab-duo-agent',
  api: 'gitlab-duo-agent',
  fallbackErrorCode: 'PROVIDER_ERROR',
} as const satisfies RouteProfile

/**
 * The Google routes' projection facts.
 *
 * The route carries `api: 'google-gemini-cli'`. No transport-resolved marker —
 * the provider emits tool calls for DSH's own loop, so every call in the stream
 * is DSH's.
 */
export interface GoogleRouteProfile extends RouteProfile {
  readonly provider: 'google-gemini-cli'
  readonly api: 'google-gemini-cli'
}

/** The Gemini CLI route's projection facts. */
export const GOOGLE_GEMINI_CLI_PROFILE = {
  provider: 'google-gemini-cli',
  api: 'google-gemini-cli',
  fallbackErrorCode: 'PROVIDER_ERROR',
} as const satisfies GoogleRouteProfile

/** The Antigravity CLI (ACP) route's projection facts: the CLI owns the transport. */
export const ANTIGRAVITY_CLI_PROFILE = {
  provider: 'antigravity-cli',
  api: 'antigravity-acp',
  fallbackErrorCode: 'PROVIDER_ERROR',
} as const satisfies RouteProfile

/** Token counters of a historical assistant message; the transport never re-prices history. */
const EMPTY_USAGE: OmpUsage = Object.freeze({
  input: 0,
  output: 0,
  cacheRead: 0,
  cacheWrite: 0,
  totalTokens: 0,
})

/** The Cursor request projection's three positional transport arguments. */
export interface ProjectedRequest {
  readonly model: OmpCursorModel
  readonly context: OmpContext
  /**
   * Transport options without the credential. The adapter resolves the token
   * only for a request the projection accepted, then injects `apiKey`.
   */
  readonly options: Omit<OmpCursorOptions, 'apiKey'> & { readonly apiKey?: string }
}

/** The Devin request projection's three positional transport arguments. */
export interface ProjectedDevinRequest {
  readonly model: OmpDevinModel
  readonly context: OmpContext
  /**
   * Transport options without the credential. The adapter resolves the token
   * only for a request the projection accepted, then injects `apiKey`.
   */
  readonly options: Omit<OmpDevinOptions, 'apiKey'> & { readonly apiKey?: string }
}

/**
 * Project one DSH request onto the omp transport's arguments.
 *
 * Advisory request fields the Cursor wire cannot carry (`maxTokens`,
 * `temperature`, `stop`, `purpose`) are ignored, not forwarded: the route has
 * no field for them, and Cursor applies the catalog output limit server-side.
 *
 * @param row - catalog row for the requested model.
 * @param options - the assembled DSH request.
 * @param accessToken - bearer token already resolved for this call; omit it to
 *   project before the credential is read.
 * @returns the transport arguments, ready to hand to `streamCursor`.
 * @throws LlmError with {@link CONTENT_UNSUPPORTED} for content kinds this route
 *   cannot send, and for a system message that is not part of the leading prompt.
 * @throws LlmError with {@link TOOL_ARGUMENTS_INVALID} for a historical tool call
 *   whose arguments are not a JSON object.
 * @throws LlmError with {@link UNSUPPORTED_REASONING_EFFORT} when the effort is not advertised by
 *   the model.
 */
export function projectRequest(
  row: CursorModelRow,
  options: GenerateOptions<string>,
  accessToken?: string,
  sessionState?: Map<string, unknown>,
  images?: ProjectedImages,
): ProjectedRequest {
  const wireModelId = resolveWireModelId(row, options.reasoningEffort)
  const context = projectContext(CURSOR_PROFILE, options, images)
  return {
    model: { api: CURSOR_PROFILE.api, provider: CURSOR_PROFILE.provider, ...row },
    context,
    options: {
      ...(accessToken !== undefined ? { apiKey: accessToken } : {}),
      ...(options.signal !== undefined ? { signal: options.signal } : {}),
      ...(options.sessionId !== undefined ? { sessionId: options.sessionId } : {}),
      ...(wireModelId !== undefined ? { wireModelId } : {}),
      // Claim an external executor only when a tool is actually advertised.
      // Without one there is no DSH tool loop to run a Cursor-initiated MCP
      // call: the transport would emit an unresolved tool call that nothing
      // answers, so it must answer the server frame itself as unknown. With one
      // it hands the call to DSH and answers the frame with the handoff result.
      ...(context.tools !== undefined ? { externalToolExecutor: true } : {}),
      headers: attributionHeaders(),
      // The relay parks a held MCP call in this map and resumes it on the next
      // step, so it has to outlive one request. A fresh map per call made every
      // tool step start a new Run and the parked one was lost, which surfaced as
      // a provider error on the step after the first tool result.
      ...(sessionState === undefined ? {} : { providerSessionState: sessionState }),
    },
  }
}

/**
 * Project one DSH request onto the omp Devin transport's arguments.
 *
 * Devin is a chat stream, not an agent protocol: it has no external-executor
 * handoff, so that option is never sent and DSH's tool loop is the native mode.
 * The wire does carry the request knobs Cursor cannot (`maxTokens`,
 * `temperature`, `stopSequences`), so those are forwarded instead of ignored.
 * No `wireModelId`: the pinned catalog has no `thinking` rows, so any requested
 * effort is refused rather than routed.
 *
 * @param row - catalog row for the requested model.
 * @param options - the assembled DSH request.
 * @param accessToken - bearer token already resolved for this call; omit it to
 *   project before the credential is read.
 * @returns the transport arguments, ready to hand to `streamDevin`.
 * @throws LlmError with {@link CONTENT_UNSUPPORTED} for content kinds this route
 *   cannot send, and for a system message that is not part of the leading prompt.
 * @throws LlmError with {@link TOOL_ARGUMENTS_INVALID} for a historical tool call
 *   whose arguments are not a JSON object.
 * @throws LlmError with {@link UNSUPPORTED_REASONING_EFFORT} for any selected
 *   effort: no pinned Devin row advertises one.
 */
export function projectDevinRequest(
  row: DevinModelRow,
  options: GenerateOptions<string>,
  accessToken?: string,
): ProjectedDevinRequest {
  if (options.reasoningEffort !== undefined) {
    throw new LlmError(
      `llm-omp-transports: devin model "${row.id}" does not advertise reasoning effort "${options.reasoningEffort}"`,
      UNSUPPORTED_REASONING_EFFORT,
    )
  }
  const context = projectContext(DEVIN_PROFILE, options)
  return {
    model: { api: DEVIN_PROFILE.api, provider: DEVIN_PROFILE.provider, ...row },
    context,
    options: {
      ...(accessToken !== undefined ? { apiKey: accessToken } : {}),
      ...(options.signal !== undefined ? { signal: options.signal } : {}),
      // The transport reuses `sessionId` as `cascade_id`, so turns thread.
      ...(options.sessionId !== undefined ? { sessionId: options.sessionId } : {}),
      ...(options.maxTokens !== undefined ? { maxTokens: options.maxTokens } : {}),
      ...(options.temperature !== undefined ? { temperature: options.temperature } : {}),
      ...(options.stop !== undefined ? { stopSequences: [...options.stop] } : {}),
      // The chat request must keep the transport's own `connect-go` identity,
      // and the header-less handshake must still carry DSH's attribution: this
      // wrapper fills only headers a request left absent.
      fetch: attributionPreservingFetch,
    },
  }
}

/** The Factory Droid request projection's three positional transport arguments. */
export interface ProjectedFactoryDroidRequest {
  readonly model: OmpFactoryDroidModel
  readonly context: OmpContext
  /**
   * Transport options without the credential. The adapter resolves the token
   * only for a request the projection accepted, then injects `apiKey`.
   */
  readonly options: Omit<OmpFactoryDroidOptions, 'apiKey'> & { readonly apiKey?: string }
}

/**
 * Project one DSH request onto the omp Factory Droid transport's arguments.
 *
 * The transport multiplexes four wire protocols by model **id**, so nothing here
 * chooses a backend: the row's id is the wire decision, made inside the artifact
 * from the bundled KDL registry. The route's tool model is the native DSH loop
 * (plain calls, `toolUse` finish, no exec channel), so `externalToolExecutor` is
 * never sent, and there is no `wireModelId`: the pinned registry exposes no
 * effort ladder for this provider, so a selected effort is refused instead of
 * being guessed.
 *
 * The request knobs the wires carry are forwarded: `maxTokens`, `temperature`
 * and stop sequences reach every family (`StreamOptions`).
 *
 * @param row - catalog row for the requested model.
 * @param options - the assembled DSH request.
 * @param accessToken - bearer token already resolved for this call; omit it to
 *   project before the credential is read.
 * @returns the transport arguments, ready to hand to `streamFactoryDroid`.
 * @throws LlmError with {@link CONTENT_UNSUPPORTED} for content kinds this route
 *   cannot send, and for a system message that is not part of the leading prompt.
 * @throws LlmError with {@link TOOL_ARGUMENTS_INVALID} for a historical tool call
 *   whose arguments are not a JSON object.
 * @throws LlmError with {@link UNSUPPORTED_REASONING_EFFORT} for any selected
 *   effort: the pinned registry declares no effort ladder for these rows.
 */
export function projectFactoryDroidRequest(
  row: FactoryDroidModelRow,
  options: GenerateOptions<string>,
  accessToken?: string,
): ProjectedFactoryDroidRequest {
  if (options.reasoningEffort !== undefined) {
    throw new LlmError(
      `llm-omp-transports: factory-droid model "${row.id}" does not advertise reasoning efforts`,
      UNSUPPORTED_REASONING_EFFORT,
    )
  }
  const context = projectContext(FACTORY_DROID_PROFILE, options)
  return {
    model: { ...row },
    context,
    options: {
      ...(accessToken !== undefined ? { apiKey: accessToken } : {}),
      ...(options.signal !== undefined ? { signal: options.signal } : {}),
      // The transport maps this onto the v4-shaped `x-session-id`.
      ...(options.sessionId !== undefined ? { sessionId: options.sessionId } : {}),
      ...(options.maxTokens !== undefined ? { maxTokens: options.maxTokens } : {}),
      ...(options.temperature !== undefined ? { temperature: options.temperature } : {}),
      ...(options.stop !== undefined ? { stopSequences: [...options.stop] } : {}),
      // The wire keeps its own `factory-cli` identity headers, so attribution is
      // filled only where a request left the header absent.
      fetch: attributionPreservingFetch,
    },
  }
}

/** The GitLab Duo proxy request projection's three positional transport arguments. */
export interface ProjectedGitLabDuoRequest {
  readonly model: OmpGitLabDuoModel
  readonly context: OmpContext
  /**
   * Transport options without the credential. The adapter resolves the token
   * only for a request the projection accepted, then injects `apiKey`.
   */
  readonly options: Omit<OmpGitLabDuoOptions, 'apiKey'> & { readonly apiKey?: string }
}

/**
 * Project one DSH request onto the omp GitLab Duo proxy transport's arguments.
 *
 * The transport owns the route's mechanics: it POSTs for the direct-access token,
 * substitutes `upstreamModelId` for the row id, picks the wire from `apiRoute`,
 * rewrites the base URL to GitLab's gateway and folds the effort into the
 * Anthropic thinking budget. So the projection sends the row (with its full
 * `compat`, which travels to `buildModel` as `compatConfig`), the shared context
 * and the standard stream knobs.
 *
 * A selected effort is forwarded as `reasoning`: this is the one route whose
 * pinned rows declare a reasoning ladder (the Anthropic rows), and the transport
 * refuses an effort the row does not support at the wire level.
 *
 * @param row - catalog row for the requested model.
 * @param options - the assembled DSH request.
 * @param accessToken - GitLab token already resolved for this call; omit it to
 *   project before the credential is read.
 * @returns the transport arguments, ready to hand to `streamGitLabDuo`.
 * @throws LlmError with {@link CONTENT_UNSUPPORTED} for content kinds this route
 *   cannot send, and for a system message that is not part of the leading prompt.
 * @throws LlmError with {@link TOOL_ARGUMENTS_INVALID} for a historical tool call
 *   whose arguments are not a JSON object.
 */
export function projectGitLabDuoRequest(
  row: GitLabDuoModelRow,
  options: GenerateOptions<string>,
  accessToken?: string,
): ProjectedGitLabDuoRequest {
  const context = projectContext(GITLAB_DUO_PROFILE, options)
  return {
    model: { ...row, compat: { ...row.compat } },
    context,
    options: {
      ...(accessToken !== undefined ? { apiKey: accessToken } : {}),
      ...(options.signal !== undefined ? { signal: options.signal } : {}),
      ...(options.sessionId !== undefined ? { sessionId: options.sessionId } : {}),
      ...(options.maxTokens !== undefined ? { maxTokens: options.maxTokens } : {}),
      ...(options.temperature !== undefined ? { temperature: options.temperature } : {}),
      ...(options.reasoningEffort !== undefined ? { reasoning: options.reasoningEffort } : {}),
      // The gateway's headers merge under the caller's, so attribution rides the
      // fill-absent wrapper instead of a caller header.
      fetch: attributionPreservingFetch,
    },
  }
}

/** The GitLab Duo agent request projection's three positional transport arguments. */
export interface ProjectedGitLabDuoAgentRequest {
  readonly model: OmpGitLabDuoAgentModel
  readonly context: OmpContext
  /**
   * Transport options without the credential. The adapter resolves the token
   * only for a request the projection accepted, then injects `apiKey`.
   */
  readonly options: Omit<OmpGitLabDuoWorkflowOptions, 'apiKey'> & { readonly apiKey?: string }
}

/**
 * Project one DSH request onto the omp GitLab Duo Workflow transport's arguments.
 *
 * The transport builds everything the wire needs from the conversation: the
 * inline ambient flow config (system prompt plus a `{{goal}}` slot), the goal
 * transcript, and the `mcpTools`/`preapproved_tools` declaration pair. So this
 * projection's job is the shared context — text, reasoning, tool calls, tool
 * results, the active tool declarations — plus the session and the per-request
 * state map:
 *
 * - **Fresh per-request `providerSessionState`** (plan A6). Reusing a map would
 *   ask the transport to resume a workflow from a previous turn; a fresh one
 *   makes it re-seed a workflow whose goal transcript replays the history, which
 *   is the transport's own correct path when the request id and the parked
 *   pending actions no longer match. Correct, at the cost of server-side replay.
 * - `workflowDefinition` stays at the transport's default (`ambient`); the
 *   projection only sets it when a caller names one.
 * - No `headers` and no `fetch` wrapper: the transport owns its REST and
 *   WebSocket requests, and DSH adds no attribution to them.
 *
 * @param row - catalog row for the requested model.
 * @param options - the assembled DSH request.
 * @param accessToken - GitLab token already resolved for this call; omit it to
 *   project before the credential is read.
 * @returns the transport arguments, ready to hand to `streamGitLabDuoWorkflow`.
 * @throws LlmError with {@link CONTENT_UNSUPPORTED} for content kinds this route
 *   cannot send, and for a system message that is not part of the leading prompt.
 * @throws LlmError with {@link TOOL_ARGUMENTS_INVALID} for a historical tool call
 *   whose arguments are not a JSON object.
 * @throws LlmError with {@link UNSUPPORTED_REASONING_EFFORT} for any selected
 *   effort: the pinned row advertises none.
 */
export function projectGitLabDuoAgentRequest(
  row: GitLabDuoAgentModelRow,
  options: GenerateOptions<string>,
  accessToken?: string,
): ProjectedGitLabDuoAgentRequest {
  if (options.reasoningEffort !== undefined) {
    throw new LlmError(
      `llm-omp-transports: gitlab-duo-agent model "${row.id}" does not advertise reasoning efforts`,
      UNSUPPORTED_REASONING_EFFORT,
    )
  }
  const context = projectContext(GITLAB_DUO_AGENT_PROFILE, options)
  return {
    model: { ...row },
    context,
    options: {
      ...(accessToken !== undefined ? { apiKey: accessToken } : {}),
      ...(options.signal !== undefined ? { signal: options.signal } : {}),
      ...(options.sessionId !== undefined ? { sessionId: options.sessionId } : {}),
      // A fresh map per request: the turn re-seeds a workflow instead of
      // resuming another turn's socket state (plan A6).
      providerSessionState: new Map<string, unknown>(),
    },
  }
}

/** The Google request projection's three positional transport arguments. */
export interface ProjectedGoogleRequest {
  readonly model: OmpGoogleModel
  readonly context: OmpContext
  /**
   * Transport options without the credential. The adapter resolves the token
   * only for a request the projection accepted, then injects `apiKey`.
   */
  readonly options: Omit<OmpGoogleOptions, 'apiKey'> & { readonly apiKey?: string }
}

/**
 * Per-effort thinking budgets omp falls back to when a row pins none
 * (`@oh-my-pi/pi-ai@18.12.3` `src/stream.ts` `GOOGLE_THINKING`).
 */
const GOOGLE_THINKING: Readonly<Record<string, number>> = {
  minimal: 1024,
  low: 4096,
  medium: 8192,
  high: 16384,
  xhigh: 24575,
  max: 32768,
}

/** Fallback output cap when the caller sets none (omp's `OUTPUT_CAP_WHEN_UNKNOWN`). */
const OUTPUT_CAP_WHEN_UNKNOWN = 64_000

/** Output tokens kept free of the thinking budget (omp's `MIN_OUTPUT_TOKENS`). */
const MIN_OUTPUT_TOKENS = 1024

/** One Google request's thinking-derived wire fields. */
interface GoogleWireRoute {
  /** `requestModelId ?? id`, routed through `effortRouting` for collapsed tiers. */
  readonly requestModelId: string
  readonly thinking: OmpGoogleThinking
  /** Output cap to send; absent means the transport's own default. */
  readonly maxTokens?: number
}

/**
 * Project one DSH request onto the omp Google transport's arguments.
 *
 * The Cloud Code Assist wire carries both routes' requests, so one projection
 * serves them: the profile only supplies the route id the model object and the
 * error wording name.
 *
 * Thinking is the one place where the two Google families differ, and the
 * selected effort decides the shape:
 *
 * - `google-level` rows (Gemini 3+) send `thinkingConfig.thinkingLevel`;
 * - `budget` rows (Gemini 2.x, the Anthropic-shaped Antigravity rows) send a
 *   token budget, taken from the row's `effortBudgets` or omp's per-effort
 *   table, with the output cap grown by the budget exactly as omp does — Cloud
 *   Code Assist's `maxOutputTokens` includes the thinking tokens, so forwarding
 *   the caller's cap unchanged would let thinking eat the answer.
 * - a row with `requiresEffort` has no thinking-off wire form upstream, so a
 *   request that selects no effort is refused instead of sending a config the
 *   server rejects.
 *
 * @param row - catalog row for the requested model.
 * @param profile - the Google route being projected.
 * @param options - the assembled DSH request.
 * @param accessToken - the structured credential JSON already resolved for this
 *   call; omit it to project before the credential is read.
 * @returns the transport arguments, ready to hand to `streamGoogleGeminiCli`.
 * @throws LlmError with {@link CONTENT_UNSUPPORTED} for content kinds this route
 *   cannot send, and for a system message that is not part of the leading prompt.
 * @throws LlmError with {@link TOOL_ARGUMENTS_INVALID} for a historical tool call
 *   whose arguments are not a JSON object.
 * @throws LlmError with {@link UNSUPPORTED_REASONING_EFFORT} for an effort the
 *   model does not advertise, and for no effort on a `requiresEffort` row.
 */
/** The ACP request projection's three positional transport arguments. */
export interface ProjectedAntigravityCliRequest {
  readonly model: OmpAntigravityCliModel
  readonly context: OmpContext
  readonly options: Omit<OmpAntigravityCliOptions, 'apiKey'> & { readonly apiKey?: string }
}

/**
 * Project one DSH request onto the ACP transport.
 *
 * @remarks
 * The ACP host keeps agy's conversation in the adapter-owned `state` map and
 * resumes a parked tool request on the next stream call, so the projection
 * forwards that map rather than projecting one turn's messages alone. Tool
 * declarations ride the same {@link projectContext} every route uses.
 *
 * @param row - the catalog row the request resolved to.
 * @param profile - the route's identity facts.
 * @param options - the caller's request.
 * @param state - the adapter's per-session ACP state map.
 * @param cwd - the directory agy starts in.
 * @returns the model, context and transport options for one call.
 */
export function projectAntigravityCliRequest(
  row: GoogleModelRow,
  profile: RouteProfile,
  options: GenerateOptions<string>,
  state: Map<string, unknown>,
  cwd: string,
): ProjectedAntigravityCliRequest {
  const context = projectContext(profile, options)
  return {
    model: { api: 'antigravity-acp', provider: 'antigravity-cli', ...row },
    context,
    options: {
      ...(options.signal === undefined ? {} : { signal: options.signal }),
      // Only an effort the row itself advertises is forwarded: the ACP route
      // publishes no ladder of its own, so an unadvertised selection is dropped
      // rather than sent as a wire value agy may not know.
      ...(options.reasoningEffort === undefined || !(row.thinking?.efforts ?? []).includes(String(options.reasoningEffort))
        ? {}
        : { reasoning: String(options.reasoningEffort) }),
      providerSessionState: state,
      cwd,
    },
  }
}

export function projectGoogleRequest(
  row: GoogleModelRow,
  profile: GoogleRouteProfile,
  options: GenerateOptions<string>,
  accessToken?: string,
): ProjectedGoogleRequest {
  const wire = googleWireRoute(row, options)
  const context = projectContext(profile, options)
  return {
    model: { api: profile.api, provider: profile.provider, ...row },
    context,
    options: {
      ...(accessToken !== undefined ? { apiKey: accessToken } : {}),
      ...(options.signal !== undefined ? { signal: options.signal } : {}),
      // The Cloud Code Assist envelope has its own `sessionId`, which the
      // provider fills from the option when present.
      ...(options.sessionId !== undefined ? { sessionId: options.sessionId } : {}),
      ...(wire.maxTokens !== undefined ? { maxTokens: wire.maxTokens } : {}),
      ...(options.temperature !== undefined ? { temperature: options.temperature } : {}),
      requestModelId: wire.requestModelId,
      thinking: wire.thinking,
      // The vendor `user-agent` is the client identity here; attribution is
      // filled only where the request left it absent.
      fetch: attributionPreservingFetch,
    },
  }
}

/**
 * Resolve the thinking fields for one Google request.
 *
 * @param row - catalog row whose `thinking` describes the advertised efforts.
 * @param options - the assembled request, for the effort and the output cap.
 * @returns the wire model id, the thinking config and the capped output budget.
 * @throws LlmError with {@link UNSUPPORTED_REASONING_EFFORT} for an unadvertised
 *   effort, and for no effort on a row that requires one.
 */
function googleWireRoute(row: GoogleModelRow, options: GenerateOptions<string>): GoogleWireRoute {
  const effort = options.reasoningEffort
  const thinking = row.thinking
  if (effort !== undefined && (thinking === undefined || !thinking.efforts.includes(effort))) {
    throw new LlmError(
      `llm-omp-transports: google model "${row.id}" does not advertise reasoning effort "${effort}"`,
      UNSUPPORTED_REASONING_EFFORT,
    )
  }
  if (effort === undefined) {
    // A mandatory-reasoning row has no thinking-off form: Cloud Code Assist
    // re-applies the baked default or rejects the request, so guessing here
    // would decide the user's effort for them.
    if (thinking?.requiresEffort === true) {
      throw new LlmError(
        `llm-omp-transports: google model "${row.id}" requires an explicit reasoning effort (${thinking.efforts.join(', ')})`,
        UNSUPPORTED_REASONING_EFFORT,
      )
    }
    // Thinking off is not the same as capping off: the caller's budget still
    // travels, untouched by a thinking budget the row will not spend.
    return {
      requestModelId: googleWireModelId(row, undefined),
      thinking: googleThinkingOff(row),
      ...(options.maxTokens !== undefined ? { maxTokens: options.maxTokens } : {}),
    }
  }
  const requestModelId = googleWireModelId(row, effort)
  if (thinking?.mode === 'google-level') {
    return {
      requestModelId,
      thinking: { enabled: true, level: googleThinkingLevel(row, effort) },
      ...(options.maxTokens !== undefined ? { maxTokens: options.maxTokens } : {}),
    }
  }
  const budget = thinking?.effortBudgets?.[effort] ?? GOOGLE_THINKING[effort] ?? 0
  const maxTokens = Math.min((options.maxTokens ?? OUTPUT_CAP_WHEN_UNKNOWN) + budget, row.maxTokens)
  // omp's clamp: when the row's own cap cannot hold the budget plus a minimal
  // answer, the budget shrinks; at zero it falls back to the thinking-off form.
  const effective = maxTokens <= budget ? Math.max(0, maxTokens - MIN_OUTPUT_TOKENS) : budget
  if (effective <= 0) {
    return {
      requestModelId,
      thinking: googleThinkingOff(row),
      ...(options.maxTokens !== undefined ? { maxTokens: options.maxTokens } : {}),
    }
  }
  return { requestModelId, thinking: { enabled: true, budgetTokens: effective }, maxTokens }
}

/**
 * The thinking-off config for one row.
 *
 * `suppressWhenOff` rows need the suppression spelled out: CCA re-applies the
 * per-id baked server default when `thinkingConfig` is omitted, so the switch
 * only takes effect as an explicit minimal level or a zero budget.
 */
function googleThinkingOff(row: GoogleModelRow): OmpGoogleThinking {
  if (row.reasoning && row.thinking?.suppressWhenOff === true) {
    return {
      enabled: false,
      suppress: row.thinking.mode === 'google-level' ? { level: 'MINIMAL' } : { budget: 0 },
    }
  }
  return { enabled: false }
}

/**
 * Map a selected effort onto Google's `thinkingLevel` enum.
 *
 * Mirrors omp's `mapEffortToGoogleThinkingLevel`: a collapsed family that
 * routes `minimal` onto the same wire id as `low` must send `LOW`, because
 * Cloud Code Assist rejects `MINIMAL` on those `-low` SKUs; `xhigh`/`max`
 * collapse onto `HIGH` (the wire has no finer tier).
 */
function googleThinkingLevel(row: GoogleModelRow, effort: string): 'MINIMAL' | 'LOW' | 'MEDIUM' | 'HIGH' {
  if (effort === 'minimal') {
    const routing = row.thinking?.effortRouting
    return routing?.minimal !== undefined && routing.minimal === routing.low ? 'LOW' : 'MINIMAL'
  }
  if (effort === 'low') return 'LOW'
  if (effort === 'medium') return 'MEDIUM'
  return 'HIGH'
}

/**
 * The wire model id for one effort: the routed tier, else the row's pinned id.
 *
 * Mirrors omp's `resolveWireModelId`: an effort with no routing entry (and
 * thinking off) sends `requestModelId ?? id`, which is exactly what the
 * transport itself falls back to.
 */
function googleWireModelId(row: GoogleModelRow, effort: string | undefined): string {
  return row.thinking?.effortRouting?.[effort ?? 'off'] ?? row.requestModelId ?? row.id
}

/**
 * Build the transport context both routes share.
 *
 * The system slot, history mapping, tool projection and the typed refusals are
 * identical on both routes; only the route identity inside the projected
 * messages and the error wording differ, so both come from the profile.
 * @param profile - the route being projected.
 * @param options - the assembled DSH request.
 * @returns the context for the transport's second positional argument.
 */
function projectContext(
  profile: RouteProfile,
  options: GenerateOptions<string>,
  images?: ProjectedImages,
): OmpContext {
  const tools = projectTools(options, profile)
  const systemPrompt: string[] = []
  if (options.system !== undefined && options.system.length > 0) systemPrompt.push(options.system)
  const messages: OmpHistoryMessage[] = []
  // Tool results carry no name of their own; replay pairs them by call id and
  // needs the declaration's name, so the assistant turn that issued the call
  // supplies it while history is projected in order.
  const toolNames = new Map<string, string>()
  // The transport carries system text only as a prefix (`systemPrompt`), and DSH
  // emits a system message whenever the persona or a prompt section changes
  // mid-session. `options.system` already carries the current full prompt, so a
  // late system message adds its replacement notice on top of that prefix
  // instead of failing the step: refusing it dropped a usable turn.
  for (const message of options.messages) {
    if (message.role === 'system') {
      systemPrompt.push(...systemText(message.content, profile))
      continue
    }
    if (message.role === 'user' || message.role === 'developer') {
      const content = plainContent(message.content, message.role, profile, images)
      // A developer message that carried only tool updates projects to no wire
      // content; emitting an empty turn would add noise the transport replays.
      if (content.length > 0) messages.push({ role: message.role, content, timestamp: 0 })
      continue
    }
    if (message.role === 'assistant') {
      messages.push(historyAssistant(message, toolNames, profile))
      continue
    }
    messages.push(historyToolResult(message, toolNames, profile, images))
  }

  return {
    ...(systemPrompt.length > 0 ? { systemPrompt } : {}),
    messages,
    ...(tools !== undefined ? { tools } : {}),
  }
}

/**
 * Project the request's active tool declarations onto Cursor's MCP tool list.
 *
 * `options.tools` is authoritative: DSH already folds `toolHistory` into it for
 * a route that declares no update mode, and Cursor's wire advertises one
 * declaration set per request with no way to replay an update. `deferLoading`
 * is dropped because Cursor has no deferred-loading concept; a deferred tool
 * must be callable from this route's first request or it never becomes usable.
 * A name in the profile's alias set is advertised as `dsh_<name>`; description
 * and parameters travel unchanged. A DSH tool that already carries an alias
 * name is refused: the alias maps back to the native name on the event stream,
 * so the two declarations cannot coexist.
 * @param options - the assembled request.
 * @param profile - the route being projected.
 * @returns the declarations in request order, or `undefined` when none are active.
 * @throws LlmError with {@link TOOL_ALIAS_COLLISION} when a declared name is
 *   already reserved for an alias.
 */
function projectTools(options: GenerateOptions<string>, profile: RouteProfile): readonly OmpTool[] | undefined {
  if (options.tools === undefined || options.tools.length === 0) return undefined
  const byName = new Map<string, OmpTool>()
  for (const tool of options.tools) {
    const reservedFor = dshToolName(tool.name, profile)
    if (reservedFor !== tool.name) {
      throw LlmError.fromFailure({
        message: `llm-omp-transports: the ${profile.provider} route reserves the tool name "${tool.name}" for the "${reservedFor}" tool; the DSH tool must be renamed`,
        code: TOOL_ALIAS_COLLISION,
      })
    }
    const name = wireToolName(tool.name, profile)
    byName.set(name, { name, description: tool.description, parameters: tool.parameters })
  }
  return [...byName.values()]
}

/** The wire name of one DSH tool: aliased when it collides with a native frame. */
function wireToolName(name: string, profile: RouteProfile): string {
  return profile.toolAliases?.has(name) === true ? `${TOOL_ALIAS_PREFIX}${name}` : name
}

/** The DSH name behind one wire tool name: an unaliased or foreign name is kept. */
function dshToolName(name: string, profile: RouteProfile): string {
  if (!name.startsWith(TOOL_ALIAS_PREFIX)) return name
  const original = name.slice(TOOL_ALIAS_PREFIX.length)
  return profile.toolAliases?.has(original) === true ? original : name
}

/**
 * Resolve the wire model id for one selected reasoning effort.
 *
 * Mirrors the transport's own resolution (`@oh-my-pi/pi-catalog`
 * `src/model-thinking.ts`, `resolveWireModelId`): a routed effort selects its
 * mapped wire id, while an advertised effort with no routing entry sends the
 * row's own id (`requestModelId ?? id`), which the transport already falls back
 * to when it is handed no `wireModelId`. Returning `undefined` for that case is
 * therefore the same request the reference implementation sends, and it keeps
 * every advertised effort acceptable. On an unrouted row every advertised
 * effort resolves to that same id, so choosing one is a wire-level no-op,
 * exactly as it is in omp.
 * @param row - catalog row whose `thinking` describes the advertised efforts.
 * @param effort - selected omp effort id, or `undefined` for the provider default.
 * @returns the routed wire id, or `undefined` to send the row's own id.
 * @throws LlmError with {@link UNSUPPORTED_REASONING_EFFORT} when the model does
 *   not advertise the selected effort at all.
 */
function resolveWireModelId(row: CursorModelRow, effort: string | undefined): string | undefined {
  if (effort === undefined) return undefined
  const routing = row.thinking?.effortRouting
  if (routing !== undefined && Object.hasOwn(routing, effort)) return routing[effort]
  if (row.thinking?.efforts.includes(effort) === true) return undefined
  throw new LlmError(
    `llm-omp-transports: cursor model "${row.id}" does not advertise reasoning effort "${effort}"`,
    UNSUPPORTED_REASONING_EFFORT,
  )
}


/** Collect a system-role message's text blocks; anything else is unsupported input. */
function systemText(content: readonly ContentBlock[], profile: RouteProfile): string[] {
  return content.map(block => {
    if (block.type !== 'text') throw unsupportedContent(block.type, 'system', profile)
    return block.text
  })
}

/**
 * The image bytes one projection resolved before it ran.
 *
 * DSH hands the adapter a durable attachment reference, not pixels: the
 * route's projection is synchronous and the read is not, so the caller
 * resolves every referenced image first and passes the result in keyed by
 * attachment id. A reference with no entry stays a refusal, which is what a
 * route whose transport cannot carry pixels wants.
 */
export type ProjectedImages = ReadonlyMap<string, { readonly data: string; readonly mimeType: string }>

/**
 * Map user content to Cursor's turn steps.
 *
 * Developer content may also carry `tool-addition` / `tool-removal` blocks,
 * which have no wire representation: the active declarations travel as MCP
 * tool definitions instead, so those blocks are folded out rather than refused.
 * An image block is forwarded only when `images` carries its bytes; every
 * other non-text block is still a typed refusal.
 */
function plainContent(
  content: readonly ContentBlock[],
  role: 'user' | 'developer',
  profile: RouteProfile,
  images: ProjectedImages | undefined,
): OmpContentBlock[] {
  return content.flatMap((block): OmpContentBlock[] => {
    if (block.type === 'text') return [{ type: 'text', text: block.text }]
    if (block.type === 'image') {
      const resolved = images?.get(String(block.attachment.attachmentId))
      // A route that carries images still refuses one whose bytes were not read:
      // forwarding a reference the wire cannot resolve would fail the turn later,
      // and the attachment id is what makes this refusal actionable.
      if (resolved === undefined) throw imageNotResolved(block.attachment.attachmentId, role, profile)
      return [{ type: 'image', data: resolved.data, mimeType: resolved.mimeType }]
    }
    if (role === 'developer' && (block.type === 'tool-addition' || block.type === 'tool-removal')) return []
    throw unsupportedContent(block.type, role, profile)
  })
}

/**
 * Map one DSH assistant message to an omp history step.
 *
 * The model id and the transport identity stay the ones that produced the
 * message. The transport's K3 checks (`canReplayCursorThinking`,
 * `assertCursorKimiK3HistoryReplayable`) trust `api`/`provider`/`model`, so a
 * turn from another route keeps its real provider: claiming the Cursor identity
 * for it would let foreign reasoning be replayed as native thinking. Only
 * history this route produced carries the Cursor identity.
 *
 * Reasoning from another provider is dropped rather than forwarded: it is not
 * Cursor-signed, the transport replays reasoning only for such history, and for
 * a K3 target the mismatched identity makes it refuse the history outright.
 *
 * Tool calls keep their provider-issued id so the transport can pair the
 * replayed call with the `toolResult` step that answers it. A name the route
 * aliases is replayed under its alias, so the declaration the request
 * advertises and the call the server saw agree.
 */
function historyAssistant(
  message: DshAssistantMessage,
  toolNames: Map<string, string>,
  profile: RouteProfile,
): OmpAssistantMessage {
  const source = message.source
  const routeSourced = source.provider === profile.provider
  return {
    role: 'assistant',
    content: message.content.flatMap((block): OmpContentBlock[] => {
      if (block.type === 'text') return [{ type: 'text', text: block.text }]
      if (block.type === 'reasoning') return routeSourced ? [{ type: 'thinking', thinking: block.text }] : []
      if (block.type === 'tool-call') {
        const name = wireToolName(block.name, profile)
        toolNames.set(block.id, name)
        return [{ type: 'toolCall', id: block.id, name, arguments: toolArguments(block) }]
      }
      throw unsupportedContent(block.type, 'assistant', profile)
    }),
    model: source.model,
    api: routeSourced ? profile.api : source.provider,
    provider: routeSourced ? profile.provider : source.provider,
    usage: EMPTY_USAGE,
    stopReason: 'stop',
    timestamp: 0,
  }
}

/**
 * Map one DSH `tool` message to the omp result step the transport replays.
 *
 * The name comes from the assistant call carried earlier in the same history;
 * an orphan result (a truncated history) keeps an empty name, which the
 * transport renders as text because nothing pairs it. A result can carry an
 * image (a tool that read a picture), and the transport encodes it as MCP
 * image content; a block whose bytes were not resolved is refused by name.
 */
function historyToolResult(
  message: ToolResultMessage,
  toolNames: ReadonlyMap<string, string>,
  profile: RouteProfile,
  images: ProjectedImages | undefined,
): OmpHistoryMessage {
  return {
    role: 'toolResult',
    toolCallId: message.toolCallId,
    toolName: toolNames.get(message.toolCallId) ?? '',
    content: message.content.map(block => {
      if (block.type === 'text') return { type: 'text', text: block.text }
      if (block.type === 'image') {
        const resolved = images?.get(String(block.attachment.attachmentId))
        if (resolved === undefined) throw imageNotResolved(block.attachment.attachmentId, 'tool', profile)
        return { type: 'image', data: resolved.data, mimeType: resolved.mimeType }
      }
      throw unsupportedContent(block.type, 'tool', profile)
    }),
    isError: message.isError === true,
    timestamp: 0,
  }
}

/** Parse a historical tool call's raw JSON arguments into Cursor's object shape. */
function toolArguments(block: ToolCallBlock): Readonly<Record<string, unknown>> {
  if (block.arguments.trim().length === 0) return {}
  let value: unknown
  try {
    value = JSON.parse(block.arguments)
  } catch {
    throw invalidToolArguments(`tool call "${block.name}" (${block.id}) carries arguments that are not JSON`)
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw invalidToolArguments(`tool call "${block.name}" (${block.id}) arguments must be a JSON object`)
  }
  return value as Record<string, unknown>
}

function invalidToolArguments(detail: string): LlmError {
  return LlmError.fromFailure({ message: `llm-omp-transports: ${detail}`, code: TOOL_ARGUMENTS_INVALID })
}

/** Refuse an image whose bytes the caller did not supply, naming the attachment. */
function imageNotResolved(attachmentId: string, role: string, profile: RouteProfile): LlmError {
  return LlmError.fromFailure({
    message: `llm-omp-transports: the ${profile.provider} route has no bytes for the image in a ${role} message (attachment ${attachmentId})`,
    code: CONTENT_UNSUPPORTED,
  })
}

/**
 * Refuse a content kind this route can never carry.
 *
 * The wording names the kinds the seam forwards; a route that also carries
 * images still reaches this for files and whatever a future producer adds.
 */
function unsupportedContent(kind: string, role: string, profile: RouteProfile): LlmError {
  return LlmError.fromFailure({
    message: `llm-omp-transports: the ${profile.provider} route carries text, reasoning and tool calls only; ${role} message content block "${kind}" is not supported`,
    code: CONTENT_UNSUPPORTED,
  })
}

/**
 * Translate one omp event stream into DSH chunks.
 *
 * The stream shape is omp's `AssistantMessageEvent` on both routes; the profile
 * supplies the route identity inside messages, the code an unclassified
 * failure falls back to, and (Cursor only) the marker of a call the transport
 * already answered.
 *
 * Known-but-unsupported events (images) throw a typed error; an unknown event
 * kind throws {@link UNKNOWN_EVENT} rather than being skipped. A tool-call
 * lifecycle becomes DSH's `block-start` / `tool-call-delta` / `block-end`
 * sequence, and the turn finishes `tool-calls` whether the transport labelled
 * it `toolUse` or left the default `stop`. An aliased tool name is restored to
 * the DSH one here, so DSH's tool loop sees the tool it declared.
 * @param events - the transport's event stream for one turn.
 * @param signal - caller cancellation; an abort that races a provider error
 *   classifies that error as an aborted finish, as the seam expects.
 * @param profile - route facts; defaults to the shipped Cursor route.
 * @returns chunks ending with `usage` then `finish`.
 * @throws LlmError for unsupported or unrecognized events, a tool-call event
 *   without its call block, and when the source ends without a terminal event.
 */
export async function* projectEvents(
  events: AsyncIterable<OmpAssistantMessageEvent>,
  signal?: AbortSignal,
  profile: RouteProfile = CURSOR_PROFILE,
): AsyncGenerator<StreamChunk> {
  for await (const event of events) {
    switch (event.type) {
      case 'start':
        break
      case 'thinking_start':
        yield { type: 'block-start', index: event.contentIndex, blockType: 'reasoning' }
        break
      case 'thinking_delta':
        yield { type: 'reasoning-delta', index: event.contentIndex, text: event.delta }
        break
      case 'thinking_end':
        yield { type: 'block-end', index: event.contentIndex, block: { type: 'reasoning', text: event.content } }
        break
      case 'text_start':
        yield { type: 'block-start', index: event.contentIndex, blockType: 'text' }
        break
      case 'text_delta':
        yield { type: 'text-delta', index: event.contentIndex, text: event.delta }
        break
      case 'text_end':
        yield { type: 'block-end', index: event.contentIndex, block: { type: 'text', text: event.content } }
        break
      case 'toolcall_start': {
        // Resolve the call now: DSH needs its id on every following delta, and a
        // start without a block would leave a block that can never be closed.
        const call = toolCallOf(event.contentIndex, event.partial, profile)
        if (isTransportResolved(call, profile)) break
        yield { type: 'block-start', index: event.contentIndex, blockType: 'tool-call' }
        break
      }
      case 'toolcall_delta': {
        const call = toolCallOf(event.contentIndex, event.partial, profile)
        if (isTransportResolved(call, profile)) break
        yield {
          type: 'tool-call-delta',
          index: event.contentIndex,
          id: ToolCallId(call.id),
          name: dshToolName(call.name, profile),
          argumentsDelta: event.delta ?? '',
        }
        break
      }
      case 'toolcall_end': {
        const call = event.toolCall ?? toolCallOf(event.contentIndex, event.partial, profile)
        if (isTransportResolved(call, profile)) break
        yield {
          type: 'block-end',
          index: event.contentIndex,
          block: {
            type: 'tool-call',
            id: ToolCallId(call.id),
            name: dshToolName(call.name, profile),
            arguments: JSON.stringify(call.arguments ?? {}),
          },
        }
        break
      }
      case 'image_end':
        throw unsupportedContent('image', 'assistant', profile)
      case 'done':
        yield { type: 'usage', usage: toTokenUsage(event.message.usage) }
        yield doneFinish(event.message, event.reason, profile)
        return
      case 'error':
        yield { type: 'usage', usage: toTokenUsage(event.error.usage) }
        yield errorFinish(event.error, event.reason, signal, profile)
        return
      default: {
        const kind = (event as { type?: unknown }).type
        throw LlmError.fromFailure({
          message: `llm-omp-transports: unrecognized ${profile.provider} event "${String(kind)}"`,
          code: UNKNOWN_EVENT,
        })
      }
    }
  }
  throw new LlmError(`llm-omp-transports: ${profile.provider} event stream ended without done/error`, STREAM_CLOSED)
}

/** Whether the route's transport already answered this tool call, so DSH must not run it. */
function isTransportResolved(block: OmpContentBlock | undefined, profile: RouteProfile): boolean {
  const marker = profile.transportResolvedMarker
  return (
    block !== undefined &&
    marker !== undefined &&
    Object.getOwnPropertySymbols(block).some(symbol => symbol.description === marker)
  )
}

/**
 * Read the tool call one event with `contentIndex` refers to.
 *
 * omp emits `toolcall_start` / `toolcall_delta` with the assembled message as
 * `partial`, whose block at `contentIndex` is the call that was just pushed; an
 * adapter cannot invent the id, so a missing block is a malformed stream rather
 * than something to paper over.
 */
function toolCallOf(
  contentIndex: number,
  partial: OmpAssistantMessage | undefined,
  profile: RouteProfile,
): OmpToolCallBlock {
  const block = partial?.content[contentIndex]
  if (block?.type !== 'toolCall' || typeof block.id !== 'string' || typeof block.name !== 'string') {
    throw LlmError.fromFailure({
      message: `llm-omp-transports: ${profile.provider} tool-call event at index ${contentIndex} carries no call block`,
      code: MALFORMED_TOOL_CALL,
    })
  }
  return block as OmpToolCallBlock
}

/**
 * Map omp's finished message to a DSH finish reason.
 *
 * The transport leaves `stopReason` at its default `stop` for an external
 * handoff — the agent loop, not the provider, decides the turn ends on a tool
 * call — so the assembled content is what identifies a tool-call finish. Calls
 * the transport answered itself were never streamed to DSH, so they cannot be
 * what makes the turn a tool-call turn; a turn whose only content is such calls
 * still happened, so it finishes `stop` instead of the empty-response error.
 * @param message - the assembled assistant message.
 * @param reason - the terminal event's own reason.
 * @returns the mapped finish chunk.
 * @throws LlmError with {@link UNKNOWN_FINISH} for a reason outside the mapped set.
 */
function doneFinish(
  message: OmpAssistantMessage,
  reason: 'stop' | 'length' | 'toolUse',
  profile: RouteProfile,
): FinishChunk {
  if (reason === 'toolUse') return finishOf('tool-calls')
  if (reason === 'length') return finishOf('max-tokens')
  if (reason === 'stop') {
    // Calls the transport answered itself were never streamed to DSH, so they
    // do not make this a tool-call turn.
    const visible = message.content.filter(
      block => block.type !== 'toolCall' || !isTransportResolved(block, profile),
    )
    if (visible.some(block => block.type === 'toolCall')) return finishOf('tool-calls')
    if (visible.length === 0 && message.content.length === 0) {
      return finishOf('error', {
        message: `llm-omp-transports: ${profile.provider} model "${message.model}" completed the turn with no content`,
        code: EMPTY_RESPONSE_CODE,
      })
    }
    return finishOf('stop')
  }
  throw LlmError.fromFailure({
    message: `llm-omp-transports: unrecognized ${profile.provider} stop reason "${String(reason)}"`,
    code: UNKNOWN_FINISH,
  })
}

/**
 * Map an in-band transport error to a DSH finish chunk.
 * @param message - the failed assistant message.
 * @param reason - the error event's own reason.
 * @param signal - caller cancellation, which outranks the provider's own verdict.
 */
function errorFinish(
  message: OmpAssistantMessage,
  reason: 'aborted' | 'error',
  signal: AbortSignal | undefined,
  profile: RouteProfile,
): FinishChunk {
  const text = message.errorMessage ?? `${profile.provider} stream error`
  if (signal?.aborted === true || reason === 'aborted') {
    return finishOf('aborted', failureOf(text, ABORTED_CODE, message.errorStatus))
  }
  if (isContextWindowExceededError(text) || /\bCONVERSATION_TOO_LONG\b/.test(text)) {
    return finishOf('error', failureOf(text, CONTEXT_WINDOW_EXCEEDED_CODE, message.errorStatus))
  }
  // A rejection the transport itself marked transient is retryable whatever status
  // it arrived on: Cursor answers a poisoned conversation with a 400, and that 400
  // is the case where re-running the step reaches a fresh wire id. The bit is the
  // transport's verdict, so it wins over a status-only reading of the same failure.
  const verdict = profile.retryableErrorId
  if (verdict !== undefined && message.errorId !== undefined && (message.errorId & verdict) !== 0) {
    return finishOf('error', failureOf(text, TRANSPORT_RETRYABLE_CODE, message.errorStatus))
  }
  return finishOf('error', failureOf(text, classifyFailure(text, message.errorStatus, profile), message.errorStatus))
}

/**
 * The terminal chunk for a turn the caller cancelled before it reached the
 * transport; the adapter yields it instead of resolving a credential.
 */
export function abortedFinish(): StreamChunk {
  return finishOf('aborted', failureOf('llm-omp-transports: request aborted before it was sent', ABORTED_CODE, undefined))
}

/** Build one terminal finish chunk. */
function finishOf(kind: 'stop' | 'max-tokens' | 'tool-calls'): FinishChunk
function finishOf(kind: 'error' | 'aborted', failure: LlmFailure): FinishChunk
function finishOf(kind: 'stop' | 'max-tokens' | 'tool-calls' | 'error' | 'aborted', failure?: LlmFailure): FinishChunk {
  if (kind === 'error' || kind === 'aborted') {
    if (failure === undefined) throw new Error('llm-omp-transports: an error finish requires a failure')
    return { type: 'finish', reason: { kind, failure } }
  }
  return { type: 'finish', reason: { kind } }
}

/** Build a failure record, omitting an absent HTTP status. */
function failureOf(message: string, code: string, status: number | undefined): LlmFailure {
  return {
    message,
    code,
    ...(status !== undefined && Number.isInteger(status) && status > 0 ? { status } : {}),
  }
}

/**
 * Classify a transport failure into the seam's provider-neutral code vocabulary.
 *
 * omp's provider error names arrive in the message (Cursor's transport prefixes
 * them with `Cursor`), and the transport also records the HTTP status it
 * derived. Status wins because it is the transport's own classification; the
 * profile supplies the unclassified fallback.
 */
function classifyFailure(message: string, status: number | undefined, profile: RouteProfile): string {
  if (status === 401 || status === 403) return 'AUTH'
  if (status === 404) return 'NOT_FOUND'
  if (status === 429) return 'RATE_LIMIT'
  if (status !== undefined && status >= 500) return 'SERVER'
  if (status === 400 || status === 413) return 'INVALID_REQUEST'
  if (/\bRESOURCE_EXHAUSTED\b|\bRATE_LIMITED\b|\bGENERIC_RATE_LIMIT_EXCEEDED\b/.test(message)) return 'RATE_LIMIT'
  if (/\bNOT_FOUND\b|\bFILE_NOT_FOUND\b/.test(message)) return 'NOT_FOUND'
  if (/\bUNAUTHORIZED\b|\bBAD_USER_API_KEY\b/.test(message)) return 'AUTH'
  if (/\bPROVIDER_ERROR\b|\bINTERNAL\b|\bNETWORK_ERROR\b/.test(message)) return 'SERVER'
  return profile.fallbackErrorCode
}

/**
 * Map omp usage to the seam's disjoint counters.
 *
 * `input` is already uncached on the Cursor path (the transport subtracts cache
 * reads and writes from the prompt total), cache fields appear only when non-zero
 * (omp reports zeros, not absence), and the aggregate total is derived from the
 * disjoint buckets so a mid-turn estimate that omitted cache tokens cannot
 * understate it.
 */
function toTokenUsage(usage: OmpUsage): TokenUsage {
  const { input, output, cacheRead, cacheWrite } = usage
  return {
    inputTokens: input,
    outputTokens: output,
    totalTokens: input + output + cacheRead + cacheWrite,
    ...(cacheRead > 0 ? { cacheReadTokens: cacheRead } : {}),
    ...(cacheWrite > 0 ? { cacheWriteTokens: cacheWrite } : {}),
    ...(usage.reasoningTokens !== undefined && usage.reasoningTokens > 0
      ? { reasoningTokens: usage.reasoningTokens }
      : {}),
  }
}
