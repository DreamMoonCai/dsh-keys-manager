/**
 * `bun:sqlite` surface the Antigravity ACP transport reaches: agy's own
 * conversation store, read for checkpoints and copied on a rewind.
 *
 * Backed by Node's `node:sqlite`, which is the same SQLite engine, so the reads
 * see the bytes agy wrote. The wrapper keeps Bun's call shapes —
 * `db.query(sql).all()/.get()`, `db.transaction(fn)`, `db.close()` — because the
 * transport uses those, not Node's `prepare` form.
 *
 * @module dsh-llm-omp-transports/omp-shim/bun-sqlite
 */
import { DatabaseSync, type SQLInputValue } from 'node:sqlite'
import { existsSync, openSync, readSync, closeSync } from 'node:fs'

/** Options Bun accepts when opening a store. */
export interface DatabaseOptions {
  readonly?: boolean
  create?: boolean
  readwrite?: boolean
}

/** One prepared statement, in the shape the transport calls. */
interface Query {
  all(): unknown[]
  get(): unknown
}

/** `bun:sqlite`'s `Database`, backed by `node:sqlite`. */
export class Database {
  readonly #db: DatabaseSync

  constructor(path: string, options: DatabaseOptions = {}) {
    if (options.create === false && !existsSync(path)) {
      const error = new Error('unable to open database file: ' + path) as NodeJS.ErrnoException
      error.code = 'SQLITE_CANTOPEN'
      throw error
    }
    this.#db = new DatabaseSync(path, {
      readOnly: options.readonly === true,
    })
  }

  query(sql: string): Query {
    const statement = this.#db.prepare(sql)
    return {
      all: () => statement.all() as unknown[],
      // Bun answers `null` for an empty result; Node's `get()` answers `undefined`.
      get: () => statement.get() ?? null,
    }
  }

  exec(sql: string): void {
    this.#db.exec(sql)
  }

  /** Bun's db.run(sql, params) for positional statements such as VACUUM INTO ?. */
  run(sql: string, params: SQLInputValue[] = []): void {
    this.#db.prepare(sql).run(...params)
  }

  /** Run `fn` inside one transaction, as Bun's `db.transaction(fn)()` does. */
  transaction<T>(fn: () => T): () => T {
    return () => {
      this.#db.exec('BEGIN')
      try {
        const result = fn()
        this.#db.exec('COMMIT')
        return result
      } catch (error) {
        this.#db.exec('ROLLBACK')
        throw error
      }
    }
  }

  close(): void {
    this.#db.close()
  }
}

/** Options for openSqliteReader. */
export interface SqliteReaderOptions {
  queryOnly?: boolean
}

/**
 * Open an existing database for reading, matching @oh-my-pi/pi-utils 19.5.
 * A WAL-mode file whose sidecars are missing opens read-write without creating
 * it, so SQLite can recreate the sidecars. queryOnly defaults to true.
 */
export function openSqliteReader(filePath: string, { queryOnly = true }: SqliteReaderOptions = {}): Database {
  const openReadWrite = () => configureSqliteReader(new Database(filePath, { readwrite: true, create: false }), queryOnly)
  if (walSidecarsMissing(filePath)) return openReadWrite()
  try {
    return configureSqliteReader(new Database(filePath, { readonly: true }), queryOnly)
  } catch (error) {
    if (!isSqliteCantOpenError(error)) throw error
  }
  return openReadWrite()
}

function walSidecarsMissing(filePath: string): boolean {
  // An absent store must reach the create:false guard (SQLITE_CANTOPEN), not leak openSync's ENOENT.
  if (!existsSync(filePath)) return false
  const formatVersions = new Uint8Array(2)
  const fd = openSync(filePath, 'r')
  try {
    readSync(fd, formatVersions, 0, 2, 18)
  } finally {
    closeSync(fd)
  }
  if (formatVersions[0] !== 2 && formatVersions[1] !== 2) return false
  return !existsSync(filePath + '-wal') || !existsSync(filePath + '-shm')
}

function configureSqliteReader(db: Database, queryOnly: boolean): Database {
  try {
    if (queryOnly) db.exec('PRAGMA query_only = ON')
    db.exec('PRAGMA busy_timeout = 3000')
    db.query('SELECT name FROM sqlite_master LIMIT 1').get()
    return db
  } catch (error) {
    db.close()
    throw error
  }
}

function isSqliteCantOpenError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const code = (error as { code?: unknown }).code
  const message = String((error as { message?: unknown }).message ?? '')
  return code === 'SQLITE_CANTOPEN' || /unable to open database file/i.test(message)
}

