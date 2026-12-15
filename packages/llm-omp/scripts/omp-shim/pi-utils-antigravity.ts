/**
 * pi-utils surface the Antigravity ACP transport reaches: the base shim plus the
 * helpers and the ACP client that `host.ts`, `binary.ts` and `reconcile.ts`
 * import.
 *
 * The ACP client has no Bun dependency of its own, so it is re-exported from the
 * pin rather than reimplemented — same rule as the JSON/SSE helpers in the base
 * shim. The build's resolver skips imports that originate inside this directory,
 * so these specifiers still reach the real package.
 *
 * @module dsh-llm-omp-transports/omp-shim/pi-utils-antigravity
 */
export { ClientSideConnection, ndJsonStream, RequestError } from '@oh-my-pi/pi-utils/acp'
export * as prompt from '@oh-my-pi/pi-utils/prompt'
export { stableStringifyJson } from '@oh-my-pi/pi-utils/json'
export { $which } from '@oh-my-pi/pi-utils/which'
export { withFileLock } from '@oh-my-pi/pi-utils/file-lock'
export { getAntigravityCliDir } from '@oh-my-pi/pi-utils/dirs'
// 19.4.8's Antigravity reconcile imports images/shared, which reads these
// pi-utils members from the package barrel. The barrel pulls dirs/natives, so
// re-export the mime helpers from their subpath and reuse the factory-droid
// USER_AGENT literal (drift-gated to omp/<pin>).
export { base64ImageDataFailureReason, parseImageMetadata } from '@oh-my-pi/pi-utils/mime'
export { matchesShakenText } from '@oh-my-pi/pi-utils/shake-text'
export { USER_AGENT } from './pi-utils-factory-droid'
// 19.5.0's Antigravity conversation store imports openSqliteReader from the
// pi-utils barrel. The published sqlite module pulls bun:sqlite and the native
// lock shim, which this Node build must not load, so the reader is the same
// open-existing behavior on the bun-sqlite stand-in.
export { openSqliteReader } from './bun-sqlite'

export * from './pi-utils'
