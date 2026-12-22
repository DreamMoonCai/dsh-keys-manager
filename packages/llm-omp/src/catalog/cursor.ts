/**
 * Generated Cursor model table — do not edit by hand.
 *
 * Source: `@oh-my-pi/pi-catalog@19.7.0` `src/models.json` key `cursor`
 * (203 rows, sha256:b816f190b4281bc556d5240a241bb7f7cee419f2bf000d4e5a30468876878dfb). Regenerate with `pnpm -C packages/llm-omp run generate:catalog`.
 *
 * Rows that advertise efforts without routing them are carried unchanged, and
 * on each of them every advertised effort resolves to the same wire id (the
 * row's own, `requestModelId ?? id`): selecting one is a wire-level no-op,
 * exactly as in omp. No row's effort list is filtered.
 *
 * @module dsh-llm-omp-transports/catalog/cursor
 */
import type { CursorModelRow } from '../omp.js'

/** Provenance of {@link CURSOR_MODELS}. */
export const CURSOR_CATALOG_SOURCE = {
  package: '@oh-my-pi/pi-catalog',
  version: '19.7.0',
  file: 'src/models.json',
  key: 'cursor',
  sourceHash: 'sha256:b816f190b4281bc556d5240a241bb7f7cee419f2bf000d4e5a30468876878dfb',
  rowCount: 203,
} as const

/** Every Cursor model the pinned catalog serves, sorted by id. */
export const CURSOR_MODELS: readonly CursorModelRow[] = [
  {
    "id": "claude-4-sonnet",
    "name": "Claude Sonnet 4",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "cacheWrite": 3.75
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-4-sonnet-thinking": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-4-sonnet-thinking",
        "low": "claude-4-sonnet-thinking",
        "medium": "claude-4-sonnet-thinking",
        "minimal": "claude-4-sonnet-thinking",
        "off": "claude-4-sonnet"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-4.5-opus-high",
    "name": "Claude Opus 4.5",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-4.5-opus-high-thinking": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-4.5-opus-high-thinking",
        "low": "claude-4.5-opus-high-thinking",
        "medium": "claude-4.5-opus-high-thinking",
        "minimal": "claude-4.5-opus-high-thinking",
        "off": "claude-4.5-opus-high"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-4.5-sonnet",
    "name": "Claude Sonnet 4.5",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "cacheWrite": 3.75
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-4.5-sonnet-thinking": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-4.5-sonnet-thinking",
        "low": "claude-4.5-sonnet-thinking",
        "medium": "claude-4.5-sonnet-thinking",
        "minimal": "claude-4.5-sonnet-thinking",
        "off": "claude-4.5-sonnet"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-4.6-opus-high",
    "name": "Claude Opus 4.6 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-4.6-opus-high-thinking": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-4.6-opus-high-thinking",
        "low": "claude-4.6-opus-high-thinking",
        "medium": "claude-4.6-opus-high-thinking",
        "minimal": "claude-4.6-opus-high-thinking",
        "off": "claude-4.6-opus-high"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-4.6-opus-max",
    "name": "Claude Opus 4.6 1M Max",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-4.6-opus-max-thinking": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-4.6-opus-max-thinking",
        "low": "claude-4.6-opus-max-thinking",
        "medium": "claude-4.6-opus-max-thinking",
        "minimal": "claude-4.6-opus-max-thinking",
        "off": "claude-4.6-opus-max"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-4.6-sonnet-medium",
    "name": "Claude Sonnet 4.6 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text"
    ],
    "cost": {
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "cacheWrite": 3.75
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-4.6-sonnet-medium-thinking": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-4.6-sonnet-medium-thinking",
        "low": "claude-4.6-sonnet-medium-thinking",
        "medium": "claude-4.6-sonnet-medium-thinking",
        "minimal": "claude-4.6-sonnet-medium-thinking",
        "off": "claude-4.6-sonnet-medium"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-fable-5-1-high",
    "name": "Claude Fable 5.1 1M (NO ZDR)",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 0.25,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-fable-5-1-thinking-high": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-fable-5-1-thinking-high",
        "low": "claude-fable-5-1-thinking-high",
        "medium": "claude-fable-5-1-thinking-high",
        "minimal": "claude-fable-5-1-thinking-high",
        "off": "claude-fable-5-1-high"
      }
    },
    "requiresGlyphTokenization": true,
    "requiresCursorToolSchemaProjection": true
  },
  {
    "id": "claude-fable-5-1-low",
    "name": "Claude Fable 5.1 1M Low (NO ZDR)",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 0.25,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-fable-5-1-thinking-low": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-fable-5-1-thinking-low",
        "low": "claude-fable-5-1-thinking-low",
        "medium": "claude-fable-5-1-thinking-low",
        "minimal": "claude-fable-5-1-thinking-low",
        "off": "claude-fable-5-1-low"
      }
    },
    "requiresGlyphTokenization": true,
    "requiresCursorToolSchemaProjection": true
  },
  {
    "id": "claude-fable-5-1-max",
    "name": "Claude Fable 5.1 1M Max (NO ZDR)",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 0.25,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-fable-5-1-thinking-max": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-fable-5-1-thinking-max",
        "low": "claude-fable-5-1-thinking-max",
        "medium": "claude-fable-5-1-thinking-max",
        "minimal": "claude-fable-5-1-thinking-max",
        "off": "claude-fable-5-1-max"
      }
    },
    "requiresGlyphTokenization": true,
    "requiresCursorToolSchemaProjection": true
  },
  {
    "id": "claude-fable-5-1-medium",
    "name": "Claude Fable 5.1 1M Medium (NO ZDR)",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 0.25,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-fable-5-1-thinking-medium": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-fable-5-1-thinking-medium",
        "low": "claude-fable-5-1-thinking-medium",
        "medium": "claude-fable-5-1-thinking-medium",
        "minimal": "claude-fable-5-1-thinking-medium",
        "off": "claude-fable-5-1-medium"
      }
    },
    "requiresGlyphTokenization": true,
    "requiresCursorToolSchemaProjection": true
  },
  {
    "id": "claude-fable-5-1-xhigh",
    "name": "Claude Fable 5.1 1M Extra High (NO ZDR)",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 0.25,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-fable-5-1-thinking-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-fable-5-1-thinking-xhigh",
        "low": "claude-fable-5-1-thinking-xhigh",
        "medium": "claude-fable-5-1-thinking-xhigh",
        "minimal": "claude-fable-5-1-thinking-xhigh",
        "off": "claude-fable-5-1-xhigh"
      }
    },
    "requiresGlyphTokenization": true,
    "requiresCursorToolSchemaProjection": true
  },
  {
    "id": "claude-fable-5-high",
    "name": "Claude Fable 5 1M (NO ZDR)",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-fable-5-thinking-high": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-fable-5-thinking-high",
        "low": "claude-fable-5-thinking-high",
        "medium": "claude-fable-5-thinking-high",
        "minimal": "claude-fable-5-thinking-high",
        "off": "claude-fable-5-high"
      }
    },
    "requiresGlyphTokenization": true,
    "requiresCursorToolSchemaProjection": true
  },
  {
    "id": "claude-fable-5-low",
    "name": "Claude Fable 5 1M Low (NO ZDR)",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-fable-5-thinking-low": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-fable-5-thinking-low",
        "low": "claude-fable-5-thinking-low",
        "medium": "claude-fable-5-thinking-low",
        "minimal": "claude-fable-5-thinking-low",
        "off": "claude-fable-5-low"
      }
    },
    "requiresGlyphTokenization": true,
    "requiresCursorToolSchemaProjection": true
  },
  {
    "id": "claude-fable-5-max",
    "name": "Claude Fable 5 1M Max (NO ZDR)",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-fable-5-thinking-max": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-fable-5-thinking-max",
        "low": "claude-fable-5-thinking-max",
        "medium": "claude-fable-5-thinking-max",
        "minimal": "claude-fable-5-thinking-max",
        "off": "claude-fable-5-max"
      }
    },
    "requiresGlyphTokenization": true,
    "requiresCursorToolSchemaProjection": true
  },
  {
    "id": "claude-fable-5-medium",
    "name": "Claude Fable 5 1M Medium (NO ZDR)",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-fable-5-thinking-medium": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-fable-5-thinking-medium",
        "low": "claude-fable-5-thinking-medium",
        "medium": "claude-fable-5-thinking-medium",
        "minimal": "claude-fable-5-thinking-medium",
        "off": "claude-fable-5-medium"
      }
    },
    "requiresGlyphTokenization": true,
    "requiresCursorToolSchemaProjection": true
  },
  {
    "id": "claude-fable-5-xhigh",
    "name": "Claude Fable 5 1M Extra High (NO ZDR)",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-fable-5-thinking-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-fable-5-thinking-xhigh",
        "low": "claude-fable-5-thinking-xhigh",
        "medium": "claude-fable-5-thinking-xhigh",
        "minimal": "claude-fable-5-thinking-xhigh",
        "off": "claude-fable-5-xhigh"
      }
    },
    "requiresGlyphTokenization": true,
    "requiresCursorToolSchemaProjection": true
  },
  {
    "id": "claude-haiku-4-5",
    "name": "Claude Haiku 4.5",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1,
      "output": 5,
      "cacheRead": 0.1,
      "cacheWrite": 1.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-4.5-haiku": false,
      "claude-4.5-haiku-thinking": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-4.5-haiku-thinking",
        "low": "claude-4.5-haiku-thinking",
        "medium": "claude-4.5-haiku-thinking",
        "minimal": "claude-4.5-haiku-thinking",
        "off": "claude-4.5-haiku"
      }
    },
    "requestModelId": "claude-4.5-haiku-thinking",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-haiku-5-5",
    "name": "Claude Haiku 5.5",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.1,
      "output": 0.5,
      "cacheRead": 0.01,
      "cacheWrite": 0.125
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-haiku-5-5-low": false,
      "claude-haiku-5-5-thinking-high": false,
      "claude-haiku-5-5-thinking-low": false,
      "claude-haiku-5-5-thinking-max": false,
      "claude-haiku-5-5-thinking-medium": false,
      "claude-haiku-5-5-thinking-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-haiku-5-5-thinking-high",
        "low": "claude-haiku-5-5-thinking-low",
        "max": "claude-haiku-5-5-thinking-max",
        "medium": "claude-haiku-5-5-thinking-medium",
        "off": "claude-haiku-5-5-low",
        "xhigh": "claude-haiku-5-5-thinking-xhigh"
      }
    },
    "requestModelId": "claude-haiku-5-5-thinking-high",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-haiku-5-5-1m",
    "name": "Claude Haiku 5.5 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.1,
      "output": 0.5,
      "cacheRead": 0.01,
      "cacheWrite": 0.125
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-haiku-5-5-low": true,
      "claude-haiku-5-5-thinking-high": true,
      "claude-haiku-5-5-thinking-low": true,
      "claude-haiku-5-5-thinking-max": true,
      "claude-haiku-5-5-thinking-medium": true,
      "claude-haiku-5-5-thinking-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-haiku-5-5-thinking-high",
        "low": "claude-haiku-5-5-thinking-low",
        "max": "claude-haiku-5-5-thinking-max",
        "medium": "claude-haiku-5-5-thinking-medium",
        "off": "claude-haiku-5-5-low",
        "xhigh": "claude-haiku-5-5-thinking-xhigh"
      }
    },
    "requestModelId": "claude-haiku-5-5-thinking-high",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-5",
    "name": "Claude Opus 4.5",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-4.5-opus-high": false,
      "claude-4.5-opus-high-thinking": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-4.5-opus-high-thinking",
        "low": "claude-4.5-opus-high-thinking",
        "medium": "claude-4.5-opus-high-thinking",
        "minimal": "claude-4.5-opus-high-thinking",
        "off": "claude-4.5-opus-high"
      }
    },
    "requestModelId": "claude-4.5-opus-high-thinking",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-6",
    "name": "Claude Opus 4.6",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-4.6-opus-high-thinking": false,
      "claude-4.6-opus-low": false,
      "claude-4.6-opus-low-thinking": false,
      "claude-4.6-opus-max-thinking": false,
      "claude-4.6-opus-medium-thinking": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "max"
      ],
      "effortRouting": {
        "high": "claude-4.6-opus-high-thinking",
        "low": "claude-4.6-opus-low-thinking",
        "max": "claude-4.6-opus-max-thinking",
        "medium": "claude-4.6-opus-medium-thinking",
        "off": "claude-4.6-opus-low"
      }
    },
    "requestModelId": "claude-4.6-opus-high-thinking",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-6-1m",
    "name": "Claude Opus 4.6 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-4.6-opus-high-thinking": true,
      "claude-4.6-opus-low": true,
      "claude-4.6-opus-low-thinking": true,
      "claude-4.6-opus-max-thinking": true,
      "claude-4.6-opus-medium-thinking": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "max"
      ],
      "effortRouting": {
        "high": "claude-4.6-opus-high-thinking",
        "low": "claude-4.6-opus-low-thinking",
        "max": "claude-4.6-opus-max-thinking",
        "medium": "claude-4.6-opus-medium-thinking",
        "off": "claude-4.6-opus-low"
      }
    },
    "requestModelId": "claude-4.6-opus-high-thinking",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-7",
    "name": "Claude Opus 4.7",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-4-7-low": false,
      "claude-opus-4-7-thinking-high": false,
      "claude-opus-4-7-thinking-low": false,
      "claude-opus-4-7-thinking-max": false,
      "claude-opus-4-7-thinking-medium": false,
      "claude-opus-4-7-thinking-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-opus-4-7-thinking-high",
        "low": "claude-opus-4-7-thinking-low",
        "max": "claude-opus-4-7-thinking-max",
        "medium": "claude-opus-4-7-thinking-medium",
        "off": "claude-opus-4-7-low",
        "xhigh": "claude-opus-4-7-thinking-xhigh"
      }
    },
    "requestModelId": "claude-opus-4-7-thinking-xhigh",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-7-1m",
    "name": "Claude Opus 4.7 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-4-7-low": true,
      "claude-opus-4-7-thinking-high": true,
      "claude-opus-4-7-thinking-low": true,
      "claude-opus-4-7-thinking-max": true,
      "claude-opus-4-7-thinking-medium": true,
      "claude-opus-4-7-thinking-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-opus-4-7-thinking-high",
        "low": "claude-opus-4-7-thinking-low",
        "max": "claude-opus-4-7-thinking-max",
        "medium": "claude-opus-4-7-thinking-medium",
        "off": "claude-opus-4-7-low",
        "xhigh": "claude-opus-4-7-thinking-xhigh"
      }
    },
    "requestModelId": "claude-opus-4-7-thinking-xhigh",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-7-1m-fast",
    "name": "Claude Opus 4.7 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 30,
      "output": 150,
      "cacheRead": 3,
      "cacheWrite": 37.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-4-7-low-fast": true,
      "claude-opus-4-7-thinking-high-fast": true,
      "claude-opus-4-7-thinking-low-fast": true,
      "claude-opus-4-7-thinking-max-fast": true,
      "claude-opus-4-7-thinking-medium-fast": true,
      "claude-opus-4-7-thinking-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-opus-4-7-thinking-high-fast",
        "low": "claude-opus-4-7-thinking-low-fast",
        "max": "claude-opus-4-7-thinking-max-fast",
        "medium": "claude-opus-4-7-thinking-medium-fast",
        "off": "claude-opus-4-7-low-fast",
        "xhigh": "claude-opus-4-7-thinking-xhigh-fast"
      }
    },
    "requestModelId": "claude-opus-4-7-low-fast",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-7-fast",
    "name": "Claude Opus 4.7 Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 30,
      "output": 150,
      "cacheRead": 3,
      "cacheWrite": 37.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-4-7-low-fast": true,
      "claude-opus-4-7-thinking-high-fast": true,
      "claude-opus-4-7-thinking-low-fast": true,
      "claude-opus-4-7-thinking-max-fast": true,
      "claude-opus-4-7-thinking-medium-fast": true,
      "claude-opus-4-7-thinking-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-opus-4-7-thinking-high-fast",
        "low": "claude-opus-4-7-thinking-low-fast",
        "max": "claude-opus-4-7-thinking-max-fast",
        "medium": "claude-opus-4-7-thinking-medium-fast",
        "off": "claude-opus-4-7-low-fast",
        "xhigh": "claude-opus-4-7-thinking-xhigh-fast"
      }
    },
    "requestModelId": "claude-opus-4-7-low-fast",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-7-high",
    "name": "Claude Opus 4.7 1M High",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-4-7-thinking-high": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-7-thinking-high",
        "low": "claude-opus-4-7-thinking-high",
        "medium": "claude-opus-4-7-thinking-high",
        "minimal": "claude-opus-4-7-thinking-high",
        "off": "claude-opus-4-7-high"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-7-high-fast",
    "name": "Claude Opus 4.7 1M High Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 30,
      "output": 150,
      "cacheRead": 3,
      "cacheWrite": 37.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-4-7-thinking-high-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-7-thinking-high-fast",
        "low": "claude-opus-4-7-thinking-high-fast",
        "medium": "claude-opus-4-7-thinking-high-fast",
        "minimal": "claude-opus-4-7-thinking-high-fast",
        "off": "claude-opus-4-7-high-fast"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-7-low",
    "name": "Claude Opus 4.7 1M Low",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-4-7-thinking-low": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-7-thinking-low",
        "low": "claude-opus-4-7-thinking-low",
        "medium": "claude-opus-4-7-thinking-low",
        "minimal": "claude-opus-4-7-thinking-low",
        "off": "claude-opus-4-7-low"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-7-low-fast",
    "name": "Claude Opus 4.7 1M Low Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 30,
      "output": 150,
      "cacheRead": 3,
      "cacheWrite": 37.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-4-7-thinking-low-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-7-thinking-low-fast",
        "low": "claude-opus-4-7-thinking-low-fast",
        "medium": "claude-opus-4-7-thinking-low-fast",
        "minimal": "claude-opus-4-7-thinking-low-fast",
        "off": "claude-opus-4-7-low-fast"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-7-max",
    "name": "Claude Opus 4.7 1M Max",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-4-7-thinking-max": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-7-thinking-max",
        "low": "claude-opus-4-7-thinking-max",
        "medium": "claude-opus-4-7-thinking-max",
        "minimal": "claude-opus-4-7-thinking-max",
        "off": "claude-opus-4-7-max"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-7-max-fast",
    "name": "Claude Opus 4.7 1M Max Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 30,
      "output": 150,
      "cacheRead": 3,
      "cacheWrite": 37.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-4-7-thinking-max-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-7-thinking-max-fast",
        "low": "claude-opus-4-7-thinking-max-fast",
        "medium": "claude-opus-4-7-thinking-max-fast",
        "minimal": "claude-opus-4-7-thinking-max-fast",
        "off": "claude-opus-4-7-max-fast"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-7-medium",
    "name": "Claude Opus 4.7 1M Medium",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-4-7-thinking-medium": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-7-thinking-medium",
        "low": "claude-opus-4-7-thinking-medium",
        "medium": "claude-opus-4-7-thinking-medium",
        "minimal": "claude-opus-4-7-thinking-medium",
        "off": "claude-opus-4-7-medium"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-7-medium-fast",
    "name": "Claude Opus 4.7 1M Medium Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 30,
      "output": 150,
      "cacheRead": 3,
      "cacheWrite": 37.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-4-7-thinking-medium-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-7-thinking-medium-fast",
        "low": "claude-opus-4-7-thinking-medium-fast",
        "medium": "claude-opus-4-7-thinking-medium-fast",
        "minimal": "claude-opus-4-7-thinking-medium-fast",
        "off": "claude-opus-4-7-medium-fast"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-7-xhigh",
    "name": "Claude Opus 4.7 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-4-7-thinking-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-7-thinking-xhigh",
        "low": "claude-opus-4-7-thinking-xhigh",
        "medium": "claude-opus-4-7-thinking-xhigh",
        "minimal": "claude-opus-4-7-thinking-xhigh",
        "off": "claude-opus-4-7-xhigh"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-7-xhigh-fast",
    "name": "Claude Opus 4.7 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 30,
      "output": 150,
      "cacheRead": 3,
      "cacheWrite": 37.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-4-7-thinking-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-7-thinking-xhigh-fast",
        "low": "claude-opus-4-7-thinking-xhigh-fast",
        "medium": "claude-opus-4-7-thinking-xhigh-fast",
        "minimal": "claude-opus-4-7-thinking-xhigh-fast",
        "off": "claude-opus-4-7-xhigh-fast"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-8",
    "name": "Claude Opus 4.8",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-4-8-low": false,
      "claude-opus-4-8-thinking-high": false,
      "claude-opus-4-8-thinking-low": false,
      "claude-opus-4-8-thinking-max": false,
      "claude-opus-4-8-thinking-medium": false,
      "claude-opus-4-8-thinking-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-opus-4-8-thinking-high",
        "low": "claude-opus-4-8-thinking-low",
        "max": "claude-opus-4-8-thinking-max",
        "medium": "claude-opus-4-8-thinking-medium",
        "off": "claude-opus-4-8-low",
        "xhigh": "claude-opus-4-8-thinking-xhigh"
      }
    },
    "requestModelId": "claude-opus-4-8-thinking-high",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-8-1m",
    "name": "Claude Opus 4.8 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-4-8-low": true,
      "claude-opus-4-8-thinking-high": true,
      "claude-opus-4-8-thinking-low": true,
      "claude-opus-4-8-thinking-max": true,
      "claude-opus-4-8-thinking-medium": true,
      "claude-opus-4-8-thinking-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-opus-4-8-thinking-high",
        "low": "claude-opus-4-8-thinking-low",
        "max": "claude-opus-4-8-thinking-max",
        "medium": "claude-opus-4-8-thinking-medium",
        "off": "claude-opus-4-8-low",
        "xhigh": "claude-opus-4-8-thinking-xhigh"
      }
    },
    "requestModelId": "claude-opus-4-8-thinking-high",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-8-1m-fast",
    "name": "Claude Opus 4.8 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-4-8-low-fast": true,
      "claude-opus-4-8-thinking-high-fast": true,
      "claude-opus-4-8-thinking-low-fast": true,
      "claude-opus-4-8-thinking-max-fast": true,
      "claude-opus-4-8-thinking-medium-fast": true,
      "claude-opus-4-8-thinking-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-opus-4-8-thinking-high-fast",
        "low": "claude-opus-4-8-thinking-low-fast",
        "max": "claude-opus-4-8-thinking-max-fast",
        "medium": "claude-opus-4-8-thinking-medium-fast",
        "off": "claude-opus-4-8-low-fast",
        "xhigh": "claude-opus-4-8-thinking-xhigh-fast"
      }
    },
    "requestModelId": "claude-opus-4-8-low-fast",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-8-fast",
    "name": "Claude Opus 4.8 Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-4-8-low-fast": true,
      "claude-opus-4-8-thinking-high-fast": true,
      "claude-opus-4-8-thinking-low-fast": true,
      "claude-opus-4-8-thinking-max-fast": true,
      "claude-opus-4-8-thinking-medium-fast": true,
      "claude-opus-4-8-thinking-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-opus-4-8-thinking-high-fast",
        "low": "claude-opus-4-8-thinking-low-fast",
        "max": "claude-opus-4-8-thinking-max-fast",
        "medium": "claude-opus-4-8-thinking-medium-fast",
        "off": "claude-opus-4-8-low-fast",
        "xhigh": "claude-opus-4-8-thinking-xhigh-fast"
      }
    },
    "requestModelId": "claude-opus-4-8-low-fast",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-8-high",
    "name": "Claude Opus 4.8 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-4-8-thinking-high": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-8-thinking-high",
        "low": "claude-opus-4-8-thinking-high",
        "medium": "claude-opus-4-8-thinking-high",
        "minimal": "claude-opus-4-8-thinking-high",
        "off": "claude-opus-4-8-high"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-8-high-fast",
    "name": "Claude Opus 4.8 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-4-8-thinking-high-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-8-thinking-high-fast",
        "low": "claude-opus-4-8-thinking-high-fast",
        "medium": "claude-opus-4-8-thinking-high-fast",
        "minimal": "claude-opus-4-8-thinking-high-fast",
        "off": "claude-opus-4-8-high-fast"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-8-low",
    "name": "Claude Opus 4.8 1M Low",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-4-8-thinking-low": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-8-thinking-low",
        "low": "claude-opus-4-8-thinking-low",
        "medium": "claude-opus-4-8-thinking-low",
        "minimal": "claude-opus-4-8-thinking-low",
        "off": "claude-opus-4-8-low"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-8-low-fast",
    "name": "Claude Opus 4.8 1M Low Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-4-8-thinking-low-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-8-thinking-low-fast",
        "low": "claude-opus-4-8-thinking-low-fast",
        "medium": "claude-opus-4-8-thinking-low-fast",
        "minimal": "claude-opus-4-8-thinking-low-fast",
        "off": "claude-opus-4-8-low-fast"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-8-max",
    "name": "Claude Opus 4.8 1M Max",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-4-8-thinking-max": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-8-thinking-max",
        "low": "claude-opus-4-8-thinking-max",
        "medium": "claude-opus-4-8-thinking-max",
        "minimal": "claude-opus-4-8-thinking-max",
        "off": "claude-opus-4-8-max"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-8-max-fast",
    "name": "Claude Opus 4.8 1M Max Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-4-8-thinking-max-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-8-thinking-max-fast",
        "low": "claude-opus-4-8-thinking-max-fast",
        "medium": "claude-opus-4-8-thinking-max-fast",
        "minimal": "claude-opus-4-8-thinking-max-fast",
        "off": "claude-opus-4-8-max-fast"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-8-medium",
    "name": "Claude Opus 4.8 1M Medium",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-4-8-thinking-medium": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-8-thinking-medium",
        "low": "claude-opus-4-8-thinking-medium",
        "medium": "claude-opus-4-8-thinking-medium",
        "minimal": "claude-opus-4-8-thinking-medium",
        "off": "claude-opus-4-8-medium"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-8-medium-fast",
    "name": "Claude Opus 4.8 1M Medium Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-4-8-thinking-medium-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-8-thinking-medium-fast",
        "low": "claude-opus-4-8-thinking-medium-fast",
        "medium": "claude-opus-4-8-thinking-medium-fast",
        "minimal": "claude-opus-4-8-thinking-medium-fast",
        "off": "claude-opus-4-8-medium-fast"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-8-xhigh",
    "name": "Claude Opus 4.8 1M Extra High",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-4-8-thinking-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-8-thinking-xhigh",
        "low": "claude-opus-4-8-thinking-xhigh",
        "medium": "claude-opus-4-8-thinking-xhigh",
        "minimal": "claude-opus-4-8-thinking-xhigh",
        "off": "claude-opus-4-8-xhigh"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-4-8-xhigh-fast",
    "name": "Claude Opus 4.8 1M Extra High Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-4-8-thinking-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-4-8-thinking-xhigh-fast",
        "low": "claude-opus-4-8-thinking-xhigh-fast",
        "medium": "claude-opus-4-8-thinking-xhigh-fast",
        "minimal": "claude-opus-4-8-thinking-xhigh-fast",
        "off": "claude-opus-4-8-xhigh-fast"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5",
    "name": "Claude Opus 5",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-5-low": false,
      "claude-opus-5-thinking-high": false,
      "claude-opus-5-thinking-low": false,
      "claude-opus-5-thinking-max": false,
      "claude-opus-5-thinking-medium": false,
      "claude-opus-5-thinking-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-opus-5-thinking-high",
        "low": "claude-opus-5-thinking-low",
        "max": "claude-opus-5-thinking-max",
        "medium": "claude-opus-5-thinking-medium",
        "off": "claude-opus-5-low",
        "xhigh": "claude-opus-5-thinking-xhigh"
      }
    },
    "requestModelId": "claude-opus-5-thinking-high",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-1m",
    "name": "Claude Opus 5 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-5-low": true,
      "claude-opus-5-thinking-high": true,
      "claude-opus-5-thinking-low": true,
      "claude-opus-5-thinking-max": true,
      "claude-opus-5-thinking-medium": true,
      "claude-opus-5-thinking-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-opus-5-thinking-high",
        "low": "claude-opus-5-thinking-low",
        "max": "claude-opus-5-thinking-max",
        "medium": "claude-opus-5-thinking-medium",
        "off": "claude-opus-5-low",
        "xhigh": "claude-opus-5-thinking-xhigh"
      }
    },
    "requestModelId": "claude-opus-5-thinking-high",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-1m-fast",
    "name": "Claude Opus 5 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-5-low-fast": true,
      "claude-opus-5-thinking-high-fast": true,
      "claude-opus-5-thinking-low-fast": true,
      "claude-opus-5-thinking-max-fast": true,
      "claude-opus-5-thinking-medium-fast": true,
      "claude-opus-5-thinking-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-opus-5-thinking-high-fast",
        "low": "claude-opus-5-thinking-low-fast",
        "max": "claude-opus-5-thinking-max-fast",
        "medium": "claude-opus-5-thinking-medium-fast",
        "off": "claude-opus-5-low-fast",
        "xhigh": "claude-opus-5-thinking-xhigh-fast"
      }
    },
    "requestModelId": "claude-opus-5-low-fast",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-5",
    "name": "Claude Opus 5.5",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "cacheWrite": 5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-5-5-high": false,
      "claude-opus-5-5-low": false,
      "claude-opus-5-5-max": false,
      "claude-opus-5-5-medium": false,
      "claude-opus-5-5-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-opus-5-5-high",
        "low": "claude-opus-5-5-low",
        "max": "claude-opus-5-5-max",
        "medium": "claude-opus-5-5-medium",
        "xhigh": "claude-opus-5-5-xhigh"
      }
    },
    "requestModelId": "claude-opus-5-5-medium",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-5-1m",
    "name": "Claude Opus 5.5 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "cacheWrite": 5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-5-5-high": true,
      "claude-opus-5-5-low": true,
      "claude-opus-5-5-max": true,
      "claude-opus-5-5-medium": true,
      "claude-opus-5-5-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-opus-5-5-high",
        "low": "claude-opus-5-5-low",
        "max": "claude-opus-5-5-max",
        "medium": "claude-opus-5-5-medium",
        "xhigh": "claude-opus-5-5-xhigh"
      }
    },
    "requestModelId": "claude-opus-5-5-medium",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-5-1m-fast",
    "name": "Claude Opus 5.5 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 8,
      "output": 40,
      "cacheRead": 0.4,
      "cacheWrite": 10
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-5-5-high-fast": true,
      "claude-opus-5-5-low-fast": true,
      "claude-opus-5-5-max-fast": true,
      "claude-opus-5-5-medium-fast": true,
      "claude-opus-5-5-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-opus-5-5-high-fast",
        "low": "claude-opus-5-5-low-fast",
        "max": "claude-opus-5-5-max-fast",
        "medium": "claude-opus-5-5-medium-fast",
        "xhigh": "claude-opus-5-5-xhigh-fast"
      }
    },
    "requestModelId": "claude-opus-5-5-low-fast",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-5-fast",
    "name": "Claude Opus 5.5 Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 8,
      "output": 40,
      "cacheRead": 0.4,
      "cacheWrite": 10
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-5-5-high-fast": true,
      "claude-opus-5-5-low-fast": true,
      "claude-opus-5-5-max-fast": true,
      "claude-opus-5-5-medium-fast": true,
      "claude-opus-5-5-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-opus-5-5-high-fast",
        "low": "claude-opus-5-5-low-fast",
        "max": "claude-opus-5-5-max-fast",
        "medium": "claude-opus-5-5-medium-fast",
        "xhigh": "claude-opus-5-5-xhigh-fast"
      }
    },
    "requestModelId": "claude-opus-5-5-low-fast",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-fast",
    "name": "Claude Opus 5 Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "cacheWrite": 12.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-5-low-fast": true,
      "claude-opus-5-thinking-high-fast": true,
      "claude-opus-5-thinking-low-fast": true,
      "claude-opus-5-thinking-max-fast": true,
      "claude-opus-5-thinking-medium-fast": true,
      "claude-opus-5-thinking-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-opus-5-thinking-high-fast",
        "low": "claude-opus-5-thinking-low-fast",
        "max": "claude-opus-5-thinking-max-fast",
        "medium": "claude-opus-5-thinking-medium-fast",
        "off": "claude-opus-5-low-fast",
        "xhigh": "claude-opus-5-thinking-xhigh-fast"
      }
    },
    "requestModelId": "claude-opus-5-low-fast",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-high",
    "name": "Claude Opus 5 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-5-thinking-high": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-5-thinking-high",
        "low": "claude-opus-5-thinking-high",
        "medium": "claude-opus-5-thinking-high",
        "minimal": "claude-opus-5-thinking-high",
        "off": "claude-opus-5-high"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-high-fast",
    "name": "Claude Opus 5 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-5-thinking-high-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-5-thinking-high-fast",
        "low": "claude-opus-5-thinking-high-fast",
        "medium": "claude-opus-5-thinking-high-fast",
        "minimal": "claude-opus-5-thinking-high-fast",
        "off": "claude-opus-5-high-fast"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-low",
    "name": "Claude Opus 5 1M Low",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-5-thinking-low": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-5-thinking-low",
        "low": "claude-opus-5-thinking-low",
        "medium": "claude-opus-5-thinking-low",
        "minimal": "claude-opus-5-thinking-low",
        "off": "claude-opus-5-low"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-low-fast",
    "name": "Claude Opus 5 1M Low Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-5-thinking-low-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-5-thinking-low-fast",
        "low": "claude-opus-5-thinking-low-fast",
        "medium": "claude-opus-5-thinking-low-fast",
        "minimal": "claude-opus-5-thinking-low-fast",
        "off": "claude-opus-5-low-fast"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-medium",
    "name": "Claude Opus 5 1M Medium",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-opus-5-thinking-medium": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-5-thinking-medium",
        "low": "claude-opus-5-thinking-medium",
        "medium": "claude-opus-5-thinking-medium",
        "minimal": "claude-opus-5-thinking-medium",
        "off": "claude-opus-5-medium"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-medium-fast",
    "name": "Claude Opus 5 1M Medium Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-opus-5-thinking-medium-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-opus-5-thinking-medium-fast",
        "low": "claude-opus-5-thinking-medium-fast",
        "medium": "claude-opus-5-thinking-medium-fast",
        "minimal": "claude-opus-5-thinking-medium-fast",
        "off": "claude-opus-5-medium-fast"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-thinking-max",
    "name": "Claude Opus 5 1M Max Thinking",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-thinking-max-fast",
    "name": "Claude Opus 5 1M Max Thinking Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": true,
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-thinking-xhigh",
    "name": "Claude Opus 5 1M Extra High Thinking",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": false,
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-opus-5-thinking-xhigh-fast",
    "name": "Claude Opus 5 1M Extra High Thinking Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "cacheWrite": 6.25
    },
    "cursorMaxMode": true,
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-sonnet-4",
    "name": "Claude Sonnet 4",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "cacheWrite": 3.75
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-4-sonnet": false,
      "claude-4-sonnet-thinking": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-4-sonnet-thinking",
        "low": "claude-4-sonnet-thinking",
        "medium": "claude-4-sonnet-thinking",
        "minimal": "claude-4-sonnet-thinking",
        "off": "claude-4-sonnet"
      }
    },
    "requestModelId": "claude-4-sonnet",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-sonnet-4-5",
    "name": "Claude Sonnet 4.5",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "cacheWrite": 3.75
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-4.5-sonnet": false,
      "claude-4.5-sonnet-thinking": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-4.5-sonnet-thinking",
        "low": "claude-4.5-sonnet-thinking",
        "medium": "claude-4.5-sonnet-thinking",
        "minimal": "claude-4.5-sonnet-thinking",
        "off": "claude-4.5-sonnet"
      }
    },
    "requestModelId": "claude-4.5-sonnet-thinking",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-sonnet-4-6",
    "name": "Claude Sonnet 4.6",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "cacheWrite": 3.75
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-4.6-sonnet-high-thinking": false,
      "claude-4.6-sonnet-low": false,
      "claude-4.6-sonnet-low-thinking": false,
      "claude-4.6-sonnet-max-thinking": false,
      "claude-4.6-sonnet-medium-thinking": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "max"
      ],
      "effortRouting": {
        "high": "claude-4.6-sonnet-high-thinking",
        "low": "claude-4.6-sonnet-low-thinking",
        "max": "claude-4.6-sonnet-max-thinking",
        "medium": "claude-4.6-sonnet-medium-thinking",
        "off": "claude-4.6-sonnet-low"
      }
    },
    "requestModelId": "claude-4.6-sonnet-medium-thinking",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-sonnet-4-6-1m",
    "name": "Claude Sonnet 4.6 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "cacheWrite": 3.75
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-4.6-sonnet-high-thinking": true,
      "claude-4.6-sonnet-low": true,
      "claude-4.6-sonnet-low-thinking": true,
      "claude-4.6-sonnet-max-thinking": true,
      "claude-4.6-sonnet-medium-thinking": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "max"
      ],
      "effortRouting": {
        "high": "claude-4.6-sonnet-high-thinking",
        "low": "claude-4.6-sonnet-low-thinking",
        "max": "claude-4.6-sonnet-max-thinking",
        "medium": "claude-4.6-sonnet-medium-thinking",
        "off": "claude-4.6-sonnet-low"
      }
    },
    "requestModelId": "claude-4.6-sonnet-medium-thinking",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-sonnet-5",
    "name": "Claude Sonnet 5",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "cacheWrite": 2.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-sonnet-5-low": false,
      "claude-sonnet-5-thinking-high": false,
      "claude-sonnet-5-thinking-low": false,
      "claude-sonnet-5-thinking-max": false,
      "claude-sonnet-5-thinking-medium": false,
      "claude-sonnet-5-thinking-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-sonnet-5-thinking-high",
        "low": "claude-sonnet-5-thinking-low",
        "max": "claude-sonnet-5-thinking-max",
        "medium": "claude-sonnet-5-thinking-medium",
        "off": "claude-sonnet-5-low",
        "xhigh": "claude-sonnet-5-thinking-xhigh"
      }
    },
    "requestModelId": "claude-sonnet-5-thinking-high",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-sonnet-5-1m",
    "name": "Claude Sonnet 5 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "cacheWrite": 2.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-sonnet-5-low": true,
      "claude-sonnet-5-thinking-high": true,
      "claude-sonnet-5-thinking-low": true,
      "claude-sonnet-5-thinking-max": true,
      "claude-sonnet-5-thinking-medium": true,
      "claude-sonnet-5-thinking-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-sonnet-5-thinking-high",
        "low": "claude-sonnet-5-thinking-low",
        "max": "claude-sonnet-5-thinking-max",
        "medium": "claude-sonnet-5-thinking-medium",
        "off": "claude-sonnet-5-low",
        "xhigh": "claude-sonnet-5-thinking-xhigh"
      }
    },
    "requestModelId": "claude-sonnet-5-thinking-high",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-sonnet-5-5",
    "name": "Claude Sonnet 5.5",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "cacheWrite": 2.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-sonnet-5-5-high": false,
      "claude-sonnet-5-5-low": false,
      "claude-sonnet-5-5-max": false,
      "claude-sonnet-5-5-medium": false,
      "claude-sonnet-5-5-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-sonnet-5-5-high",
        "low": "claude-sonnet-5-5-low",
        "max": "claude-sonnet-5-5-max",
        "medium": "claude-sonnet-5-5-medium",
        "xhigh": "claude-sonnet-5-5-xhigh"
      }
    },
    "requestModelId": "claude-sonnet-5-5-high",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-sonnet-5-5-1m",
    "name": "Claude Sonnet 5.5 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "cacheWrite": 2.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "claude-sonnet-5-5-high": true,
      "claude-sonnet-5-5-low": true,
      "claude-sonnet-5-5-max": true,
      "claude-sonnet-5-5-medium": true,
      "claude-sonnet-5-5-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "claude-sonnet-5-5-high",
        "low": "claude-sonnet-5-5-low",
        "max": "claude-sonnet-5-5-max",
        "medium": "claude-sonnet-5-5-medium",
        "xhigh": "claude-sonnet-5-5-xhigh"
      }
    },
    "requestModelId": "claude-sonnet-5-5-high",
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-sonnet-5-high",
    "name": "Claude Sonnet 5 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "cacheWrite": 2.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-sonnet-5-thinking-high": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-sonnet-5-thinking-high",
        "low": "claude-sonnet-5-thinking-high",
        "medium": "claude-sonnet-5-thinking-high",
        "minimal": "claude-sonnet-5-thinking-high",
        "off": "claude-sonnet-5-high"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-sonnet-5-low",
    "name": "Claude Sonnet 5 1M Low",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "cacheWrite": 2.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-sonnet-5-thinking-low": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-sonnet-5-thinking-low",
        "low": "claude-sonnet-5-thinking-low",
        "medium": "claude-sonnet-5-thinking-low",
        "minimal": "claude-sonnet-5-thinking-low",
        "off": "claude-sonnet-5-low"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-sonnet-5-max",
    "name": "Claude Sonnet 5 1M Max",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "cacheWrite": 2.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-sonnet-5-thinking-max": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-sonnet-5-thinking-max",
        "low": "claude-sonnet-5-thinking-max",
        "medium": "claude-sonnet-5-thinking-max",
        "minimal": "claude-sonnet-5-thinking-max",
        "off": "claude-sonnet-5-max"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-sonnet-5-medium",
    "name": "Claude Sonnet 5 1M Medium",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "cacheWrite": 2.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-sonnet-5-thinking-medium": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-sonnet-5-thinking-medium",
        "low": "claude-sonnet-5-thinking-medium",
        "medium": "claude-sonnet-5-thinking-medium",
        "minimal": "claude-sonnet-5-thinking-medium",
        "off": "claude-sonnet-5-medium"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "claude-sonnet-5-xhigh",
    "name": "Claude Sonnet 5 1M Extra High",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "cacheWrite": 2.5
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "claude-sonnet-5-thinking-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "claude-sonnet-5-thinking-xhigh",
        "low": "claude-sonnet-5-thinking-xhigh",
        "medium": "claude-sonnet-5-thinking-xhigh",
        "minimal": "claude-sonnet-5-thinking-xhigh",
        "off": "claude-sonnet-5-xhigh"
      }
    },
    "requiresGlyphTokenization": true
  },
  {
    "id": "composer-1",
    "name": "Composer 1",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "composer-1.5",
    "name": "Composer 1.5",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "composer-2.5",
    "name": "Composer 2.5",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.5,
      "output": 2.5,
      "cacheRead": 0.2,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "composer-2.5": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "composer-2.5-fast",
    "name": "Composer 2.5 Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 3,
      "output": 15,
      "cacheRead": 0.5,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "composer-2.5-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "cursor-grok-4.5",
    "name": "Grok 4.5",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 256000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2,
      "output": 6,
      "cacheRead": 0.5,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "cursor-grok-4.5-high": false,
      "cursor-grok-4.5-low": false,
      "cursor-grok-4.5-medium": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "cursor-grok-4.5-high",
        "low": "cursor-grok-4.5-low",
        "medium": "cursor-grok-4.5-medium"
      }
    },
    "requestModelId": "cursor-grok-4.5-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "cursor-grok-4.5-fast",
    "name": "Grok 4.5 Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 256000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 4,
      "output": 18,
      "cacheRead": 1,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "cursor-grok-4.5-high-fast": false,
      "cursor-grok-4.5-low-fast": false,
      "cursor-grok-4.5-medium-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "cursor-grok-4.5-high-fast",
        "low": "cursor-grok-4.5-low-fast",
        "medium": "cursor-grok-4.5-medium-fast"
      }
    },
    "requestModelId": "cursor-grok-4.5-medium-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "cursor-grok-4.6",
    "name": "Grok 4.6",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 256000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2,
      "output": 6,
      "cacheRead": 0.5,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "cursor-grok-4.6-high": false,
      "cursor-grok-4.6-low": false,
      "cursor-grok-4.6-medium": false,
      "cursor-grok-4.6-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "cursor-grok-4.6-high",
        "low": "cursor-grok-4.6-low",
        "medium": "cursor-grok-4.6-medium",
        "xhigh": "cursor-grok-4.6-xhigh"
      }
    },
    "requestModelId": "cursor-grok-4.6-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "cursor-grok-4.6-fast",
    "name": "Grok 4.6 Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 256000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 4,
      "output": 12,
      "cacheRead": 1,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "cursor-grok-4.6-high-fast": false,
      "cursor-grok-4.6-low-fast": false,
      "cursor-grok-4.6-medium-fast": false,
      "cursor-grok-4.6-xhigh-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "cursor-grok-4.6-high-fast",
        "low": "cursor-grok-4.6-low-fast",
        "medium": "cursor-grok-4.6-medium-fast",
        "xhigh": "cursor-grok-4.6-xhigh-fast"
      }
    },
    "requestModelId": "cursor-grok-4.6-medium-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "deepseek-v41-flash-1017",
    "name": "DeepSeek V4.1 Flash 1017",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1048576,
    "maxTokens": 64000,
    "input": [
      "text"
    ],
    "cost": {
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.006,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "deepseek-v41-flash-1017-high": false,
      "deepseek-v41-flash-1017-low": false,
      "deepseek-v41-flash-1017-max": false,
      "deepseek-v41-flash-1017-medium": false,
      "deepseek-v41-flash-1017-none": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "max"
      ],
      "effortRouting": {
        "high": "deepseek-v41-flash-1017-high",
        "low": "deepseek-v41-flash-1017-low",
        "max": "deepseek-v41-flash-1017-max",
        "medium": "deepseek-v41-flash-1017-medium",
        "off": "deepseek-v41-flash-1017-none"
      }
    },
    "requestModelId": "deepseek-v41-flash-1017-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "default",
    "name": "Auto",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 256000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "default": false
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gemini-2.5-flash",
    "name": "Gemini 2.5 Flash",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.3,
      "output": 2.5,
      "cacheRead": 0.03,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gemini-2.5-flash": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gemini-3-flash",
    "name": "Gemini 3 Flash",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 65536,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.5,
      "output": 3,
      "cacheRead": 0.05,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gemini-3-flash": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gemini-3-pro",
    "name": "Gemini 3 Pro",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1048576,
    "maxTokens": 65536,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2,
      "output": 12,
      "cacheRead": 0.2,
      "cacheWrite": 0
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "high"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gemini-3.1-pro",
    "name": "Gemini 3.1 Pro",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 65536,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2,
      "output": 12,
      "cacheRead": 0.2,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gemini-3.1-pro": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "high"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gemini-3.5-flash",
    "name": "Gemini 3.5 Flash",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.5,
      "output": 9,
      "cacheRead": 0.15,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gemini-3.5-flash": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gemini-3.6-flash",
    "name": "Gemini 3.6 Flash",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.15,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gemini-3.6-flash-high": false,
      "gemini-3.6-flash-low": false,
      "gemini-3.6-flash-medium": false,
      "gemini-3.6-flash-minimal": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "gemini-3.6-flash-high",
        "low": "gemini-3.6-flash-low",
        "medium": "gemini-3.6-flash-medium",
        "minimal": "gemini-3.6-flash-minimal"
      }
    },
    "requestModelId": "gemini-3.6-flash-minimal",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gemini-3.7-flash",
    "name": "Gemini 3.7 Flash",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.75,
      "output": 3.5,
      "cacheRead": 0.075,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gemini-3.7-flash-high": false,
      "gemini-3.7-flash-low": false,
      "gemini-3.7-flash-medium": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "gemini-3.7-flash-high",
        "low": "gemini-3.7-flash-low",
        "medium": "gemini-3.7-flash-medium"
      }
    },
    "requestModelId": "gemini-3.7-flash-low",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gemini-3.8-flash",
    "name": "Gemini 3.8 Flash",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.75,
      "output": 3.5,
      "cacheRead": 0.075,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gemini-3.8-flash-high": false,
      "gemini-3.8-flash-low": false,
      "gemini-3.8-flash-medium": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "gemini-3.8-flash-high",
        "low": "gemini-3.8-flash-low",
        "medium": "gemini-3.8-flash-medium"
      }
    },
    "requestModelId": "gemini-3.8-flash-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gemini-4-argon",
    "name": "Gemini 4 Argon",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gemini-4-argon-high": false,
      "gemini-4-argon-low": false,
      "gemini-4-argon-medium": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "gemini-4-argon-high",
        "low": "gemini-4-argon-low",
        "medium": "gemini-4-argon-medium"
      }
    },
    "requestModelId": "gemini-4-argon-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gemini-4-argon-1m",
    "name": "Gemini 4 Argon 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gemini-4-argon-high": true,
      "gemini-4-argon-low": true,
      "gemini-4-argon-medium": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "gemini-4-argon-high",
        "low": "gemini-4-argon-low",
        "medium": "gemini-4-argon-medium"
      }
    },
    "requestModelId": "gemini-4-argon-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gemini-4-carbon",
    "name": "Gemini 4 Carbon",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gemini-4-carbon-high": false,
      "gemini-4-carbon-low": false,
      "gemini-4-carbon-medium": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "gemini-4-carbon-high",
        "low": "gemini-4-carbon-low",
        "medium": "gemini-4-carbon-medium"
      }
    },
    "requestModelId": "gemini-4-carbon-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gemini-4-carbon-1m",
    "name": "Gemini 4 Carbon 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gemini-4-carbon-high": true,
      "gemini-4-carbon-low": true,
      "gemini-4-carbon-medium": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "gemini-4-carbon-high",
        "low": "gemini-4-carbon-low",
        "medium": "gemini-4-carbon-medium"
      }
    },
    "requestModelId": "gemini-4-carbon-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gemini-4-hydrogen",
    "name": "Gemini 4 Hydrogen",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.075,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gemini-4-hydrogen-high": false,
      "gemini-4-hydrogen-low": false,
      "gemini-4-hydrogen-medium": false,
      "gemini-4-hydrogen-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "gemini-4-hydrogen-high",
        "low": "gemini-4-hydrogen-low",
        "medium": "gemini-4-hydrogen-medium",
        "xhigh": "gemini-4-hydrogen-xhigh"
      }
    },
    "requestModelId": "gemini-4-hydrogen-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gemini-4-hydrogen-1m",
    "name": "Gemini 4 Hydrogen 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.075,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gemini-4-hydrogen-high": true,
      "gemini-4-hydrogen-low": true,
      "gemini-4-hydrogen-medium": true,
      "gemini-4-hydrogen-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "gemini-4-hydrogen-high",
        "low": "gemini-4-hydrogen-low",
        "medium": "gemini-4-hydrogen-medium",
        "xhigh": "gemini-4-hydrogen-xhigh"
      }
    },
    "requestModelId": "gemini-4-hydrogen-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gemini-4-neon",
    "name": "Gemini 4 Neon",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 3,
      "output": 15,
      "cacheRead": 0.15,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gemini-4-neon-high": false,
      "gemini-4-neon-low": false,
      "gemini-4-neon-medium": false,
      "gemini-4-neon-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "gemini-4-neon-high",
        "low": "gemini-4-neon-low",
        "medium": "gemini-4-neon-medium",
        "xhigh": "gemini-4-neon-xhigh"
      }
    },
    "requestModelId": "gemini-4-neon-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gemini-4-neon-1m",
    "name": "Gemini 4 Neon 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 3,
      "output": 15,
      "cacheRead": 0.15,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gemini-4-neon-high": true,
      "gemini-4-neon-low": true,
      "gemini-4-neon-medium": true,
      "gemini-4-neon-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "gemini-4-neon-high",
        "low": "gemini-4-neon-low",
        "medium": "gemini-4-neon-medium",
        "xhigh": "gemini-4-neon-xhigh"
      }
    },
    "requestModelId": "gemini-4-neon-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "glm-5.2",
    "name": "GLM-5.2",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text"
    ],
    "cost": {
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "glm-5.2-high": false,
      "glm-5.2-max": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "high",
        "max"
      ],
      "effortRouting": {
        "high": "glm-5.2-high",
        "max": "glm-5.2-max"
      }
    },
    "requestModelId": "glm-5.2-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "glm-5p3",
    "name": "GLM 5.3",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "glm-5p3-high": false,
      "glm-5p3-low": false,
      "glm-5p3-max": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "high",
        "max"
      ],
      "effortRouting": {
        "high": "glm-5p3-high",
        "low": "glm-5p3-low",
        "max": "glm-5p3-max"
      }
    },
    "requestModelId": "glm-5p3-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "glm-5p3-flash",
    "name": "GLM 5.3 Flash",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.15,
      "output": 0.5,
      "cacheRead": 0.029,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "glm-5p3-flash-high": false,
      "glm-5p3-flash-low": false,
      "glm-5p3-flash-max": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "high",
        "max"
      ],
      "effortRouting": {
        "high": "glm-5p3-flash-high",
        "low": "glm-5p3-flash-low",
        "max": "glm-5p3-flash-max"
      }
    },
    "requestModelId": "glm-5p3-flash-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5-mini",
    "name": "GPT-5 Mini",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.25,
      "output": 2,
      "cacheRead": 0.025,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-5-mini": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.1",
    "name": "GPT-5.1",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-5.1": false,
      "gpt-5.1-high": false,
      "gpt-5.1-low": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high"
      ],
      "effortRouting": {
        "high": "gpt-5.1-high",
        "low": "gpt-5.1-low",
        "medium": "gpt-5.1"
      }
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.1-codex-max",
    "name": "GPT-5.1 Codex Max",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 128000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "cacheWrite": 0
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.1-codex-max-high",
    "name": "GPT-5.1 Codex Max High",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 128000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "cacheWrite": 0
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.1-codex-mini",
    "name": "GPT-5.1 Codex Mini",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 128000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.25,
      "output": 2,
      "cacheRead": 0.025,
      "cacheWrite": 0
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "medium",
        "high"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.2",
    "name": "GPT-5.2",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 128000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-5.2": false,
      "gpt-5.2-high": false,
      "gpt-5.2-low": false,
      "gpt-5.2-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "gpt-5.2-high",
        "low": "gpt-5.2-low",
        "medium": "gpt-5.2",
        "xhigh": "gpt-5.2-xhigh"
      }
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.2-codex",
    "name": "GPT-5.2 Codex",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 128000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.2-codex-fast",
    "name": "GPT-5.2 Codex Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.2-codex-high",
    "name": "GPT-5.2 Codex High",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.2-codex-high-fast",
    "name": "GPT-5.2 Codex High Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.2-codex-low",
    "name": "GPT-5.2 Codex Low",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.2-codex-low-fast",
    "name": "GPT-5.2 Codex Low Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.2-codex-xhigh",
    "name": "GPT-5.2 Codex Extra High",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.2-codex-xhigh-fast",
    "name": "GPT-5.2 Codex Extra High Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.2-fast",
    "name": "GPT-5.2 Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 3.5,
      "output": 28,
      "cacheRead": 0.35,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-5.2-fast": false,
      "gpt-5.2-high-fast": false,
      "gpt-5.2-low-fast": false,
      "gpt-5.2-xhigh-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "gpt-5.2-high-fast",
        "low": "gpt-5.2-low-fast",
        "medium": "gpt-5.2-fast",
        "xhigh": "gpt-5.2-xhigh-fast"
      }
    },
    "requestModelId": "gpt-5.2-high-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.2-high",
    "name": "GPT-5.2 High",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 400000,
    "maxTokens": 128000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.2-high-fast",
    "name": "GPT-5.2 High Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.2-low",
    "name": "GPT-5.2 Low",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.2-low-fast",
    "name": "GPT-5.2 Low Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.2-xhigh",
    "name": "GPT-5.2 Extra High",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.2-xhigh-fast",
    "name": "GPT-5.2 Extra High Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.3-codex",
    "name": "GPT-5.3 Codex",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 128000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-5.3-codex": false,
      "gpt-5.3-codex-high": false,
      "gpt-5.3-codex-low": false,
      "gpt-5.3-codex-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "gpt-5.3-codex-high",
        "low": "gpt-5.3-codex-low",
        "medium": "gpt-5.3-codex",
        "xhigh": "gpt-5.3-codex-xhigh"
      }
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.3-codex-fast",
    "name": "Codex 5.3 Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 3.5,
      "output": 28,
      "cacheRead": 0.35,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-5.3-codex-fast": false,
      "gpt-5.3-codex-high-fast": false,
      "gpt-5.3-codex-low-fast": false,
      "gpt-5.3-codex-xhigh-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "gpt-5.3-codex-high-fast",
        "low": "gpt-5.3-codex-low-fast",
        "medium": "gpt-5.3-codex-fast",
        "xhigh": "gpt-5.3-codex-xhigh-fast"
      }
    },
    "requestModelId": "gpt-5.3-codex-high-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.3-codex-spark-preview",
    "name": "GPT-5.3 Codex Spark",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 200000,
    "maxTokens": 64000,
    "input": [
      "text"
    ],
    "cost": {
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "cacheWrite": 0
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.4",
    "name": "GPT-5.4",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2.5,
      "output": 15,
      "cacheRead": 0.25,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-5.4-high": false,
      "gpt-5.4-low": false,
      "gpt-5.4-medium": false,
      "gpt-5.4-none": false,
      "gpt-5.4-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "gpt-5.4-high",
        "low": "gpt-5.4-low",
        "medium": "gpt-5.4-medium",
        "off": "gpt-5.4-none",
        "xhigh": "gpt-5.4-xhigh"
      }
    },
    "requestModelId": "gpt-5.4-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.4-1m",
    "name": "GPT-5.4 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2.5,
      "output": 15,
      "cacheRead": 0.25,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-5.4-high": true,
      "gpt-5.4-low": true,
      "gpt-5.4-medium": true,
      "gpt-5.4-none": true,
      "gpt-5.4-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "gpt-5.4-high",
        "low": "gpt-5.4-low",
        "medium": "gpt-5.4-medium",
        "off": "gpt-5.4-none",
        "xhigh": "gpt-5.4-xhigh"
      }
    },
    "requestModelId": "gpt-5.4-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.4-fast",
    "name": "GPT-5.4 Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 30,
      "cacheRead": 0.5,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-5.4-high-fast": false,
      "gpt-5.4-low-fast": false,
      "gpt-5.4-medium-fast": false,
      "gpt-5.4-none-fast": false,
      "gpt-5.4-xhigh-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "gpt-5.4-high-fast",
        "low": "gpt-5.4-low-fast",
        "medium": "gpt-5.4-medium-fast",
        "off": "gpt-5.4-none-fast",
        "xhigh": "gpt-5.4-xhigh-fast"
      }
    },
    "requestModelId": "gpt-5.4-none-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.4-mini",
    "name": "GPT-5.4 mini",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.75,
      "output": 4.5,
      "cacheRead": 0.075,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-5.4-mini-high": false,
      "gpt-5.4-mini-low": false,
      "gpt-5.4-mini-medium": false,
      "gpt-5.4-mini-none": false,
      "gpt-5.4-mini-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "gpt-5.4-mini-high",
        "low": "gpt-5.4-mini-low",
        "medium": "gpt-5.4-mini-medium",
        "off": "gpt-5.4-mini-none",
        "xhigh": "gpt-5.4-mini-xhigh"
      }
    },
    "requestModelId": "gpt-5.4-mini-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.4-nano",
    "name": "GPT-5.4 nano",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.2,
      "output": 1.25,
      "cacheRead": 0.02,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-5.4-nano-high": false,
      "gpt-5.4-nano-low": false,
      "gpt-5.4-nano-medium": false,
      "gpt-5.4-nano-none": false,
      "gpt-5.4-nano-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "gpt-5.4-nano-high",
        "low": "gpt-5.4-nano-low",
        "medium": "gpt-5.4-nano-medium",
        "off": "gpt-5.4-nano-none",
        "xhigh": "gpt-5.4-nano-xhigh"
      }
    },
    "requestModelId": "gpt-5.4-nano-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.5",
    "name": "GPT-5.5",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 30,
      "cacheRead": 0.5,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-5.5-extra-high": false,
      "gpt-5.5-high": false,
      "gpt-5.5-low": false,
      "gpt-5.5-medium": false,
      "gpt-5.5-none": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "gpt-5.5-high",
        "low": "gpt-5.5-low",
        "medium": "gpt-5.5-medium",
        "off": "gpt-5.5-none",
        "xhigh": "gpt-5.5-extra-high"
      }
    },
    "requestModelId": "gpt-5.5-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.5-1m",
    "name": "GPT-5.5 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 5,
      "output": 30,
      "cacheRead": 0.5,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-5.5-extra-high": true,
      "gpt-5.5-high": true,
      "gpt-5.5-low": true,
      "gpt-5.5-medium": true,
      "gpt-5.5-none": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "gpt-5.5-high",
        "low": "gpt-5.5-low",
        "medium": "gpt-5.5-medium",
        "off": "gpt-5.5-none",
        "xhigh": "gpt-5.5-extra-high"
      }
    },
    "requestModelId": "gpt-5.5-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.5-fast",
    "name": "GPT-5.5 Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 12.5,
      "output": 75,
      "cacheRead": 1.25,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-5.5-extra-high-fast": false,
      "gpt-5.5-high-fast": false,
      "gpt-5.5-low-fast": false,
      "gpt-5.5-medium-fast": false,
      "gpt-5.5-none-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "gpt-5.5-high-fast",
        "low": "gpt-5.5-low-fast",
        "medium": "gpt-5.5-medium-fast",
        "off": "gpt-5.5-none-fast",
        "xhigh": "gpt-5.5-extra-high-fast"
      }
    },
    "requestModelId": "gpt-5.5-none-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.6-luna",
    "name": "GPT-5.6 Luna",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.2,
      "output": 1.2,
      "cacheRead": 0.02,
      "cacheWrite": 0.25
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-5.6-luna-high": false,
      "gpt-5.6-luna-low": false,
      "gpt-5.6-luna-max": false,
      "gpt-5.6-luna-medium": false,
      "gpt-5.6-luna-none": false,
      "gpt-5.6-luna-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-5.6-luna-high",
        "low": "gpt-5.6-luna-low",
        "max": "gpt-5.6-luna-max",
        "medium": "gpt-5.6-luna-medium",
        "off": "gpt-5.6-luna-none",
        "xhigh": "gpt-5.6-luna-xhigh"
      }
    },
    "requestModelId": "gpt-5.6-luna-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.6-luna-1m",
    "name": "GPT-5.6 Luna 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.2,
      "output": 1.2,
      "cacheRead": 0.02,
      "cacheWrite": 0.25
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-5.6-luna-high": true,
      "gpt-5.6-luna-low": true,
      "gpt-5.6-luna-max": true,
      "gpt-5.6-luna-medium": true,
      "gpt-5.6-luna-none": true,
      "gpt-5.6-luna-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-5.6-luna-high",
        "low": "gpt-5.6-luna-low",
        "max": "gpt-5.6-luna-max",
        "medium": "gpt-5.6-luna-medium",
        "off": "gpt-5.6-luna-none",
        "xhigh": "gpt-5.6-luna-xhigh"
      }
    },
    "requestModelId": "gpt-5.6-luna-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.6-luna-1m-fast",
    "name": "GPT-5.6 Luna 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.4,
      "output": 2.4,
      "cacheRead": 0.04,
      "cacheWrite": 0.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-5.6-luna-high-fast": true,
      "gpt-5.6-luna-low-fast": true,
      "gpt-5.6-luna-max-fast": true,
      "gpt-5.6-luna-medium-fast": true,
      "gpt-5.6-luna-none-fast": true,
      "gpt-5.6-luna-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-5.6-luna-high-fast",
        "low": "gpt-5.6-luna-low-fast",
        "max": "gpt-5.6-luna-max-fast",
        "medium": "gpt-5.6-luna-medium-fast",
        "off": "gpt-5.6-luna-none-fast",
        "xhigh": "gpt-5.6-luna-xhigh-fast"
      }
    },
    "requestModelId": "gpt-5.6-luna-none-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.6-luna-fast",
    "name": "GPT-5.6 Luna Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.4,
      "output": 2.4,
      "cacheRead": 0.04,
      "cacheWrite": 0.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-5.6-luna-high-fast": false,
      "gpt-5.6-luna-low-fast": false,
      "gpt-5.6-luna-max-fast": false,
      "gpt-5.6-luna-medium-fast": false,
      "gpt-5.6-luna-none-fast": false,
      "gpt-5.6-luna-xhigh-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-5.6-luna-high-fast",
        "low": "gpt-5.6-luna-low-fast",
        "max": "gpt-5.6-luna-max-fast",
        "medium": "gpt-5.6-luna-medium-fast",
        "off": "gpt-5.6-luna-none-fast",
        "xhigh": "gpt-5.6-luna-xhigh-fast"
      }
    },
    "requestModelId": "gpt-5.6-luna-none-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.6-sol",
    "name": "GPT-5.6 Sol",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 4,
      "output": 20,
      "cacheRead": 0.4,
      "cacheWrite": 5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-5.6-sol-high": false,
      "gpt-5.6-sol-low": false,
      "gpt-5.6-sol-max": false,
      "gpt-5.6-sol-medium": false,
      "gpt-5.6-sol-none": false,
      "gpt-5.6-sol-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-5.6-sol-high",
        "low": "gpt-5.6-sol-low",
        "max": "gpt-5.6-sol-max",
        "medium": "gpt-5.6-sol-medium",
        "off": "gpt-5.6-sol-none",
        "xhigh": "gpt-5.6-sol-xhigh"
      }
    },
    "requestModelId": "gpt-5.6-sol-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.6-sol-1m",
    "name": "GPT-5.6 Sol 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 4,
      "output": 20,
      "cacheRead": 0.4,
      "cacheWrite": 5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-5.6-sol-high": true,
      "gpt-5.6-sol-low": true,
      "gpt-5.6-sol-max": true,
      "gpt-5.6-sol-medium": true,
      "gpt-5.6-sol-none": true,
      "gpt-5.6-sol-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-5.6-sol-high",
        "low": "gpt-5.6-sol-low",
        "max": "gpt-5.6-sol-max",
        "medium": "gpt-5.6-sol-medium",
        "off": "gpt-5.6-sol-none",
        "xhigh": "gpt-5.6-sol-xhigh"
      }
    },
    "requestModelId": "gpt-5.6-sol-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.6-sol-1m-fast",
    "name": "GPT-5.6 Sol 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 8,
      "output": 40,
      "cacheRead": 0.8,
      "cacheWrite": 10
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-5.6-sol-high-fast": true,
      "gpt-5.6-sol-low-fast": true,
      "gpt-5.6-sol-max-fast": true,
      "gpt-5.6-sol-medium-fast": true,
      "gpt-5.6-sol-none-fast": true,
      "gpt-5.6-sol-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-5.6-sol-high-fast",
        "low": "gpt-5.6-sol-low-fast",
        "max": "gpt-5.6-sol-max-fast",
        "medium": "gpt-5.6-sol-medium-fast",
        "off": "gpt-5.6-sol-none-fast",
        "xhigh": "gpt-5.6-sol-xhigh-fast"
      }
    },
    "requestModelId": "gpt-5.6-sol-none-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.6-sol-fast",
    "name": "GPT-5.6 Sol Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 8,
      "output": 40,
      "cacheRead": 0.8,
      "cacheWrite": 10
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-5.6-sol-high-fast": false,
      "gpt-5.6-sol-low-fast": false,
      "gpt-5.6-sol-max-fast": false,
      "gpt-5.6-sol-medium-fast": false,
      "gpt-5.6-sol-none-fast": false,
      "gpt-5.6-sol-xhigh-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-5.6-sol-high-fast",
        "low": "gpt-5.6-sol-low-fast",
        "max": "gpt-5.6-sol-max-fast",
        "medium": "gpt-5.6-sol-medium-fast",
        "off": "gpt-5.6-sol-none-fast",
        "xhigh": "gpt-5.6-sol-xhigh-fast"
      }
    },
    "requestModelId": "gpt-5.6-sol-none-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.6-terra",
    "name": "GPT-5.6 Terra",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2,
      "output": 12,
      "cacheRead": 0.2,
      "cacheWrite": 2.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-5.6-terra-high": false,
      "gpt-5.6-terra-low": false,
      "gpt-5.6-terra-max": false,
      "gpt-5.6-terra-medium": false,
      "gpt-5.6-terra-none": false,
      "gpt-5.6-terra-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-5.6-terra-high",
        "low": "gpt-5.6-terra-low",
        "max": "gpt-5.6-terra-max",
        "medium": "gpt-5.6-terra-medium",
        "off": "gpt-5.6-terra-none",
        "xhigh": "gpt-5.6-terra-xhigh"
      }
    },
    "requestModelId": "gpt-5.6-terra-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.6-terra-1m",
    "name": "GPT-5.6 Terra 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2,
      "output": 12,
      "cacheRead": 0.2,
      "cacheWrite": 2.5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-5.6-terra-high": true,
      "gpt-5.6-terra-low": true,
      "gpt-5.6-terra-max": true,
      "gpt-5.6-terra-medium": true,
      "gpt-5.6-terra-none": true,
      "gpt-5.6-terra-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-5.6-terra-high",
        "low": "gpt-5.6-terra-low",
        "max": "gpt-5.6-terra-max",
        "medium": "gpt-5.6-terra-medium",
        "off": "gpt-5.6-terra-none",
        "xhigh": "gpt-5.6-terra-xhigh"
      }
    },
    "requestModelId": "gpt-5.6-terra-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.6-terra-1m-fast",
    "name": "GPT-5.6 Terra 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 4,
      "output": 24,
      "cacheRead": 0.4,
      "cacheWrite": 5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-5.6-terra-high-fast": true,
      "gpt-5.6-terra-low-fast": true,
      "gpt-5.6-terra-max-fast": true,
      "gpt-5.6-terra-medium-fast": true,
      "gpt-5.6-terra-none-fast": true,
      "gpt-5.6-terra-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-5.6-terra-high-fast",
        "low": "gpt-5.6-terra-low-fast",
        "max": "gpt-5.6-terra-max-fast",
        "medium": "gpt-5.6-terra-medium-fast",
        "off": "gpt-5.6-terra-none-fast",
        "xhigh": "gpt-5.6-terra-xhigh-fast"
      }
    },
    "requestModelId": "gpt-5.6-terra-none-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-5.6-terra-fast",
    "name": "GPT-5.6 Terra Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 4,
      "output": 24,
      "cacheRead": 0.4,
      "cacheWrite": 5
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-5.6-terra-high-fast": false,
      "gpt-5.6-terra-low-fast": false,
      "gpt-5.6-terra-max-fast": false,
      "gpt-5.6-terra-medium-fast": false,
      "gpt-5.6-terra-none-fast": false,
      "gpt-5.6-terra-xhigh-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-5.6-terra-high-fast",
        "low": "gpt-5.6-terra-low-fast",
        "max": "gpt-5.6-terra-max-fast",
        "medium": "gpt-5.6-terra-medium-fast",
        "off": "gpt-5.6-terra-none-fast",
        "xhigh": "gpt-5.6-terra-xhigh-fast"
      }
    },
    "requestModelId": "gpt-5.6-terra-none-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6-astra",
    "name": "GPT-6 Astra",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-6-astra-high": false,
      "gpt-6-astra-low": false,
      "gpt-6-astra-max": false,
      "gpt-6-astra-medium": false,
      "gpt-6-astra-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6-astra-high",
        "low": "gpt-6-astra-low",
        "max": "gpt-6-astra-max",
        "medium": "gpt-6-astra-medium",
        "xhigh": "gpt-6-astra-xhigh"
      }
    },
    "requestModelId": "gpt-6-astra-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6-astra-1m",
    "name": "GPT-6 Astra 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-6-astra-high": true,
      "gpt-6-astra-low": true,
      "gpt-6-astra-max": true,
      "gpt-6-astra-medium": true,
      "gpt-6-astra-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6-astra-high",
        "low": "gpt-6-astra-low",
        "max": "gpt-6-astra-max",
        "medium": "gpt-6-astra-medium",
        "xhigh": "gpt-6-astra-xhigh"
      }
    },
    "requestModelId": "gpt-6-astra-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6-astra-1m-fast",
    "name": "GPT-6 Astra 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-6-astra-high-fast": true,
      "gpt-6-astra-low-fast": true,
      "gpt-6-astra-max-fast": true,
      "gpt-6-astra-medium-fast": true,
      "gpt-6-astra-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6-astra-high-fast",
        "low": "gpt-6-astra-low-fast",
        "max": "gpt-6-astra-max-fast",
        "medium": "gpt-6-astra-medium-fast",
        "xhigh": "gpt-6-astra-xhigh-fast"
      }
    },
    "requestModelId": "gpt-6-astra-low-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6-astra-fast",
    "name": "GPT-6 Astra Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-6-astra-high-fast": false,
      "gpt-6-astra-low-fast": false,
      "gpt-6-astra-max-fast": false,
      "gpt-6-astra-medium-fast": false,
      "gpt-6-astra-xhigh-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6-astra-high-fast",
        "low": "gpt-6-astra-low-fast",
        "max": "gpt-6-astra-max-fast",
        "medium": "gpt-6-astra-medium-fast",
        "xhigh": "gpt-6-astra-xhigh-fast"
      }
    },
    "requestModelId": "gpt-6-astra-low-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6-luna",
    "name": "GPT-6 Luna",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-6-luna-high": false,
      "gpt-6-luna-low": false,
      "gpt-6-luna-max": false,
      "gpt-6-luna-medium": false,
      "gpt-6-luna-none": false,
      "gpt-6-luna-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6-luna-high",
        "low": "gpt-6-luna-low",
        "max": "gpt-6-luna-max",
        "medium": "gpt-6-luna-medium",
        "off": "gpt-6-luna-none",
        "xhigh": "gpt-6-luna-xhigh"
      }
    },
    "requestModelId": "gpt-6-luna-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6-luna-1m",
    "name": "GPT-6 Luna 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-6-luna-high": true,
      "gpt-6-luna-low": true,
      "gpt-6-luna-max": true,
      "gpt-6-luna-medium": true,
      "gpt-6-luna-none": true,
      "gpt-6-luna-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6-luna-high",
        "low": "gpt-6-luna-low",
        "max": "gpt-6-luna-max",
        "medium": "gpt-6-luna-medium",
        "off": "gpt-6-luna-none",
        "xhigh": "gpt-6-luna-xhigh"
      }
    },
    "requestModelId": "gpt-6-luna-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6-luna-1m-fast",
    "name": "GPT-6 Luna 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-6-luna-high-fast": true,
      "gpt-6-luna-low-fast": true,
      "gpt-6-luna-max-fast": true,
      "gpt-6-luna-medium-fast": true,
      "gpt-6-luna-none-fast": true,
      "gpt-6-luna-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6-luna-high-fast",
        "low": "gpt-6-luna-low-fast",
        "max": "gpt-6-luna-max-fast",
        "medium": "gpt-6-luna-medium-fast",
        "off": "gpt-6-luna-none-fast",
        "xhigh": "gpt-6-luna-xhigh-fast"
      }
    },
    "requestModelId": "gpt-6-luna-none-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6-luna-fast",
    "name": "GPT-6 Luna Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-6-luna-high-fast": false,
      "gpt-6-luna-low-fast": false,
      "gpt-6-luna-max-fast": false,
      "gpt-6-luna-medium-fast": false,
      "gpt-6-luna-none-fast": false,
      "gpt-6-luna-xhigh-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6-luna-high-fast",
        "low": "gpt-6-luna-low-fast",
        "max": "gpt-6-luna-max-fast",
        "medium": "gpt-6-luna-medium-fast",
        "off": "gpt-6-luna-none-fast",
        "xhigh": "gpt-6-luna-xhigh-fast"
      }
    },
    "requestModelId": "gpt-6-luna-none-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6-sol",
    "name": "GPT-6 Sol",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-6-sol-high": false,
      "gpt-6-sol-low": false,
      "gpt-6-sol-max": false,
      "gpt-6-sol-medium": false,
      "gpt-6-sol-none": false,
      "gpt-6-sol-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6-sol-high",
        "low": "gpt-6-sol-low",
        "max": "gpt-6-sol-max",
        "medium": "gpt-6-sol-medium",
        "off": "gpt-6-sol-none",
        "xhigh": "gpt-6-sol-xhigh"
      }
    },
    "requestModelId": "gpt-6-sol-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6-sol-1m",
    "name": "GPT-6 Sol 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-6-sol-high": true,
      "gpt-6-sol-low": true,
      "gpt-6-sol-max": true,
      "gpt-6-sol-medium": true,
      "gpt-6-sol-none": true,
      "gpt-6-sol-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6-sol-high",
        "low": "gpt-6-sol-low",
        "max": "gpt-6-sol-max",
        "medium": "gpt-6-sol-medium",
        "off": "gpt-6-sol-none",
        "xhigh": "gpt-6-sol-xhigh"
      }
    },
    "requestModelId": "gpt-6-sol-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6-sol-1m-fast",
    "name": "GPT-6 Sol 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-6-sol-high-fast": true,
      "gpt-6-sol-low-fast": true,
      "gpt-6-sol-max-fast": true,
      "gpt-6-sol-medium-fast": true,
      "gpt-6-sol-none-fast": true,
      "gpt-6-sol-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6-sol-high-fast",
        "low": "gpt-6-sol-low-fast",
        "max": "gpt-6-sol-max-fast",
        "medium": "gpt-6-sol-medium-fast",
        "off": "gpt-6-sol-none-fast",
        "xhigh": "gpt-6-sol-xhigh-fast"
      }
    },
    "requestModelId": "gpt-6-sol-none-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6-sol-fast",
    "name": "GPT-6 Sol Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-6-sol-high-fast": false,
      "gpt-6-sol-low-fast": false,
      "gpt-6-sol-max-fast": false,
      "gpt-6-sol-medium-fast": false,
      "gpt-6-sol-none-fast": false,
      "gpt-6-sol-xhigh-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6-sol-high-fast",
        "low": "gpt-6-sol-low-fast",
        "max": "gpt-6-sol-max-fast",
        "medium": "gpt-6-sol-medium-fast",
        "off": "gpt-6-sol-none-fast",
        "xhigh": "gpt-6-sol-xhigh-fast"
      }
    },
    "requestModelId": "gpt-6-sol-none-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.1-sol",
    "name": "GPT-6.1 Sol",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-6.1-sol-high": false,
      "gpt-6.1-sol-low": false,
      "gpt-6.1-sol-max": false,
      "gpt-6.1-sol-medium": false,
      "gpt-6.1-sol-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.1-sol-high",
        "low": "gpt-6.1-sol-low",
        "max": "gpt-6.1-sol-max",
        "medium": "gpt-6.1-sol-medium",
        "xhigh": "gpt-6.1-sol-xhigh"
      }
    },
    "requestModelId": "gpt-6.1-sol-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.1-sol-1m",
    "name": "GPT-6.1 Sol 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-6.1-sol-high": true,
      "gpt-6.1-sol-low": true,
      "gpt-6.1-sol-max": true,
      "gpt-6.1-sol-medium": true,
      "gpt-6.1-sol-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.1-sol-high",
        "low": "gpt-6.1-sol-low",
        "max": "gpt-6.1-sol-max",
        "medium": "gpt-6.1-sol-medium",
        "xhigh": "gpt-6.1-sol-xhigh"
      }
    },
    "requestModelId": "gpt-6.1-sol-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.1-sol-1m-fast",
    "name": "GPT-6.1 Sol 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-6.1-sol-high-fast": true,
      "gpt-6.1-sol-low-fast": true,
      "gpt-6.1-sol-max-fast": true,
      "gpt-6.1-sol-medium-fast": true,
      "gpt-6.1-sol-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.1-sol-high-fast",
        "low": "gpt-6.1-sol-low-fast",
        "max": "gpt-6.1-sol-max-fast",
        "medium": "gpt-6.1-sol-medium-fast",
        "xhigh": "gpt-6.1-sol-xhigh-fast"
      }
    },
    "requestModelId": "gpt-6.1-sol-low-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.1-sol-fast",
    "name": "GPT-6.1 Sol Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-6.1-sol-high-fast": false,
      "gpt-6.1-sol-low-fast": false,
      "gpt-6.1-sol-max-fast": false,
      "gpt-6.1-sol-medium-fast": false,
      "gpt-6.1-sol-xhigh-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.1-sol-high-fast",
        "low": "gpt-6.1-sol-low-fast",
        "max": "gpt-6.1-sol-max-fast",
        "medium": "gpt-6.1-sol-medium-fast",
        "xhigh": "gpt-6.1-sol-xhigh-fast"
      }
    },
    "requestModelId": "gpt-6.1-sol-low-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.1-terra",
    "name": "GPT-6.1 Terra",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-6.1-terra-high": false,
      "gpt-6.1-terra-low": false,
      "gpt-6.1-terra-max": false,
      "gpt-6.1-terra-medium": false,
      "gpt-6.1-terra-none": false,
      "gpt-6.1-terra-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.1-terra-high",
        "low": "gpt-6.1-terra-low",
        "max": "gpt-6.1-terra-max",
        "medium": "gpt-6.1-terra-medium",
        "off": "gpt-6.1-terra-none",
        "xhigh": "gpt-6.1-terra-xhigh"
      }
    },
    "requestModelId": "gpt-6.1-terra-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.1-terra-1m",
    "name": "GPT-6.1 Terra 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-6.1-terra-high": true,
      "gpt-6.1-terra-low": true,
      "gpt-6.1-terra-max": true,
      "gpt-6.1-terra-medium": true,
      "gpt-6.1-terra-none": true,
      "gpt-6.1-terra-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.1-terra-high",
        "low": "gpt-6.1-terra-low",
        "max": "gpt-6.1-terra-max",
        "medium": "gpt-6.1-terra-medium",
        "off": "gpt-6.1-terra-none",
        "xhigh": "gpt-6.1-terra-xhigh"
      }
    },
    "requestModelId": "gpt-6.1-terra-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.1-terra-1m-fast",
    "name": "GPT-6.1 Terra 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-6.1-terra-high-fast": true,
      "gpt-6.1-terra-low-fast": true,
      "gpt-6.1-terra-max-fast": true,
      "gpt-6.1-terra-medium-fast": true,
      "gpt-6.1-terra-none-fast": true,
      "gpt-6.1-terra-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.1-terra-high-fast",
        "low": "gpt-6.1-terra-low-fast",
        "max": "gpt-6.1-terra-max-fast",
        "medium": "gpt-6.1-terra-medium-fast",
        "off": "gpt-6.1-terra-none-fast",
        "xhigh": "gpt-6.1-terra-xhigh-fast"
      }
    },
    "requestModelId": "gpt-6.1-terra-none-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.1-terra-fast",
    "name": "GPT-6.1 Terra Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-6.1-terra-high-fast": false,
      "gpt-6.1-terra-low-fast": false,
      "gpt-6.1-terra-max-fast": false,
      "gpt-6.1-terra-medium-fast": false,
      "gpt-6.1-terra-none-fast": false,
      "gpt-6.1-terra-xhigh-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.1-terra-high-fast",
        "low": "gpt-6.1-terra-low-fast",
        "max": "gpt-6.1-terra-max-fast",
        "medium": "gpt-6.1-terra-medium-fast",
        "off": "gpt-6.1-terra-none-fast",
        "xhigh": "gpt-6.1-terra-xhigh-fast"
      }
    },
    "requestModelId": "gpt-6.1-terra-none-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.2-astra",
    "name": "GPT-6.2 Astra",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-6.2-astra-high": false,
      "gpt-6.2-astra-low": false,
      "gpt-6.2-astra-max": false,
      "gpt-6.2-astra-medium": false,
      "gpt-6.2-astra-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.2-astra-high",
        "low": "gpt-6.2-astra-low",
        "max": "gpt-6.2-astra-max",
        "medium": "gpt-6.2-astra-medium",
        "xhigh": "gpt-6.2-astra-xhigh"
      }
    },
    "requestModelId": "gpt-6.2-astra-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.2-astra-1m",
    "name": "GPT-6.2 Astra 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-6.2-astra-high": true,
      "gpt-6.2-astra-low": true,
      "gpt-6.2-astra-max": true,
      "gpt-6.2-astra-medium": true,
      "gpt-6.2-astra-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.2-astra-high",
        "low": "gpt-6.2-astra-low",
        "max": "gpt-6.2-astra-max",
        "medium": "gpt-6.2-astra-medium",
        "xhigh": "gpt-6.2-astra-xhigh"
      }
    },
    "requestModelId": "gpt-6.2-astra-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.2-astra-1m-fast",
    "name": "GPT-6.2 Astra 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-6.2-astra-high-fast": true,
      "gpt-6.2-astra-low-fast": true,
      "gpt-6.2-astra-max-fast": true,
      "gpt-6.2-astra-medium-fast": true,
      "gpt-6.2-astra-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.2-astra-high-fast",
        "low": "gpt-6.2-astra-low-fast",
        "max": "gpt-6.2-astra-max-fast",
        "medium": "gpt-6.2-astra-medium-fast",
        "xhigh": "gpt-6.2-astra-xhigh-fast"
      }
    },
    "requestModelId": "gpt-6.2-astra-low-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.2-astra-fast",
    "name": "GPT-6.2 Astra Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-6.2-astra-high-fast": false,
      "gpt-6.2-astra-low-fast": false,
      "gpt-6.2-astra-max-fast": false,
      "gpt-6.2-astra-medium-fast": false,
      "gpt-6.2-astra-xhigh-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.2-astra-high-fast",
        "low": "gpt-6.2-astra-low-fast",
        "max": "gpt-6.2-astra-max-fast",
        "medium": "gpt-6.2-astra-medium-fast",
        "xhigh": "gpt-6.2-astra-xhigh-fast"
      }
    },
    "requestModelId": "gpt-6.2-astra-low-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.2-sol",
    "name": "GPT-6.2 Sol",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-6.2-sol-high": false,
      "gpt-6.2-sol-low": false,
      "gpt-6.2-sol-max": false,
      "gpt-6.2-sol-medium": false,
      "gpt-6.2-sol-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.2-sol-high",
        "low": "gpt-6.2-sol-low",
        "max": "gpt-6.2-sol-max",
        "medium": "gpt-6.2-sol-medium",
        "xhigh": "gpt-6.2-sol-xhigh"
      }
    },
    "requestModelId": "gpt-6.2-sol-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.2-sol-1m",
    "name": "GPT-6.2 Sol 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-6.2-sol-high": true,
      "gpt-6.2-sol-low": true,
      "gpt-6.2-sol-max": true,
      "gpt-6.2-sol-medium": true,
      "gpt-6.2-sol-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.2-sol-high",
        "low": "gpt-6.2-sol-low",
        "max": "gpt-6.2-sol-max",
        "medium": "gpt-6.2-sol-medium",
        "xhigh": "gpt-6.2-sol-xhigh"
      }
    },
    "requestModelId": "gpt-6.2-sol-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.2-sol-1m-fast",
    "name": "GPT-6.2 Sol 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-6.2-sol-high-fast": true,
      "gpt-6.2-sol-low-fast": true,
      "gpt-6.2-sol-max-fast": true,
      "gpt-6.2-sol-medium-fast": true,
      "gpt-6.2-sol-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.2-sol-high-fast",
        "low": "gpt-6.2-sol-low-fast",
        "max": "gpt-6.2-sol-max-fast",
        "medium": "gpt-6.2-sol-medium-fast",
        "xhigh": "gpt-6.2-sol-xhigh-fast"
      }
    },
    "requestModelId": "gpt-6.2-sol-low-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.2-sol-fast",
    "name": "GPT-6.2 Sol Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-6.2-sol-high-fast": false,
      "gpt-6.2-sol-low-fast": false,
      "gpt-6.2-sol-max-fast": false,
      "gpt-6.2-sol-medium-fast": false,
      "gpt-6.2-sol-xhigh-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.2-sol-high-fast",
        "low": "gpt-6.2-sol-low-fast",
        "max": "gpt-6.2-sol-max-fast",
        "medium": "gpt-6.2-sol-medium-fast",
        "xhigh": "gpt-6.2-sol-xhigh-fast"
      }
    },
    "requestModelId": "gpt-6.2-sol-low-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.3-astra",
    "name": "GPT-6.3 Astra",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-6.3-astra-high": false,
      "gpt-6.3-astra-low": false,
      "gpt-6.3-astra-max": false,
      "gpt-6.3-astra-medium": false,
      "gpt-6.3-astra-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.3-astra-high",
        "low": "gpt-6.3-astra-low",
        "max": "gpt-6.3-astra-max",
        "medium": "gpt-6.3-astra-medium",
        "xhigh": "gpt-6.3-astra-xhigh"
      }
    },
    "requestModelId": "gpt-6.3-astra-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.3-astra-1m",
    "name": "GPT-6.3 Astra 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-6.3-astra-high": true,
      "gpt-6.3-astra-low": true,
      "gpt-6.3-astra-max": true,
      "gpt-6.3-astra-medium": true,
      "gpt-6.3-astra-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.3-astra-high",
        "low": "gpt-6.3-astra-low",
        "max": "gpt-6.3-astra-max",
        "medium": "gpt-6.3-astra-medium",
        "xhigh": "gpt-6.3-astra-xhigh"
      }
    },
    "requestModelId": "gpt-6.3-astra-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.3-astra-1m-fast",
    "name": "GPT-6.3 Astra 1M Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "gpt-6.3-astra-high-fast": true,
      "gpt-6.3-astra-low-fast": true,
      "gpt-6.3-astra-max-fast": true,
      "gpt-6.3-astra-medium-fast": true,
      "gpt-6.3-astra-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.3-astra-high-fast",
        "low": "gpt-6.3-astra-low-fast",
        "max": "gpt-6.3-astra-max-fast",
        "medium": "gpt-6.3-astra-medium-fast",
        "xhigh": "gpt-6.3-astra-xhigh-fast"
      }
    },
    "requestModelId": "gpt-6.3-astra-low-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "gpt-6.3-astra-fast",
    "name": "GPT-6.3 Astra Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 272000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "gpt-6.3-astra-high-fast": false,
      "gpt-6.3-astra-low-fast": false,
      "gpt-6.3-astra-max-fast": false,
      "gpt-6.3-astra-medium-fast": false,
      "gpt-6.3-astra-xhigh-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "gpt-6.3-astra-high-fast",
        "low": "gpt-6.3-astra-low-fast",
        "max": "gpt-6.3-astra-max-fast",
        "medium": "gpt-6.3-astra-medium-fast",
        "xhigh": "gpt-6.3-astra-xhigh-fast"
      }
    },
    "requestModelId": "gpt-6.3-astra-low-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "grok-4.7",
    "name": "Grok 4.7",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 256000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 2,
      "output": 6,
      "cacheRead": 0.5,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "grok-4.7-high": false,
      "grok-4.7-low": false,
      "grok-4.7-medium": false,
      "grok-4.7-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "grok-4.7-high",
        "low": "grok-4.7-low",
        "medium": "grok-4.7-medium",
        "xhigh": "grok-4.7-xhigh"
      }
    },
    "requestModelId": "grok-4.7-medium",
    "requiresGlyphTokenization": false
  },
  {
    "id": "grok-4.7-500k",
    "name": "Grok 4.7 500k",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 500000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 4,
      "output": 12,
      "cacheRead": 1,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "grok-4.7-high": true,
      "grok-4.7-low": true,
      "grok-4.7-medium": true,
      "grok-4.7-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "grok-4.7-high",
        "low": "grok-4.7-low",
        "medium": "grok-4.7-medium",
        "xhigh": "grok-4.7-xhigh"
      }
    },
    "requestModelId": "grok-4.7-low",
    "requiresGlyphTokenization": false
  },
  {
    "id": "grok-4.7-500k-fast",
    "name": "Grok 4.7 500k Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 500000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 6,
      "output": 18,
      "cacheRead": 1.5,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "grok-4.7-high-fast": true,
      "grok-4.7-low-fast": true,
      "grok-4.7-medium-fast": true,
      "grok-4.7-xhigh-fast": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "grok-4.7-high-fast",
        "low": "grok-4.7-low-fast",
        "medium": "grok-4.7-medium-fast",
        "xhigh": "grok-4.7-xhigh-fast"
      }
    },
    "requestModelId": "grok-4.7-high-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "grok-4.7-fast",
    "name": "Grok 4.7 Fast",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 256000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 4,
      "output": 12,
      "cacheRead": 1,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "grok-4.7-high-fast": false,
      "grok-4.7-low-fast": false,
      "grok-4.7-medium-fast": false,
      "grok-4.7-xhigh-fast": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "medium",
        "high",
        "xhigh"
      ],
      "effortRouting": {
        "high": "grok-4.7-high-fast",
        "low": "grok-4.7-low-fast",
        "medium": "grok-4.7-medium-fast",
        "xhigh": "grok-4.7-xhigh-fast"
      }
    },
    "requestModelId": "grok-4.7-medium-fast",
    "requiresGlyphTokenization": false
  },
  {
    "id": "grok-code-fast-1",
    "name": "Grok Code Fast 1",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 256000,
    "maxTokens": 10000,
    "input": [
      "text"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "kimi-k2.5",
    "name": "Kimi K2.5",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 262144,
    "maxTokens": 65536,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "kimi-k2.7-code",
    "name": "Kimi K2.7 Code",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 262000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0.95,
      "output": 4,
      "cacheRead": 0.19,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "kimi-k2.7-code": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "kimi-k3",
    "name": "Kimi K3",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1048576,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "kimi-k3-high": false,
      "kimi-k3-low": false,
      "kimi-k3-max": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "high",
        "max"
      ],
      "effortRouting": {
        "high": "kimi-k3-high",
        "low": "kimi-k3-low",
        "max": "kimi-k3-max"
      }
    },
    "requestModelId": "kimi-k3-max",
    "requiresGlyphTokenization": false
  },
  {
    "id": "kimi-k3-high",
    "name": "Kimi K3 High",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "high",
        "max"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "kimi-k3-low",
    "name": "Kimi K3 Low",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "high",
        "max"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "kimi-k3-max",
    "name": "Kimi K3",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "thinking": {
      "mode": "effort",
      "efforts": [
        "low",
        "high",
        "max"
      ]
    },
    "requiresGlyphTokenization": false
  },
  {
    "id": "muse-ember-1.1",
    "name": "Muse Ember 1.1",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "muse-ember-1.1-high": false,
      "muse-ember-1.1-low": false,
      "muse-ember-1.1-max": false,
      "muse-ember-1.1-medium": false,
      "muse-ember-1.1-minimal": false,
      "muse-ember-1.1-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "muse-ember-1.1-high",
        "low": "muse-ember-1.1-low",
        "max": "muse-ember-1.1-max",
        "medium": "muse-ember-1.1-medium",
        "minimal": "muse-ember-1.1-minimal",
        "xhigh": "muse-ember-1.1-xhigh"
      }
    },
    "requestModelId": "muse-ember-1.1-max",
    "requiresGlyphTokenization": false
  },
  {
    "id": "muse-ember-1.1-1m",
    "name": "Muse Ember 1.1 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "muse-ember-1.1-high": true,
      "muse-ember-1.1-low": true,
      "muse-ember-1.1-max": true,
      "muse-ember-1.1-medium": true,
      "muse-ember-1.1-minimal": true,
      "muse-ember-1.1-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "muse-ember-1.1-high",
        "low": "muse-ember-1.1-low",
        "max": "muse-ember-1.1-max",
        "medium": "muse-ember-1.1-medium",
        "minimal": "muse-ember-1.1-minimal",
        "xhigh": "muse-ember-1.1-xhigh"
      }
    },
    "requestModelId": "muse-ember-1.1-max",
    "requiresGlyphTokenization": false
  },
  {
    "id": "muse-spark-1.3",
    "name": "Muse Spark 1.3",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.25,
      "output": 4.25,
      "cacheRead": 0.15,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "muse-spark-1.3-high": false,
      "muse-spark-1.3-low": false,
      "muse-spark-1.3-max": false,
      "muse-spark-1.3-medium": false,
      "muse-spark-1.3-minimal": false,
      "muse-spark-1.3-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "muse-spark-1.3-high",
        "low": "muse-spark-1.3-low",
        "max": "muse-spark-1.3-max",
        "medium": "muse-spark-1.3-medium",
        "minimal": "muse-spark-1.3-minimal",
        "xhigh": "muse-spark-1.3-xhigh"
      }
    },
    "requestModelId": "muse-spark-1.3-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "muse-spark-1.3-1m",
    "name": "Muse Spark 1.3 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 1.25,
      "output": 4.25,
      "cacheRead": 0.15,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "muse-spark-1.3-high": true,
      "muse-spark-1.3-low": true,
      "muse-spark-1.3-max": true,
      "muse-spark-1.3-medium": true,
      "muse-spark-1.3-minimal": true,
      "muse-spark-1.3-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "muse-spark-1.3-high",
        "low": "muse-spark-1.3-low",
        "max": "muse-spark-1.3-max",
        "medium": "muse-spark-1.3-medium",
        "minimal": "muse-spark-1.3-minimal",
        "xhigh": "muse-spark-1.3-xhigh"
      }
    },
    "requestModelId": "muse-spark-1.3-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "muse-wonder-1.0",
    "name": "Muse Wonder",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 300000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "cacheWrite": 0
    },
    "cursorMaxMode": false,
    "cursorMaxModeRoutes": {
      "muse-wonder-1.0-high": false,
      "muse-wonder-1.0-low": false,
      "muse-wonder-1.0-max": false,
      "muse-wonder-1.0-medium": false,
      "muse-wonder-1.0-minimal": false,
      "muse-wonder-1.0-xhigh": false
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "muse-wonder-1.0-high",
        "low": "muse-wonder-1.0-low",
        "max": "muse-wonder-1.0-max",
        "medium": "muse-wonder-1.0-medium",
        "minimal": "muse-wonder-1.0-minimal",
        "xhigh": "muse-wonder-1.0-xhigh"
      }
    },
    "requestModelId": "muse-wonder-1.0-high",
    "requiresGlyphTokenization": false
  },
  {
    "id": "muse-wonder-1.0-1m",
    "name": "Muse Wonder 1M",
    "baseUrl": "https://api2.cursor.sh",
    "contextWindow": 1000000,
    "maxTokens": 64000,
    "input": [
      "text",
      "image"
    ],
    "cost": {
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "cacheWrite": 0
    },
    "cursorMaxMode": true,
    "cursorMaxModeRoutes": {
      "muse-wonder-1.0-high": true,
      "muse-wonder-1.0-low": true,
      "muse-wonder-1.0-max": true,
      "muse-wonder-1.0-medium": true,
      "muse-wonder-1.0-minimal": true,
      "muse-wonder-1.0-xhigh": true
    },
    "thinking": {
      "mode": "effort",
      "efforts": [
        "minimal",
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      "effortRouting": {
        "high": "muse-wonder-1.0-high",
        "low": "muse-wonder-1.0-low",
        "max": "muse-wonder-1.0-max",
        "medium": "muse-wonder-1.0-medium",
        "minimal": "muse-wonder-1.0-minimal",
        "xhigh": "muse-wonder-1.0-xhigh"
      }
    },
    "requestModelId": "muse-wonder-1.0-xhigh",
    "requiresGlyphTokenization": false
  },
]
