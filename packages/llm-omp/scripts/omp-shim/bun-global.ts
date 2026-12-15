/**
 * Node implementation of the `Bun` global object that the omp transports
 * graph reads directly (esbuild `inject` rewrites every free `Bun` identifier
 * to this module's export).
 *
 * Only the members the transport graph actually reaches are implemented, and
 * each one is faithful where its value is observable:
 *
 * - `env` / `write` / `SHA256` / `CryptoHasher` keep their real semantics and
 *   their container types — blob ids and content keys are SHA-256 digests the
 *   server round-trips, so a stand-in that produced different bytes (or handed
 *   back a `Uint8Array` where Bun returns an `ArrayBuffer`) would break
 *   blob-addressed turns and `instanceof ArrayBuffer` checks.
 * - `hash` is the one deliberate substitution: Bun hashes with wyhash, and this
 *   build chains FNV-1a. The transport uses that value only as an in-process
 *   turn digest (replay-vs-rebuild decisions), so a different-but-deterministic
 *   value degrades to "rebuild from content" across restarts instead of
 *   replaying a stale checkpoint. Upgrade path: vendor Bun's wyhash if a
 *   durable cross-process digest ever becomes load-bearing.
 *   The *value* is substituted; the *contract* is not: it returns a `number`
 *   like Bun (the u64 bit pattern as a double), so a digest serializes with
 *   `JSON.stringify` and compares numerically at every call site.
 *
 * @module dsh-llm-omp-transports/omp-shim/bun-global
 */
import { execFileSync } from 'node:child_process'
import { createHash, type BinaryLike, type BinaryToTextEncoding, type Hash } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { gunzipSync as nodeGunzipSync } from 'node:zlib'

/** Values Bun's hashing members accept as input. */
type HashInput = string | ArrayBuffer | ArrayBufferView

function toBytes(value: HashInput): Uint8Array {
  if (typeof value === 'string') return new TextEncoder().encode(value)
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength)
  return new Uint8Array(value)
}

function binaryLike(value: HashInput): BinaryLike {
  return typeof value === 'string' ? value : toBytes(value)
}

const FNV_OFFSET_BASIS = 0xcbf29ce484222325n
const FNV_PRIME = 0x100000001b3n
const MASK_64 = 0xffffffffffffffffn

/**
 * Coerce a Bun-style seed to the chain's `bigint` input.
 * `Math.trunc` keeps a fractional seed working, where `BigInt(seed)` alone throws.
 */
function toSeed(seed: number | bigint): bigint {
  return BigInt(Math.trunc(Number(seed)))
}

/** Deterministic 64-bit FNV-1a chain; `seed` continues a previous hash. */
function fnv1a64(value: HashInput, seed: number | bigint = 0): bigint {
  let hash = (FNV_OFFSET_BASIS ^ toSeed(seed)) & MASK_64
  for (const byte of toBytes(value)) {
    hash = ((hash ^ BigInt(byte)) * FNV_PRIME) & MASK_64
  }
  return hash
}

/** The digest's own bytes as the `ArrayBuffer` Bun's hashing members return. */
function exactBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
}

/** SHA-256 helper mirroring `Bun.SHA256` (static `hash`, and an incremental form). */
export class SHA256 {
  readonly #hash = createHash('sha256')

  /**
   * Digest `data`; a `Uint8Array` target receives the raw bytes, a string target
   * is a `node:crypto` output encoding, and no target yields the digest's bytes
   * as an `ArrayBuffer` like Bun.
   */
  static hash(data: HashInput, target?: Uint8Array | string): string | Uint8Array | ArrayBuffer {
    const digest = createHash('sha256').update(binaryLike(data)).digest()
    if (target instanceof Uint8Array) {
      target.set(digest.subarray(0, target.length))
      return target
    }
    if (typeof target === 'string') return digest.toString(target as BinaryToTextEncoding)
    return exactBuffer(digest)
  }

  update(data: HashInput): this {
    this.#hash.update(binaryLike(data))
    return this
  }

  digest(encoding?: string): string | ArrayBuffer {
    if (encoding === undefined) return exactBuffer(this.#hash.digest())
    return this.#hash.digest(encoding as BinaryToTextEncoding)
  }
}

/** `Bun.CryptoHasher` stand-in backed by `node:crypto`. */
export class CryptoHasher {
  readonly #hash: Hash

  constructor(algorithm = 'sha256') {
    this.#hash = createHash(algorithm)
  }

  update(data: HashInput): this {
    this.#hash.update(binaryLike(data))
    return this
  }

  digest(encoding?: string): string | ArrayBuffer {
    if (encoding === undefined) return exactBuffer(this.#hash.digest())
    return this.#hash.digest(encoding as BinaryToTextEncoding)
  }
}

/** The variables the transports read before opening their own sockets. */
const PROXY_VARIABLES = new Set([
  'HTTPS_PROXY',
  'https_proxy',
  'HTTP_PROXY',
  'http_proxy',
  'ALL_PROXY',
  'all_proxy',
])

/** How long one registry read answers every proxy lookup. */
const SYSTEM_PROXY_TTL_MS = 30_000

let systemProxyReadAt = 0
let systemProxyUrl: string | undefined

/**
 * The Windows system proxy, read from the Internet Settings key.
 *
 * A host that runs this transport as a plugin does not necessarily export
 * `HTTPS_PROXY` into its own process, and a direct connection to the provider
 * endpoint is refused in some regions. Reading the same setting the desktop
 * proxy uses keeps the transport reachable without the operator exporting
 * anything. The setting is cached because each lookup runs on the request path.
 * @returns the proxy URL, or `undefined` when none is configured.
 */
function readSystemProxy(): string | undefined {
  if (process.platform !== 'win32') return undefined
  const now = Date.now()
  if (systemProxyReadAt !== 0 && now - systemProxyReadAt < SYSTEM_PROXY_TTL_MS) return systemProxyUrl
  let resolved: string | undefined
  try {
    const output = execFileSync(
      'reg',
      ['query', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings'],
      { encoding: 'utf8', windowsHide: true, timeout: 5_000 },
    )
    const server = /ProxyServer\s+REG_SZ\s+(.+)/i.exec(output)?.[1]?.trim()
    const enabled = /ProxyEnable\s+REG_DWORD\s+0x0*1\b/i.test(output)
    if (enabled && server !== undefined) {
      const parts = server.split(';').map(part => part.trim()).filter(Boolean)
      const http = parts.find(part => part.startsWith('http='))?.slice(5) ?? parts[0]
      if (http !== undefined && http !== '') resolved = http.includes('://') ? http : `http://${http}`
    }
  } catch {
    // A missing `reg`, a denied key or a malformed value all mean "no proxy".
  }
  systemProxyReadAt = now
  systemProxyUrl = resolved
  return resolved
}

/**
 * `process.env` with a system-proxy fallback on the proxy variables.
 *
 * The transport reads `Bun.env.HTTPS_PROXY || Bun.env.https_proxy` and then
 * `ALL_PROXY`; answering those names from the registry when the environment
 * leaves them unset is what makes the fallback apply without touching the
 * bundled graph. Every other name, and every write, passes through unchanged.
 */
const env = new Proxy(process.env, {
  get(target, property) {
    const value = Reflect.get(target, property, target)
    if (value !== undefined || typeof property !== 'string' || !PROXY_VARIABLES.has(property)) return value
    return readSystemProxy()
  },
  set(target, property, value) {
    return Reflect.set(target, property, value, target)
  },
  has(target, property) {
    if (Reflect.has(target, property)) return true
    return typeof property === 'string' && PROXY_VARIABLES.has(property) && readSystemProxy() !== undefined
  },
  deleteProperty(target, property) {
    return Reflect.deleteProperty(target, property)
  },
  ownKeys(target) {
    return Reflect.ownKeys(target)
  },
  getOwnPropertyDescriptor(target, property) {
    return Reflect.getOwnPropertyDescriptor(target, property)
  },
}) as NodeJS.ProcessEnv

/** The `Bun` global surface the transport graph reads. */
export const Bun = {
  env,
  /**
   * See the module note: deterministic FNV-1a instead of wyhash, with Bun's
   * `number` return contract (the u64 bit pattern, not a `bigint`).
   */
  hash: (value: HashInput, seed: number | bigint = 0): number => Number(fnv1a64(value, seed) & MASK_64),
  SHA256,
  CryptoHasher,
  /** Write a file and report the byte count, like `Bun.write`. */
  write: async (destination: string, data: HashInput): Promise<number> => {
    const bytes = toBytes(data)
    await writeFile(destination, bytes)
    return bytes.byteLength
  },
  /**
   * `Bun.gunzipSync`, backed by `node:zlib`. 19.4.10 moved the Devin Connect
   * frame and unary-response gzip decoding from `import { gunzipSync } from
   * 'node:zlib'` to the Bun global, which Node does not define. The result is a
   * plain `Uint8Array` like Bun's, not a `Buffer`.
   */
  gunzipSync: (data: Uint8Array | ArrayBuffer): Uint8Array => {
    const out = nodeGunzipSync(data instanceof ArrayBuffer ? new Uint8Array(data) : data)
    return new Uint8Array(out.buffer, out.byteOffset, out.byteLength)
  },
}

export default Bun
