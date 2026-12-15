/**
 * Drift gate for the Antigravity ACP artifacts and generated catalog.
 */
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { ANTIGRAVITY_CLI_CATALOG_SOURCE, ANTIGRAVITY_CLI_MODELS } from '../src/catalog/antigravity-cli.js'
import { antigravityCliCatalogModels } from '../src/index.js'
import { openPinnedCatalog, pinnedRows } from './pinned-catalog'

const testsDir = dirname(fileURLToPath(import.meta.url))
const packageRoot = dirname(testsDir)

interface OmpManifest {
  ompVersion: string
  piCatalogVersion: string
  entries: Record<string, { entry: string; bytes: number }>
  sourceHashes: Record<string, string>
}

const manifest: OmpManifest = JSON.parse(readFileSync(join(packageRoot, 'scripts/omp-manifest.json'), 'utf8'))

/** Locate the installed copy of a package by walking up to its own `package.json`. */
function installedPackageRoot(name: string): string {
  const resolved = import.meta.resolve(name)
  let dir = dirname(fileURLToPath(resolved))
  while (dir !== dirname(dir)) {
    const candidate = join(dir, 'package.json')
    if (existsSync(candidate)) {
      const parsed = JSON.parse(readFileSync(candidate, 'utf8')) as { name?: string }
      if (parsed.name === name) return dir
    }
    dir = dirname(dir)
  }
  throw new Error(`cannot locate the installed package ${name}`)
}

/** Map a manifest source key (`@oh-my-pi/<package>/<path>`) onto the installed file. */
function installedSourcePath(key: string): string {
  const match = /^(@oh-my-pi\/[^/]+)\/(.+)$/.exec(key)
  if (!match) throw new Error(`unexpected manifest source key ${key}`)
  return join(installedPackageRoot(match[1]), match[2])
}

function sha256(path: string): string {
  return `sha256:${createHash('sha256').update(readFileSync(path)).digest('hex')}`
}

describe('antigravity-cli catalog drift', () => {
  it('matches the installed pi-catalog pin and regenerates byte-identical', () => {
    expect(manifest.piCatalogVersion).toBe(ANTIGRAVITY_CLI_CATALOG_SOURCE.version)
    expect(ANTIGRAVITY_CLI_CATALOG_SOURCE.package).toBe('@oh-my-pi/pi-catalog')
    expect(ANTIGRAVITY_CLI_CATALOG_SOURCE.key).toBe('antigravity-cli')
    const modelsPath = installedSourcePath('@oh-my-pi/pi-catalog/src/models.json')
    expect(ANTIGRAVITY_CLI_CATALOG_SOURCE.sourceHash).toBe(manifest.sourceHashes['@oh-my-pi/pi-catalog/src/models.json'])
    expect(ANTIGRAVITY_CLI_CATALOG_SOURCE.sourceHash).toBe(sha256(modelsPath))
    expect(ANTIGRAVITY_CLI_MODELS).toHaveLength(ANTIGRAVITY_CLI_CATALOG_SOURCE.rowCount)
    expect(antigravityCliCatalogModels()).toHaveLength(ANTIGRAVITY_CLI_MODELS.length)

    const rows = pinnedRows(openPinnedCatalog(modelsPath), 'antigravity-cli')
    expect(rows).toBeDefined()
    expect(ANTIGRAVITY_CLI_CATALOG_SOURCE.rowCount).toBe(Object.keys(rows).length)
    expect(Object.keys(rows).sort()).toEqual([...ANTIGRAVITY_CLI_MODELS].map(row => row.id).sort())

    const result = spawnSync('node', ['scripts/generate-catalog.mjs'], {
      cwd: packageRoot,
      encoding: 'utf8',
    })
    expect(result.status, result.stderr || result.stdout).toBe(0)
    const regenerated = readFileSync(join(packageRoot, 'src/catalog/antigravity-cli.ts'), 'utf8')
    const committed = readFileSync(join(packageRoot, 'src/catalog/antigravity-cli.ts'), 'utf8')
    expect(regenerated).toBe(committed)
  })

  it('records antigravity-cli and antigravity-login artifacts in the manifest', () => {
    expect(manifest.entries['antigravity-cli']).toBeDefined()
    expect(manifest.entries['antigravity-login']).toBeDefined()
    expect(manifest.entries.google).toBeUndefined()
    expect(existsSync(join(packageRoot, 'lib/omp/antigravity-cli.mjs'))).toBe(true)
    expect(existsSync(join(packageRoot, 'lib/omp/google.mjs'))).toBe(false)
  })
})
