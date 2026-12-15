/**
 * Node 22 polyfill for `RegExp.escape` (ES2025 / Node 24+).
 *
 * `@oh-my-pi/pi-catalog` 19.x calls `RegExp.escape` when compiling model-family
 * templates. Bun ships it; Node 22 (still in this package's engines) does not.
 * Loaded by vitest setup for tests that import the pin or the built bundles
 * under Node; the esbuild banner in `build-omp.mjs` embeds the same polyfill
 * into every shipped omp artifact.
 *
 * Spec shape: https://tc39.es/ecma262/#sec-regexp.escape
 */

/** Escape `value` so it is matched literally when used inside a RegExp pattern. */
export function escapeRegExp(value: string): string {
  const str = String(value)
  let out = ''
  for (let i = 0; i < str.length; i++) {
    const ch = str[i]!
    const code = ch.charCodeAt(0)
    if (/[\\^$*+?.()|[\]{}]/.test(ch) || /[-,=<>#&!%:;@~'"`/]/.test(ch)) {
      out += `\\${ch}`
      continue
    }
    if (ch === '\t') {
      out += '\\t'
      continue
    }
    if (ch === '\n') {
      out += '\\n'
      continue
    }
    if (ch === '\v') {
      out += '\\v'
      continue
    }
    if (ch === '\f') {
      out += '\\f'
      continue
    }
    if (ch === '\r') {
      out += '\\r'
      continue
    }
    if (ch === '\uFEFF') {
      out += '\\uFEFF'
      continue
    }
    if (ch === ' ') {
      out += '\\x20'
      continue
    }
    if (ch === '\u2028') {
      out += '\\u2028'
      continue
    }
    if (ch === '\u2029') {
      out += '\\u2029'
      continue
    }
    if (code < 0x20 || code > 0x7e) {
      out += `\\u${code.toString(16).padStart(4, '0')}`
      continue
    }
    out += ch
  }
  return out
}

declare global {
  interface RegExpConstructor {
    escape?(value: string): string
  }
}

if (typeof RegExp.escape !== 'function') {
  RegExp.escape = escapeRegExp
}

export {}
