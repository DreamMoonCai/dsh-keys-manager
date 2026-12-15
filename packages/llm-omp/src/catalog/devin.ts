/**
 * Generated Devin model table — do not edit by hand.
 *
 * Source: `@oh-my-pi/pi-catalog@19.6.0` `src/models.json` key `devin`
 * (1 rows, sha256:b79e03b4520a58fcffa4946c977bf22b12f2b2b181ee108dd9c8f3a8a72090cb). Regenerate with `pnpm -C packages/llm-omp run generate:catalog`.
 *
 * The drift gate in `tests/build-devin.test.ts` pins the same package version
 * and source hash, so an omp bump fails there before this table can describe
 * the wrong models.
 *
 * Each row carries the resolved `compat` trio and the `reasoning` flag the
 * transport dereferences, and no field the wire never reads.
 *
 * @module dsh-llm-omp-transports/catalog/devin
 */
import type { DevinModelRow } from '../omp.js'

/** Provenance of {@link DEVIN_MODELS}. */
export const DEVIN_CATALOG_SOURCE = {
  package: '@oh-my-pi/pi-catalog',
  version: '19.6.0',
  file: 'src/models.json',
  key: 'devin',
  sourceHash: 'sha256:b79e03b4520a58fcffa4946c977bf22b12f2b2b181ee108dd9c8f3a8a72090cb',
  rowCount: 1,
} as const

/** Every Devin model the pinned catalog serves, sorted by id. */
export const DEVIN_MODELS: readonly DevinModelRow[] = [
  {
    "id": "swe-1-6",
    "name": "SWE-1.6",
    "baseUrl": "https://server.codeium.com",
    "contextWindow": 200000,
    "maxTokens": 128000,
    "input": [
      "text"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "reasoning": true,
    "compat": {
      "trustExplicitThinkingOnly": true,
      "modelRouter": false,
      "supportsParallelToolCalls": true
    }
  },
]
