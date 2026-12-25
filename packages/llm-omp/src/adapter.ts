/**
 * Adapter for the omp-owned routes this plugin serves.
 *
 * Each route shares one shape: the provider speaks its own agent protocol
 * (Devin's Connect-framed `GetChatMessage`) through an omp build artifact in
 * `lib/omp/*.mjs`. The
 * transport is injected rather than imported so this module stays free of the
 * bundled artifacts and tests can replay recorded event scripts. A
 * {@link TransportRoute} carries what differs per route: the catalog, the
 * projection and the credential key; the base class carries the shared
 * credential/turn ordering.
 *
 * The catalogs are the generated `src/catalog/*.ts`, so `listModels` and
 * `resolveModel` answer without a network call and carry the transport flags the
 * projection needs (effort routing, max mode, glyph tokenization).
 *
 * @module dsh-llm-omp-transports/adapter
 */
import {
  IMAGE_OFFLOAD_REQUIRED_CODE,
  INVALID_CREDENTIAL_CODE,
  LlmAdapter,
  LlmError,
  ReasoningEffortId,
  offloadedImageText,
  requestImageHandleText,
  requiredImageOffload,
  resolveRetryPolicy,
  textOnlyImageText,
} from '@deepseek-ai/dsh-llm'
import { normalizeApiKey } from '@deepseek-ai/dsh-credentials'
import type {
  ContentBlock,
  GenerateOptions,
  ImageBlock,
  LlmImageRequestPrice,
  LlmImageRequestPricing,
  LlmModelInfo,
  LlmProviderInfo,
  LlmResolvedModelInfo,
  ModelModality,
  ResolvedRetryPolicy,
  StreamChunk,
} from '@deepseek-ai/dsh-llm'

import { CURSOR_MODELS } from './catalog/cursor.js'
import { DEVIN_MODELS } from './catalog/devin.js'
import { FACTORY_DROID_MODELS } from './catalog/factory-droid.js'
import { GITLAB_DUO_MODELS } from './catalog/gitlab-duo.js'
import { GITLAB_DUO_AGENT_MODELS } from './catalog/gitlab-duo-agent.js'
import { ANTIGRAVITY_CLI_MODELS } from './catalog/antigravity-cli.js'
import { CURSOR_CREDENTIAL_KEY } from './cursor/credentials.js'
import { DEVIN_CREDENTIAL_KEY } from './devin/credentials.js'
import {
  ANTIGRAVITY_CLI_PROFILE,
  CONTENT_UNSUPPORTED,
  CURSOR_PROFILE,
  DEVIN_PROFILE,
  FACTORY_DROID_PROFILE,
  GITLAB_DUO_AGENT_PROFILE,
  GITLAB_DUO_PROFILE,
  abortedFinish,
  projectRequest,
  projectDevinRequest,
  projectEvents,
  projectFactoryDroidRequest,
  projectGitLabDuoAgentRequest,
  projectGitLabDuoRequest,
  projectAntigravityCliRequest,
} from './projection.js'
import type { ProjectedImages, RouteProfile } from './projection.js'
import type { OmpAssistantMessageEvent, OmpContext } from './omp.js'
import type {
  CursorModelRow,
  DevinModelRow,
  FactoryDroidModelRow,
  GitLabDuoAgentModelRow,
  GitLabDuoModelRow,
  GoogleModelRow,
  OmpCursorModel,
  OmpCursorOptions,
  OmpDevinModel,
  OmpDevinOptions,
  OmpFactoryDroidModel,
  OmpFactoryDroidOptions,
  OmpGitLabDuoAgentModel,
  OmpGitLabDuoModel,
  OmpGitLabDuoOptions,
  OmpGitLabDuoWorkflowOptions,
  OmpAntigravityCliModel,
  OmpAntigravityCliOptions,
} from './omp.js'

/** The Cursor provider route this adapter owns. */
export const CURSOR_ROUTE = 'cursor'
/** The Devin provider route this adapter owns. */
export const DEVIN_ROUTE = 'devin'
/** The Antigravity ACP provider route this adapter owns. */
export const ANTIGRAVITY_CLI_ROUTE = 'antigravity-cli'
/** The Factory Droid provider route this adapter owns. */
export const FACTORY_DROID_ROUTE = 'factory-droid'
/** The GitLab Duo proxy provider route this adapter owns. */
export const GITLAB_DUO_ROUTE = 'gitlab-duo'
/** The GitLab Duo agent (Duo Workflow) provider route this adapter owns. */
export const GITLAB_DUO_AGENT_ROUTE = 'gitlab-duo-agent'

/** Machine code for a model id the generated catalog does not contain. */
export const UNKNOWN_MODEL = 'UNKNOWN_MODEL'
/** Machine code for a provider route this adapter does not serve. */
export const UNKNOWN_PROVIDER = 'UNKNOWN_PROVIDER'

function assertUsableApiKey(raw: string, pkg: string, ref: string): string {
  const checked = normalizeApiKey(raw)
  if (checked.ok) return checked.value
  throw new LlmError(checked.reason === 'empty'
    ? `${pkg}: the API key resolved from ${ref} is blank; set ${ref} to the raw key (the web Models page writes it) or export it in the launching environment`
    : `${pkg}: the API key resolved from ${ref} contains characters no HTTP header can carry; set ${ref} to the raw key alone (the web Models page writes it)`,
    INVALID_CREDENTIAL_CODE)
}

/**
 * Input modalities one advertised row carries.
 *
 * A row's own `input` is advertisable only when the route can actually carry
 * every modality it names. DSH keys its image gate on this list, and it skips
 * its own image→text fallback once `image` is present, so an over-claim fails
 * the turn after the fallback is already gone. The route therefore states its
 * reachable set here, and a row outside it is narrowed to text.
 */
const TEXT_ONLY: readonly ModelModality[] = ['text']

/** Route-owned request image limits, matching the DSH pi-ai defaults. */
const MAX_REQUEST_IMAGE_BYTES = 20 * 1024 * 1024
const REQUEST_IMAGE_MAX_PIXELS = 2048 * 2048
/** Per-image raw-byte cap: one twentieth of the request budget, scaled from base64. */
const REQUEST_IMAGE_MAX_BYTES = Math.floor(MAX_REQUEST_IMAGE_BYTES / 20 / 4) * 3
const MAX_REQUEST_IMAGES = 50
const IMAGE_OFFLOAD_COUNT_QUANTUM = 10
/** Visual tokens per retained image, matching pi-ai's 4800-char estimate at 3.5 chars/token. */
const ESTIMATED_IMAGE_TOKENS = Math.ceil(4800 / 3.5)

/** Aspect-preserving dimensions inside the route's total-pixel budget. */
function fitImageDimensions(width: number, height: number, maxPixels: number): { width: number; height: number } {
  if (width <= 0 || height <= 0) return { width: Math.max(1, width), height: Math.max(1, height) }
  const scale = Math.min(1, Math.sqrt(maxPixels / (width * height)))
  if (scale === 1) return { width, height }
  if (width >= height) {
    let projectedWidth = Math.max(1, Math.floor(width * scale))
    let projectedHeight = Math.max(1, Math.round(projectedWidth * height / width))
    while (projectedWidth * projectedHeight > maxPixels && projectedWidth > 1) {
      projectedWidth -= 1
      projectedHeight = Math.max(1, Math.round(projectedWidth * height / width))
    }
    return { width: projectedWidth, height: projectedHeight }
  }
  let projectedHeight = Math.max(1, Math.floor(height * scale))
  let projectedWidth = Math.max(1, Math.round(projectedHeight * width / height))
  while (projectedWidth * projectedHeight > maxPixels && projectedHeight > 1) {
    projectedHeight -= 1
    projectedWidth = Math.max(1, Math.round(projectedHeight * width / height))
  }
  return { width: projectedWidth, height: projectedHeight }
}

/** The resize and byte target one request image is encoded against. */
function imageRequestTargetFor(ref: { readonly width?: number; readonly height?: number }): { readonly width: number; readonly height: number; readonly maxImageBytes: number; readonly imageTargetBytes: number } {
  const fitted = fitImageDimensions(ref.width ?? 1, ref.height ?? 1, REQUEST_IMAGE_MAX_PIXELS)
  return { width: fitted.width, height: fitted.height, maxImageBytes: REQUEST_IMAGE_MAX_BYTES, imageTargetBytes: REQUEST_IMAGE_MAX_BYTES }
}

/** Read one image through the store's resizing path when it exposes one. */
async function readRequestImage(
  store: AttachmentsLike,
  ref: ImageAttachmentLike,
  signal?: AbortSignal,
): Promise<RequestImageLike> {
  const target = imageRequestTargetFor(ref)
  if (store.readImageRequest !== undefined) {
    const version = await store.readImageRequest(ref, target, signal)
    return version
  }
  const read = await store.readImage(ref, signal)
  return { data: read.data, mediaType: ref.mediaType, bytes: read.data.byteLength, width: ref.width ?? 1, height: ref.height ?? 1 }
}

/**
 * Every durable image reference in one request, keyed by attachment id.
 *
 * One image can appear in more than one message, and the store is content
 * addressed, so the same reference is read once. User, developer and tool
 * content is visited: those are the blocks the projection forwards, a tool
 * result being what a tool that reads a picture hands back.
 */
function imageRefsOf(
  messages: readonly { readonly role: string; readonly content: readonly ContentBlock[] }[],
): Map<string, { readonly attachmentId: string; readonly mediaType: string }> {
  const refs = new Map<string, { readonly attachmentId: string; readonly mediaType: string }>()
  const visit = (blocks: readonly ContentBlock[]): void => {
    for (const block of blocks) {
      if (block.type === 'image') {
        // An offloaded occurrence travels as placeholder text, so its bytes are never read.
        if (block.offloaded === true) continue
        const attachment = block.attachment as { readonly attachmentId: string; readonly mediaType: string }
        refs.set(String(attachment.attachmentId), attachment)
        continue
      }
      // A tool result's own content is typed as plain text on this seam, but the
      // provider may still have nested an image there; the runtime shape is what
      // decides, and a block without `content` is simply not one.
      const nested = (block as unknown as { readonly content?: readonly ContentBlock[] }).content
      if (Array.isArray(nested)) visit(nested)
    }
  }
  for (const message of messages) {
    // Only the roles whose content this seam forwards: system text travels as a
    // prompt prefix and never carries a block, while an assistant turn carries
    // text, reasoning and tool calls.
    if (message.role === 'user' || message.role === 'developer' || message.role === 'tool') {
      visit(message.content)
    }
  }
  return refs
}

/** The modalities a row advertises, narrowed to what its route can carry. */
function modalitiesFor(row: TransportRow, carried: readonly ModelModality[]): readonly ModelModality[] {
  const declared = (row as { readonly input?: readonly string[] }).input ?? TEXT_ONLY
  return declared.filter((modality): modality is ModelModality =>
    carried.includes(modality as ModelModality),
  )
}

/** Display names for the catalog's reasoning efforts. */
const EFFORT_NAMES: Readonly<Record<string, string>> = {
  minimal: 'Minimal',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  xhigh: 'Extra high',
  max: 'Max',
}

/** The catalog fields every route's row must carry. */
interface TransportRow {
  readonly id: string
  readonly name: string
  /** Absent when the pin states no number for the row (the seam's field is optional). */
  readonly contextWindow?: number
  /** The input kinds the pin advertises for the row; absent means text only. */
  readonly input?: readonly string[]
}

/** The transport options both routes accept at their shared surface. */
interface TransportOptions {
  readonly apiKey?: string
  readonly signal?: AbortSignal
}

/** One omp transport function, narrowed to the plugin's event contract. */
export type OmpTransportOf<Model, Options> = (
  model: Model,
  context: OmpContext,
  options: Options,
) => AsyncIterable<OmpAssistantMessageEvent>

/** The three positional transport arguments a projection produces. */
export interface ProjectedTransportRequest<Model, Options> {
  readonly model: Model
  readonly context: OmpContext
  /** Transport options without the credential; the adapter injects `apiKey`. */
  readonly options: Omit<Options, 'apiKey'> & { readonly apiKey?: string }
}

/** What differs between the routes: identity, catalog, projection and credential record. */
export interface TransportRoute<Row extends TransportRow, Model, Options extends TransportOptions> {
  /** Provider id; also the registered route set the projection's profile accepts. */
  readonly id:
    | 'cursor'
    | 'devin'
    | 'factory-droid'
    | 'gitlab-duo'
    | 'gitlab-duo-agent'
    | 'antigravity-cli'
  /** Models-page / provider-info display name. */
  readonly displayName: string
  /** The `ctx.credentials` record this route reads. */
  readonly credentialKey: string
  /** Projection facts: identity, fallback error code and transport-resolved marker. */
  readonly profile: RouteProfile
  /** The generated catalog. */
  readonly models: readonly Row[]
  /**
   * The input modalities this route's transport can actually carry.
   *
   * A row's own `input` is narrowed to this set before it is advertised, so a
   * route that forwards no pixels never claims `image` and DSH keeps its own
   * image→text fallback in play for it.
   */
  readonly carries: readonly ModelModality[]
  /**
   * The reachable transient failures, as a retry policy DSH's own retry loop runs.
   *
   * A route may omit this, and then every failure surfaces to the caller. Cursor
   * needs one: its agent protocol answers a poisoned conversation with a 400
   * `PROVIDER_ERROR` that carries no tokens, and the transport only rotates the
   * wire id for the next turn. Re-running the step on the rotated id is what
   * turns that into a retried request.
   */
  readonly retry?: ResolvedRetryPolicy
  /** Project one DSH request onto this route's transport arguments. */
  readonly project: (
    row: Row,
    options: GenerateOptions<string>,
    images?: ProjectedImages,
  ) => ProjectedTransportRequest<Model, Options>
  /**
   * The row's advertised reasoning efforts.
   *
   * Cursor's rows carry `thinking.efforts`; Devin's rows advertise none (a
   * selected effort is refused by its projection), so the route may omit this.
   */
  readonly efforts?: (row: Row) => readonly string[] | undefined
}

/**
 * The Cursor route's facts.
 *
 * `sessionFor` is the adapter-owned map that carries one Cursor Run across the
 * steps of a tool turn: the relay parks a held MCP call in it and resumes on the
 * next call. Keying it per DSH session keeps one session's parked turn from
 * resuming another's, and the small bound keeps a long-lived daemon from
 * retaining every session it ever served.
 */
export const CURSOR_TRANSPORT_ROUTE: TransportRoute<CursorModelRow, OmpCursorModel, OmpCursorOptions> = (() => {
  const sessions = new Map<string, Map<string, unknown>>()
  const sessionFor = (key: string): Map<string, unknown> => {
    const existing = sessions.get(key)
    if (existing !== undefined) {
      // Re-insert on every use so the eviction below is LRU, not FIFO: an active
      // session's parked tool turn must never be the first one dropped.
      sessions.delete(key)
      sessions.set(key, existing)
      return existing
    }
    if (sessions.size >= 64) {
      const oldest = sessions.keys().next().value
      if (oldest !== undefined) sessions.delete(oldest)
    }
    const created = new Map<string, unknown>()
    sessions.set(key, created)
    return created
  }
  return {
    id: CURSOR_ROUTE,
    displayName: 'Cursor',
    credentialKey: CURSOR_CREDENTIAL_KEY,
    profile: CURSOR_PROFILE,
    models: CURSOR_MODELS,
    carries: ['text', 'image'],
    // A poisoned conversation answers 400 `PROVIDER_ERROR` with no tokens, and the
    // transport rotates the wire id so the next attempt reaches a fresh one. The
    // projection reports that verdict as `TRANSPORT`, which is what this policy
    // retries; `SERVER` and `RATE_LIMIT` cover the upstream being briefly down.
    // `INVALID_REQUEST` is deliberately absent: a genuinely malformed request
    // replays identically, and Cursor's poisoned-conversation 400 no longer
    // reaches that code.
    retry: resolveRetryPolicy(
      {
        mode: 'normal',
        maxRetries: 3,
        retryableCodes: ['TRANSPORT', 'SERVER', 'RATE_LIMIT', 'TIMEOUT', 'EMPTY_RESPONSE'],
        backoff: { initialDelayMs: 500, maxDelayMs: 4000 },
      },
      'llm-omp-transports/cursor',
    ),
    project: (row, options, images) =>
      projectRequest(
        row,
        options,
        undefined,
        sessionFor(String(options.sessionId ?? 'default')),
        images,
      ),
    efforts: row => row.thinking?.efforts,
  }
})()

/** The Devin route's facts. */
export const DEVIN_TRANSPORT_ROUTE: TransportRoute<DevinModelRow, OmpDevinModel, OmpDevinOptions> = {
  id: DEVIN_ROUTE,
  displayName: 'Devin',
  credentialKey: DEVIN_CREDENTIAL_KEY,
  profile: DEVIN_PROFILE,
  models: DEVIN_MODELS,
  carries: ['text'],
  project: (row, options) => projectDevinRequest(row, options),
}

/**
 * The Antigravity CLI (ACP) route's facts.
 *
 * The transport is omp's `streamAntigravityCli`: it runs the official `agy`
 * binary over ACP, so a row's `baseUrl` is unused and the credential is the
 * staged consumer grant. `state` is the adapter-owned map that carries agy's
 * conversation across the steps of one tool turn — the provider parks an MCP
 * request in it and resumes on the next call.
 */
export const ANTIGRAVITY_CLI_TRANSPORT_ROUTE: TransportRoute<
  GoogleModelRow,
  OmpAntigravityCliModel,
  OmpAntigravityCliOptions
> = (() => {
  // agy's conversation state is per DSH session: keying it prevents one session's
  // parked tool turn from resuming another's, and the small bound keeps a long-lived
  // daemon from retaining every session it ever served.
  const sessions = new Map<string, Map<string, unknown>>()
  const stateFor = (key: string): Map<string, unknown> => {
    const existing = sessions.get(key)
    if (existing !== undefined) {
      // Re-insert on every use so the eviction below is LRU, not FIFO: an active
      // session's parked tool turn must never be the first one dropped.
      sessions.delete(key)
      sessions.set(key, existing)
      return existing
    }
    if (sessions.size >= 64) {
      const oldest = sessions.keys().next().value
      if (oldest !== undefined) sessions.delete(oldest)
    }
    const created = new Map<string, unknown>()
    sessions.set(key, created)
    return created
  }
  return {
    id: ANTIGRAVITY_CLI_ROUTE,
    displayName: 'Antigravity (agy)',
    credentialKey: `llm-omp-transports/${ANTIGRAVITY_CLI_ROUTE}`,
    profile: ANTIGRAVITY_CLI_PROFILE,
    models: ANTIGRAVITY_CLI_MODELS,
    carries: ['text'],
    project: (row, options) =>
      projectAntigravityCliRequest(
        row,
        ANTIGRAVITY_CLI_PROFILE,
        options,
        stateFor(String(options.sessionId ?? 'default')),
        process.cwd(),
      ),
  }
})()

/**
 * The Factory Droid route's credential record.
 *
 * The WorkOS device-code resolver that reads and writes it lands with the auth
 * task; the key is declared here because the adapter is what names it in
 * `assertUsableApiKey` refusals, and both sides must agree on the string.
 */
export const FACTORY_DROID_CREDENTIAL_KEY = `llm-omp-transports/${FACTORY_DROID_ROUTE}` as const

/**
 * The Factory Droid route's facts.
 *
 * The rows come from the KDL registry seed (the pin's `models.json` has no
 * factory-droid rows), and the transport picks one of four wire protocols from
 * the model id inside the artifact, so the route record carries no wire field.
 */
export const FACTORY_DROID_TRANSPORT_ROUTE: TransportRoute<
  FactoryDroidModelRow,
  OmpFactoryDroidModel,
  OmpFactoryDroidOptions
> = {
  id: FACTORY_DROID_ROUTE,
  displayName: 'Factory Droid',
  credentialKey: FACTORY_DROID_CREDENTIAL_KEY,
  profile: FACTORY_DROID_PROFILE,
  models: FACTORY_DROID_MODELS,
  carries: ['text'],
  project: (row, options) => projectFactoryDroidRequest(row, options),
}

/** The GitLab Duo proxy route's credential record. */
export const GITLAB_DUO_CREDENTIAL_KEY = `llm-omp-transports/${GITLAB_DUO_ROUTE}` as const

/**
 * The GitLab Duo proxy route's facts.
 *
 * The rows come from the pinned catalog's proxy table; each carries the upstream
 * id and the wire the gateway routes it to, so the route record needs no wire
 * field — the transport resolves both from the row.
 */
export const GITLAB_DUO_TRANSPORT_ROUTE: TransportRoute<
  GitLabDuoModelRow,
  OmpGitLabDuoModel,
  OmpGitLabDuoOptions
> = {
  id: GITLAB_DUO_ROUTE,
  displayName: 'GitLab Duo',
  credentialKey: GITLAB_DUO_CREDENTIAL_KEY,
  profile: GITLAB_DUO_PROFILE,
  models: GITLAB_DUO_MODELS,
  carries: ['text'],
  project: (row, options) => projectGitLabDuoRequest(row, options),
}

/** The GitLab Duo agent route's credential record. */
export const GITLAB_DUO_AGENT_CREDENTIAL_KEY = `llm-omp-transports/${GITLAB_DUO_AGENT_ROUTE}` as const

/**
 * The GitLab Duo agent route's facts.
 *
 * One static row: the provider's live model discovery is a non-goal for this
 * slice, so the picker offers what the pinned catalog declares. The transport
 * runs GitLab's server-side workflow loop over a WebSocket; tool execution stays
 * on DSH's side, so the route record carries no executor or wire-model field.
 */
export const GITLAB_DUO_AGENT_TRANSPORT_ROUTE: TransportRoute<
  GitLabDuoAgentModelRow,
  OmpGitLabDuoAgentModel,
  OmpGitLabDuoWorkflowOptions
> = {
  id: GITLAB_DUO_AGENT_ROUTE,
  displayName: 'GitLab Duo Agent',
  credentialKey: GITLAB_DUO_AGENT_CREDENTIAL_KEY,
  profile: GITLAB_DUO_AGENT_PROFILE,
  models: GITLAB_DUO_AGENT_MODELS,
  carries: ['text'],
  project: (row, options) => projectGitLabDuoAgentRequest(row, options),
}

/** What an adapter needs from its host plugin. */
export interface OmpAdapterOptions<Model, Options extends TransportOptions, Row = never> {
  /**
   * Resolve the route's bearer token for one request.
   *
   * @remarks
   * Asynchronous because it reads (and may refresh) the route's credential
   * through the credentials seam. The request signal is forwarded
   * so an aborted turn can abandon a refresh instead of writing it late. Tests
   * inject a fake.
   */
  access: (signal?: AbortSignal) => Promise<string>
  /** The omp transport, normally the artifact's stream export. Tests script it. */
  transport: OmpTransportOf<Model, Options>
  /**
   * Read the configured allow-list of catalog ids.
   *
   * @remarks
   * A getter because the profile is a volatile setting: a save updates the
   * running config reference without re-running the plugin, so a captured
   * array would go stale. An absent or empty list advertises the full catalog,
   * so the schema default (`providers.<route>.models: []`) is today's behavior;
   * a non-empty list narrows the advertised models and the accepted ids.
   */
  models?: () => readonly string[] | undefined
  /**
   * Extra transport options resolved per request, after the credential.
   *
   * @remarks
   * The Factory Droid route stores its account scope (`orgId`/`region`/
   * `inferenceRegion`) with the grant, and the transport needs it as
   * `options.oauthIdentity` to pick the EU host. The base class merges whatever
   * this returns into the transport options, so a route that has no such data
   * (devin, google, gitlab) simply omits it — the ignored-field contract
   * the design chose over a route-specific adapter subclass.
   */
  identity?: () => Promise<Readonly<Record<string, unknown>> | undefined>
  /**
   * The route's live catalog, for a route whose roster is credential-scoped.
   *
   * @remarks
   * Devin's model table is per account: the committed table only carries the
   * seed, and the real roster comes from an RPC the adapter cannot make before
   * a grant exists. A route that supplies this is served from the returned rows
   * on every call (the source applies its own cache); every other route keeps
   * its static table.
   */
  rows?: () => Promise<readonly Row[]>
  /**
   * The host's attachment store, or undefined when the host has none.
   *
   * An image block carries a durable reference, not pixels, so a route that
   * advertises `image` has to read the bytes before it projects. A route that
   * does not advertise `image` never asks, and a host without the service keeps
   * working for every text-only turn.
   */
  attachments?: () => AttachmentsLike | undefined
}

/** Durable image reference facts the attachment store reads. */
export interface ImageAttachmentLike {
  readonly attachmentId: string
  readonly mediaType: string
  readonly width?: number
  readonly height?: number
  readonly bytes?: number
}

/** Resize and byte limits one request image is encoded against. */
export interface ImageRequestTargetLike {
  readonly width: number
  readonly height: number
  readonly maxImageBytes: number
  readonly imageTargetBytes: number
}

/** One request-encoded image version returned by the attachment store. */
export interface RequestImageLike {
  readonly data: Uint8Array
  readonly mediaType: string
  readonly bytes: number
  readonly width: number
  readonly height: number
}

/** The slice of the host attachment store an image-bearing request needs. */
export interface AttachmentsLike {
  readImage(
    ref: ImageAttachmentLike,
    signal?: AbortSignal,
  ): Promise<{ readonly data: Uint8Array }>
  /** Resize/re-encode one image to the route's requested bounds; the host store's optional fast path. */
  readImageRequest?(
    ref: ImageAttachmentLike,
    target: ImageRequestTargetLike,
    signal?: AbortSignal,
  ): Promise<RequestImageLike>
}

/** The adapter configuration for one concrete route. */
interface OmpRouteAdapterConfig<Row extends TransportRow, Model, Options extends TransportOptions>
  extends OmpAdapterOptions<Model, Options, Row> {
  readonly route: TransportRoute<Row, Model, Options>
}

/**
 * The DSH llm adapter for one omp-backed route.
 *
 * @remarks
 * The per-turn order is fixed: refuse an already-aborted turn, resolve the row,
 * project the request (refusals must not pay a credential read), read the
 * credential, validate it, then stream. A route's resolver may refresh the
 * grant under that read; Devin's resolver only reads.
 */
abstract class OmpTransportAdapter<
  Row extends TransportRow,
  Model,
  Options extends TransportOptions,
> extends LlmAdapter {
  private readonly rows: ReadonlyMap<string, Row>

  protected constructor(private readonly config: OmpRouteAdapterConfig<Row, Model, Options>) {
    super()
    this.rows = new Map(config.route.models.map(row => [row.id, row]))
  }

  /** The configured ids, or undefined when the route advertises the full catalog. */
  private allowed(): ReadonlySet<string> | undefined {
    const models = this.config.models?.()
    return models === undefined || models.length === 0 ? undefined : new Set(models)
  }

  /**
   * The rows this route serves now: its static table, or the live one.
   *
   * @remarks
   * A static route answers its committed table. A credential-scoped route
   * (`rows`) answers what its source holds — the source caches, so this is
   * cheap enough to call per request.
   */
  private async catalog(): Promise<readonly Row[]> {
    return this.config.rows === undefined ? this.config.route.models : await this.config.rows()
  }

  /** Resolve one catalog row, refusing ids the configured allow-list excludes. */
  private async rowFor(model: string): Promise<Row> {
    const row = this.config.rows === undefined
      ? this.rows.get(model)
      : (await this.catalog()).find(candidate => candidate.id === model)
    const allowed = this.allowed()
    if (row === undefined || (allowed !== undefined && !allowed.has(row.id))) {
      throw new LlmError(`llm-omp-transports: the ${this.config.route.id} route has no model "${model}"`, UNKNOWN_MODEL)
    }
    return row
  }

  /**
   * Describe this adapter's own route, echoing the id it was asked about.
   *
   * @remarks
   * The id is echoed back (`id: provider`) so a caller sees the route it named,
   * but only for a route this adapter owns: a foreign id raises
   * {@link UNKNOWN_PROVIDER} instead of answering another provider's id with
   * this route's display name. That guard applies to every route and is pinned
   * in both directions.
   */
  override providerInfo(provider: string): LlmProviderInfo {
    this.assertRoute(provider)
    return { id: provider, name: this.config.route.displayName }
  }

  /**
   * Hand the route's retry policy to DSH's retry loop.
   *
   * @remarks
   * The seam captures this when the route is registered, so the value is
   * resolved once from the route table rather than rebuilt per failure. A route
   * without one answers `undefined`, which is the seam's own default policy.
   */
  override providerRetryPolicy(provider: string): ResolvedRetryPolicy | undefined {
    this.assertRoute(provider)
    return this.config.route.retry
  }

  override async listModels(provider: string): Promise<readonly LlmModelInfo[]> {
    this.assertRoute(provider)
    const allowed = this.allowed()
    return (await this.catalog())
      .filter(row => allowed === undefined || allowed.has(row.id))
      .map(row => ({
        provider,
        id: row.id,
        name: row.name,
        inputModalities: [...modalitiesFor(row, this.config.route.carries)],
      }))
  }

  override async resolveModel(provider: string, model: string): Promise<LlmResolvedModelInfo> {
    this.assertRoute(provider)
    return this.modelInfo(provider, await this.rowFor(model))
  }

  override stream(options: GenerateOptions<string>): AsyncIterable<StreamChunk> {
    return this.call(options)
  }

  /** Refuse routes this adapter does not own instead of describing another provider's models. */
  private assertRoute(provider: string): void {
    if (provider !== this.config.route.id) {
      throw LlmError.fromFailure({
        message: `llm-omp-transports: the ${this.config.route.id} adapter does not serve provider "${provider}"`,
        code: UNKNOWN_PROVIDER,
      })
    }
  }

  private async *call(options: GenerateOptions<string>): AsyncGenerator<StreamChunk> {
    // Read the live signal each time: it can abort while the credential is read.
    const aborted = (): boolean => options.signal?.aborted === true
    // An already-cancelled turn must not pay a credential read or open a stream.
    if (aborted()) {
      yield abortedFinish()
      return
    }
    const row = await this.rowFor(options.model)
    // An image block carries a durable reference, so the bytes are read here,
    // once, and handed to the projection keyed by attachment id. The read costs
    // a file open per referenced image, and a route that advertises text only
    // never reaches it: `imageRefsOf` answers no refs for such a row.
    const images = await this.resolveImages(row, options)
    // Validate and project before touching the credential: a refused request
    // must not pay a credential read. Only a request that can be served
    // resolves `access` and carries its token into the transport options.
    const request = this.config.route.project(row, options, images)
    let credential: string
    try {
      credential = await this.config.access(options.signal)
    } catch (error) {
      // The resolver rejects when the caller aborts (a refresh is abandoned,
      // not failed), so that rejection is the turn's cancellation. A genuine
      // credential failure has no aborted signal and still propagates.
      if (!aborted()) throw error
      yield abortedFinish()
      return
    }
    const accessKey = assertUsableApiKey(credential, 'llm-omp-transports', this.config.route.credentialKey)
    if (aborted()) {
      yield abortedFinish()
      return
    }
    // Route-specific extras (Factory Droid's account scope) merge beside the
    // credential: they are read from the same record the token came from, so the
    // transport never sees a half-known identity.
    const extras = await this.config.identity?.()
    const transportOptions = {
      ...request.options,
      apiKey: accessKey,
      ...(extras === undefined ? {} : extras),
    } as Options
    yield* projectEvents(this.config.transport(request.model, request.context, transportOptions), this.config.route.profile, options.signal)
  }

  /**
   * Read the bytes of every image the request references.
   *
   * @remarks
   * Only a row that advertises `image` reaches the store: a text-only row answers
   * an empty map, and the projection then refuses the block by name, which is the
   * behaviour such a route had before images were resolvable at all. A row that
   * does advertise `image` but whose host has no attachment service raises the
   * seam's own unsupported-content failure instead of dropping the image.
   * @returns attachment id → base64 bytes and media type; empty when nothing to do.
   */
  private async resolveImages(
    row: Row,
    options: GenerateOptions<string>,
  ): Promise<ProjectedImages | undefined> {
    if (!modalitiesFor(row, this.config.route.carries).includes('image')) return undefined
    const refs = imageRefsOf(options.messages)
    if (refs.size === 0) return undefined
    const store = this.config.attachments?.()
    if (store === undefined) {
      throw LlmError.fromFailure({
        message: `llm-omp-transports: the ${this.config.route.id} route accepts images but the host exposes no attachment store`,
        code: CONTENT_UNSUPPORTED,
      })
    }
    const resolved = new Map<string, { data: string; mimeType: string }>()
    const sizes = new Map<string, number>()
    for (const [id, ref] of refs) {
      const read = await readRequestImage(store, ref, options.signal)
      resolved.set(id, { data: Buffer.from(read.data).toString('base64'), mimeType: read.mediaType })
      sizes.set(id, read.data.byteLength)
    }
    const offloadImages = requiredImageOffload(
      options.messages,
      {
        representation: 'base64',
        maxBytes: MAX_REQUEST_IMAGE_BYTES,
        maxImages: MAX_REQUEST_IMAGES,
        countQuantum: IMAGE_OFFLOAD_COUNT_QUANTUM,
      },
      block => sizes.get(String(block.attachment.attachmentId)) ?? 0,
    )
    if (offloadImages > 0) {
      throw LlmError.fromFailure({
        message: `llm-omp-transports: the ${this.config.route.id} request images exceed the route image budget; ${offloadImages} more oldest occurrence(s) must be offloaded.`,
        code: IMAGE_OFFLOAD_REQUIRED_CODE,
        offloadImages,
      })
    }
    return resolved
  }

  /** Exact-model image pricing: every retained image is charged its visual tokens plus handle text. */
  override imageRequestPricing(provider: string, model: string): LlmImageRequestPricing | undefined {
    if (provider !== this.config.route.id) return undefined
    if (!this.config.route.carries.includes('image')) return undefined
    const row = this.rows.get(model)
    if (row === undefined) return undefined
    if (!modalitiesFor(row, this.config.route.carries).includes('image')) {
      return { priceImages: images => images.map(({ attachment }) => ({ visualTokens: 0, text: textOnlyImageText(attachment) })) }
    }
    return {
      priceImages: (images: readonly ImageBlock[]): readonly LlmImageRequestPrice[] => images.map(({ attachment, offloaded }) => {
        if (offloaded === true) return { visualTokens: 0, text: offloadedImageText(attachment) }
        const target = imageRequestTargetFor(attachment)
        return { visualTokens: ESTIMATED_IMAGE_TOKENS, text: requestImageHandleText(attachment, target) }
      }),
    }
  }

  /** Maximum dimensions and byte target this route encodes an image against. */
  override imageRequestTarget(
    provider: string,
    model: string,
    image: ImageBlock['attachment'],
  ): { readonly width: number; readonly height: number; readonly maxImageBytes: number; readonly imageTargetBytes: number } {
    if (provider !== this.config.route.id || !this.config.route.carries.includes('image')) {
      return super.imageRequestTarget(provider, model, image)
    }
    return imageRequestTargetFor(image)
  }

  /** Build the seam's exact-model metadata from one catalog row. */
  private modelInfo(provider: string, row: Row): LlmResolvedModelInfo {
    const efforts = this.config.route.efforts?.(row) ?? []
    return {
      provider,
      id: row.id,
      name: row.name,
      inputModalities: [...modalitiesFor(row, this.config.route.carries)],
      // A row the pin gives no window for advertises none: the seam reads an
      // absent `context` as "capacity not stated", which is the truth here.
      ...(row.contextWindow === undefined ? {} : { context: { contextWindow: row.contextWindow } }),
      // No `defaultMaxTokens`. The seam materializes that number into
      // `maxTokens` on every request that omits one; Devin's projection forwards an
      // explicit `maxTokens` but the transport already defaults to the row's
      // `maxTokens`. Advertising a default would only promise a cap nothing
      // enforces. Both catalogs apply their cap from the model object.
      // Every effort list is advertised exactly as the catalog declares it. On
      // a row with no `effortRouting` entry each advertised effort resolves to
      // the same wire id — the row's own — so those selections are wire-level
      // no-ops, exactly as in omp.
      ...(efforts.length > 0
        ? {
            reasoning: {
              efforts: efforts.map(effort => ({
                id: ReasoningEffortId(effort),
                name: EFFORT_NAMES[effort] ?? effort,
              })),
            },
          }
        : {}),
    }
  }
}

/** The DSH llm adapter configuration for the Cursor route. */
export type OmpCursorAdapterConfig = OmpAdapterOptions<OmpCursorModel, OmpCursorOptions, CursorModelRow>

/** The Cursor adapter: the bundled `streamCursor` over the generated Cursor catalog. */
export class OmpCursorAdapter extends OmpTransportAdapter<CursorModelRow, OmpCursorModel, OmpCursorOptions> {
  constructor(options: OmpCursorAdapterConfig) {
    super({ route: CURSOR_TRANSPORT_ROUTE, ...options })
  }
}

/** The DSH llm adapter configuration for the Devin route. */
export type OmpDevinAdapterConfig = OmpAdapterOptions<OmpDevinModel, OmpDevinOptions, DevinModelRow>

/** The Devin adapter: the bundled `streamDevin` over the generated Devin catalog. */
export class OmpDevinAdapter extends OmpTransportAdapter<DevinModelRow, OmpDevinModel, OmpDevinOptions> {
  constructor(options: OmpDevinAdapterConfig) {
    super({ route: DEVIN_TRANSPORT_ROUTE, ...options })
  }
}

/** The Antigravity ACP adapter: the bundled `streamAntigravityCli` over the `agy` catalog. */
export class OmpAntigravityCliAdapter extends OmpTransportAdapter<
  GoogleModelRow,
  OmpAntigravityCliModel,
  OmpAntigravityCliOptions
> {
  constructor(options: OmpAdapterOptions<OmpAntigravityCliModel, OmpAntigravityCliOptions>) {
    super({ route: ANTIGRAVITY_CLI_TRANSPORT_ROUTE, ...options })
  }
}

/** The DSH llm adapter configuration for the Factory Droid route. */
export type OmpFactoryDroidAdapterConfig = OmpAdapterOptions<OmpFactoryDroidModel, OmpFactoryDroidOptions, FactoryDroidModelRow>

/** The Factory Droid adapter: the bundled `streamFactoryDroid` over the registry seed catalog. */
export class OmpFactoryDroidAdapter extends OmpTransportAdapter<
  FactoryDroidModelRow,
  OmpFactoryDroidModel,
  OmpFactoryDroidOptions
> {
  constructor(options: OmpFactoryDroidAdapterConfig) {
    super({ route: FACTORY_DROID_TRANSPORT_ROUTE, ...options })
  }
}

/** The DSH llm adapter configuration for the GitLab Duo agent route. */
export type OmpGitLabDuoAgentAdapterConfig = OmpAdapterOptions<
  OmpGitLabDuoAgentModel,
  OmpGitLabDuoWorkflowOptions
>

/** The GitLab Duo agent adapter: the bundled workflow transport over its one-row catalog. */
export class OmpGitLabDuoAgentAdapter extends OmpTransportAdapter<
  GitLabDuoAgentModelRow,
  OmpGitLabDuoAgentModel,
  OmpGitLabDuoWorkflowOptions
> {
  constructor(options: OmpGitLabDuoAgentAdapterConfig) {
    super({ route: GITLAB_DUO_AGENT_TRANSPORT_ROUTE, ...options })
  }
}

/** The DSH llm adapter configuration for the GitLab Duo proxy route. */
export type OmpGitLabDuoAdapterConfig = OmpAdapterOptions<OmpGitLabDuoModel, OmpGitLabDuoOptions>

/** The GitLab Duo adapter: the bundled proxy transport over its 16-row catalog. */
export class OmpGitLabDuoAdapter extends OmpTransportAdapter<
  GitLabDuoModelRow,
  OmpGitLabDuoModel,
  OmpGitLabDuoOptions
> {
  constructor(options: OmpGitLabDuoAdapterConfig) {
    super({ route: GITLAB_DUO_TRANSPORT_ROUTE, ...options })
  }
}
