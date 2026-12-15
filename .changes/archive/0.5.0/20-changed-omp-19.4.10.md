---
category: Changed
---

- Build-time @oh-my-pi/pi-ai, pi-catalog, and pi-utils pins move from 19.4.9 to 19.4.10, with matching pnpm-workspace.yaml minimumReleaseAgeExclude rows. Generated catalogs follow the new pin: Antigravity CLI grows from 8 to 9 rows with `gemini-nano-banana-3`; factory-droid seed stays 84. The factory-droid USER_AGENT literal follows the pin (`omp/19.4.10`). 19.4.10's pi-ai and pi-catalog protobuf/devin wire import `isArrayBufferBacked` and `asUnsharedBytes` from `@oh-my-pi/pi-utils/bytes`, so the transport pi-utils shim re-exports those helpers. 19.4.10's coding-agent notes list breaking changes around Bash `async`, `bash.reapBackground`, and conversation-scoped extension widgets; this repo does not use them.

<!-- CN -->
- 构建期 @oh-my-pi/pi-ai、pi-catalog、pi-utils pin 从 19.4.9 升到 19.4.10，并同步 pnpm-workspace.yaml 的 minimumReleaseAgeExclude。生成的目录跟随新 pin：Antigravity CLI 从 8 行增至 9 行，新增 `gemini-nano-banana-3`；factory-droid seed 仍为 84。factory-droid 的 USER_AGENT 字面量跟随 pin（`omp/19.4.10`）。19.4.10 的 pi-ai / pi-catalog protobuf 与 devin wire 会经 shim 导入 `isArrayBufferBacked` 与 `asUnsharedBytes`，传输层 pi-utils shim 从 `@oh-my-pi/pi-utils/bytes` 重新导出它们。19.4.10 的 coding-agent 说明有破坏性变更：Bash `async`、`bash.reapBackground` 与按会话作用域的 extension widget，本仓库未使用。
