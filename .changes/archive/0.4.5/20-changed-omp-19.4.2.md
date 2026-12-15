---
category: Changed
---
- Build-time `@oh-my-pi/pi-ai`, `pi-catalog`, and `pi-utils` pins move from `18.20.3` to `19.4.2`, with matching `pnpm-workspace.yaml` `patchedDependencies` / `minimumReleaseAgeExclude` rows and a re-ported Cursor exec-frame handoff patch for the `CursorExecContext` / `mcpEffect` surface (prefer local `shell`/`shellStream` when installed).
- Drop the `google-gemini-cli` transport route (and the leftover `google-antigravity` hub surface): upstream omp 19.3+ removed those Cloud Code Assist OAuth providers. Gemini API key / Vertex are not reinvented here. Antigravity remains as the existing `antigravity-cli` ACP route only.
- Node 22 polyfill for `RegExp.escape` (needed by pi-catalog 19.x family templates) is embedded in every omp artifact banner and vitest setup; oauth `HookTables.signOut` and regenerated capability indexes track the new pin.
