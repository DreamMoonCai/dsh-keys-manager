# Changelog

All notable changes to dsh-keys-manager are documented here. Assembled from `.changes/unreleased/` fragments by the release-prep workflow.

## [0.6.0] - 2026-12-27

### Changed

- Build-time @oh-my-pi/pi-ai, pi-catalog, and pi-utils pins move from 19.6.0 to 19.7.0 on the root package and packages/llm-omp, with matching pnpm-workspace.yaml minimumReleaseAgeExclude rows retargeted to the exact 19.7.0 cohort. pnpm lock re-resolves that cohort to 19.7.0. Generated catalogs and extra-capabilities follow the new pin; transport row counts are unchanged (Antigravity CLI 9, Devin 1, GitLab Duo 16, GitLab Duo agent 1, factory-droid seed 84), while the extra-capabilities index gains newly listed image models and revised reasoning-effort maps from the pin. The Antigravity CLI rows gain an `identity.family`, and the GitLab Duo rows gain `supportsAdditionalTools: false` with `streamMarkupHealingPattern` reordered. The factory-droid USER_AGENT literal follows the pin (omp/19.7.0). The regenerated Z.AI Coding Plan OAuth policy gains the pin's `connectedName` display label; its after-exchange hook stays `zai-mint-key`. No shim changes beyond the USER_AGENT literal were needed.
- 构建期 @oh-my-pi/pi-ai、pi-catalog、pi-utils pin 在根目录与 packages/llm-omp 从 19.6.0 升到 19.7.0，并同步 pnpm-workspace.yaml 的 minimumReleaseAgeExclude 到精确的 19.7.0 这一组。pnpm lock 将该组重新解析到 19.7.0。生成的目录与 extra-capabilities 跟随新 pin；传输层目录行数不变（Antigravity CLI 9，Devin 1，GitLab Duo 16，GitLab Duo agent 1，factory-droid 仍为 84），extra-capabilities 索引则新增 pin 列出的图像模型并更新部分推理档位映射。Antigravity CLI 行新增 `identity.family`，GitLab Duo 行新增 `supportsAdditionalTools: false`，且 `streamMarkupHealingPattern` 顺序调整。factory-droid 的 USER_AGENT 字面量跟随 pin（omp/19.7.0）。重新生成的 Z.AI Coding Plan OAuth policy 新增 pin 的 `connectedName` 显示名；其 after-exchange hook 仍为 `zai-mint-key`。除 USER_AGENT 字面量外无需修改 shim。
- Support DSH 0.4.0-rc.1: peers and lockfile move to @deepseek-ai/* 0.4.0-rc.1, cordis 4.3.0, and schemastery 3.21.0, and the request-recovery waterfall listens on `agent/request-finish`, normalizing failed or aborted attempts while delegating other finishes untouched.
- 支持 DSH 0.4.0-rc.1：peer 与锁文件迁移到 @deepseek-ai/* 0.4.0-rc.1、cordis 4.3.0 与 schemastery 3.21.0，请求恢复 waterfall 监听 `agent/request-finish`，对失败或中止的尝试做归一化处理，其余结束状态原样透传。

## [0.5.2] - 2026-12-16

### Changed

- Upgrade the `@deepseek-ai/dsh-*` peer and devDependency surface on the root package and `packages/llm-omp` to `0.3.0-rc.3`; `@deepseek-ai/cordis` moves to the cohort's `~4.2.1` range and `@deepseek-ai/schemastery` to `~3.20.1` (both peer and devDependency ranges). No source change: `0.3.0-rc.3` is additive on the surface these packages consume (user-question timeouts, optional working-directory/tool-registry config, Chat preset tool narrowing, CUA defaults), with no breaking change.
- 根包与 `packages/llm-omp` 的 `@deepseek-ai/dsh-*` peer/devDependency 升级到 `0.3.0-rc.3`；`@deepseek-ai/cordis` 迁到该版本的 `~4.2.1` 范围，`@deepseek-ai/schemastery` 迁到 `~3.20.1`（peer 与 devDependency 范围同步）。无源码改动：`0.3.0-rc.3` 对这些包消费的面均为新增或非触达改动（user-questions 超时、working-directory/tool-registry 可选配置、Chat preset 工具收窄、CUA 默认值），无破坏性变更。

## [0.5.1] - 2026-12-14

### Changed

- Build-time @oh-my-pi/pi-ai, pi-catalog, and pi-utils pins move from 19.5.1 to 19.6.0 on the root package and packages/llm-omp, with matching pnpm-workspace.yaml minimumReleaseAgeExclude rows retargeted to the exact 19.6.0 cohort. pnpm lock re-resolves that cohort to 19.6.0. Generated catalogs and extra-capabilities follow the new pin; row counts are unchanged (Antigravity CLI 9, factory-droid seed 84). The factory-droid USER_AGENT literal follows the pin (omp/19.6.0). 19.6.0 makes the Factory Droid and GitLab Duo providers import `standardEffort` from the pi-ai stream facade, so the lean stream shim carries that helper (comparing the `Effort.Persistent` value `"persistent"`, because the const enum cannot be read under `verbatimModuleSyntax`) and the GitLab Duo copy re-exports it; its `ANTHROPIC_THINKING` copy follows the pin's `Record<StandardEffort, number>` type. 19.6.0 widens `ModelSpec.input` to admit `'audio'`; the Devin discovered-model mirror accepts it and the row projection drops it, since Devin rows only carry text and image.
- 构建期 @oh-my-pi/pi-ai、pi-catalog、pi-utils pin 在根目录与 packages/llm-omp 从 19.5.1 升到 19.6.0，并同步 pnpm-workspace.yaml 的 minimumReleaseAgeExclude 到精确的 19.6.0 这一组。pnpm lock 将该组重新解析到 19.6.0。生成的目录与 extra-capabilities 跟随新 pin；行数不变（Antigravity CLI 9，factory-droid 仍为 84）。factory-droid 的 USER_AGENT 字面量跟随 pin（omp/19.6.0）。19.6.0 让 Factory Droid 与 GitLab Duo provider 从 pi-ai stream facade 导入 `standardEffort`，因此精简版 stream shim 补上该辅助函数（因 const enum 在 `verbatimModuleSyntax` 下不可读取，改为比较 `Effort.Persistent` 的值 `"persistent"`），GitLab Duo 副本重新导出它；其 `ANTHROPIC_THINKING` 副本跟随 pin 的 `Record<StandardEffort, number>` 类型。19.6.0 将 `ModelSpec.input` 放宽到可含 `'audio'`；Devin 发现模型镜像接受该值，行投影时丢弃它，因为 Devin 行只含 text 与 image。
- Upgrade the `@deepseek-ai/dsh-*` peer surface (root and `packages/llm-omp`) to `0.3.0-rc.2`; `@deepseek-ai/cordis` remains `4.2.0` and `@deepseek-ai/schemastery` remains `3.20.0`. The 0.3.0-rc.2 line declares the same public APIs this plugin uses, so no source change is needed.
- 根包与 `packages/llm-omp` 的 `@deepseek-ai/dsh-*` peer 升到 `0.3.0-rc.2`；`@deepseek-ai/cordis` 保持 `4.2.0`，`@deepseek-ai/schemastery` 保持 `3.20.0`。本插件使用的公开 API 在 0.3.0-rc.2 未变，因此无需改源码。

## [0.5.0] - 2026-12-12

### Changed

- Build-time @oh-my-pi/pi-ai, pi-catalog, and pi-utils pins move from 19.4.9 to 19.4.10, with matching pnpm-workspace.yaml minimumReleaseAgeExclude rows. Generated catalogs follow the new pin: Antigravity CLI grows from 8 to 9 rows with `gemini-nano-banana-3`; factory-droid seed stays 84. The factory-droid USER_AGENT literal follows the pin (`omp/19.4.10`). 19.4.10's pi-ai and pi-catalog protobuf/devin wire import `isArrayBufferBacked` and `asUnsharedBytes` from `@oh-my-pi/pi-utils/bytes`, so the transport pi-utils shim re-exports those helpers. 19.4.10's coding-agent notes list breaking changes around Bash `async`, `bash.reapBackground`, and conversation-scoped extension widgets; this repo does not use them.
- 构建期 @oh-my-pi/pi-ai、pi-catalog、pi-utils pin 从 19.4.9 升到 19.4.10，并同步 pnpm-workspace.yaml 的 minimumReleaseAgeExclude。生成的目录跟随新 pin：Antigravity CLI 从 8 行增至 9 行，新增 `gemini-nano-banana-3`；factory-droid seed 仍为 84。factory-droid 的 USER_AGENT 字面量跟随 pin（`omp/19.4.10`）。19.4.10 的 pi-ai / pi-catalog protobuf 与 devin wire 会经 shim 导入 `isArrayBufferBacked` 与 `asUnsharedBytes`，传输层 pi-utils shim 从 `@oh-my-pi/pi-utils/bytes` 重新导出它们。19.4.10 的 coding-agent 说明有破坏性变更：Bash `async`、`bash.reapBackground` 与按会话作用域的 extension widget，本仓库未使用。
- Build-time @oh-my-pi/pi-ai, pi-catalog, and pi-utils pins move from 19.4.10 to 19.5.1 on the root package and packages/llm-omp, with matching pnpm-workspace.yaml minimumReleaseAgeExclude rows retargeted to the exact 19.5.1 cohort. pnpm lock re-resolves that cohort to 19.5.1. Generated catalogs and extra-capabilities follow the new pin; row counts are unchanged (Antigravity CLI 9, factory-droid seed 84). The factory-droid USER_AGENT literal follows the pin (omp/19.5.1). 19.5.0 adds openSqliteReader to the Antigravity conversation store; the Antigravity pi-utils shim now provides that reader on the existing bun-sqlite stand-in, and the stand-in gains run plus a create:false guard so a missing store is not created. 19.5.0 also removes StreamOptions.relocateDemotedReasoning, replaces the prompt-cache-prewarm axis, and removes getSessionOwnersDir(); this repo does not reference them.
- 构建期 @oh-my-pi/pi-ai、pi-catalog、pi-utils pin 在根目录与 packages/llm-omp 从 19.4.10 升到 19.5.1，并同步 pnpm-workspace.yaml 的 minimumReleaseAgeExclude 到精确的 19.5.1 这一组。pnpm lock 将该组重新解析到 19.5.1。生成的目录与 extra-capabilities 跟随新 pin；行数不变（Antigravity CLI 9，factory-droid 仍为 84）。factory-droid 的 USER_AGENT 字面量跟随 pin（omp/19.5.1）。19.5.0 的 Antigravity 会话库改为导入 openSqliteReader；Antigravity 的 pi-utils shim 在现有 bun-sqlite 替身上提供该读取器，并为替身补上 run 和 create:false 保护，避免缺失的库被新建。19.5.0 还移除了 StreamOptions.relocateDemotedReasoning、替换了 prompt-cache-prewarm 轴，并移除了 getSessionOwnersDir()；本仓库未引用这些接口。
- Upgrade the `@deepseek-ai/dsh-*` peer surface (root and `packages/llm-omp`) to `0.3.0-rc.1`, `@deepseek-ai/cordis` to `4.2.0`, and `@deepseek-ai/schemastery` to `3.20.0`; the 0.3.0-rc.1 line declares the same public APIs this plugin uses, so no source change is needed.
- 根包与 `packages/llm-omp` 的 `@deepseek-ai/dsh-*` peer 升到 `0.3.0-rc.1`，`@deepseek-ai/cordis` 升到 `4.2.0`，`@deepseek-ai/schemastery` 升到 `3.20.0`；本插件使用的公开 API 在 0.3.0-rc.1 未变，因此无需改源码。

## [0.5.0-alpha.1] - 2026-12-09

### Changed

- Both packages move their DSH peer cohort from `^0.2.2-rc.5` to `^0.2.3-alpha.4` (harness `dsh-v0.2.2-rc.5` → `dsh-v0.2.3-alpha.4`), `@deepseek-ai/cordis` from `~4.1.0` to `~4.2.0-alpha.3`, `@deepseek-ai/schemastery` from `~3.19.0` to `~3.20.0-alpha.3`, and the root React peer to `^19.3.1`. README DSH badges follow.
- `assertUsableApiKey` was removed from `@deepseek-ai/dsh-llm`; the omp transport now applies the shared `normalizeApiKey` from `@deepseek-ai/dsh-credentials` and raises the same `INVALID_CREDENTIAL` refusal itself. No provider behavior changes.
- CI and release workflows move to Node `24.22.3`, the floor `0.2.3-alpha.4` declares, and the client test harness reads React 19's `__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE` dispatcher instead of the React 18 secret internals.
- Build-time @oh-my-pi/pi-ai, pi-catalog, and pi-utils pins move from 19.4.2 to 19.4.4, with matching pnpm-workspace.yaml minimumReleaseAgeExclude rows. Generated catalogs, capability indexes, oauth policy provenance, and the factory-droid USER_AGENT follow the new pin. 19.4.4 advertises no new breaking changes over 19.4.2's already-adopted surface (fixes for OpenAI-compatible reasoning fields, TLS/EPROTO retries, OpenAI login fallback port, and Claude Code-mode diagnostics).
- Build-time @oh-my-pi/pi-ai, pi-catalog, and pi-utils pins move from 19.4.4 to 19.4.5, with matching pnpm-workspace.yaml minimumReleaseAgeExclude rows. Generated catalogs, capability indexes, oauth policy provenance, and the factory-droid USER_AGENT follow the new pin. 19.4.5 advertises no new breaking changes over 19.4.4's already-adopted surface (usage-reset logging, auth-broker version status, usage.refreshInterval, fallbackImageCountBudget, resume/tree branch UI, and assorted terminal/browser/Windows fixes).
- Build-time @oh-my-pi/pi-ai, pi-catalog, and pi-utils pins move from 19.4.5 to 19.4.7, with matching pnpm-workspace.yaml minimumReleaseAgeExclude rows. Generated catalogs, capability indexes, oauth policy provenance, and the factory-droid USER_AGENT follow the new pin. Catalog row counts are unchanged (factory-droid seed still 84). 19.4.6 and 19.4.7 advertise no new breaking changes over 19.4.5's already-adopted surface (optional extension/API additions, an Exa search default change, and assorted TUI, session, worktree, and memory fixes).
- Build-time @oh-my-pi/pi-ai, pi-catalog, and pi-utils pins move from 19.4.7 to 19.4.8, with matching pnpm-workspace.yaml minimumReleaseAgeExclude rows. Generated catalogs, capability indexes, oauth policy provenance, and the factory-droid USER_AGENT follow the new pin. Catalog row counts are unchanged (factory-droid seed still 84). The extra-capabilities table gains newly listed models and drops one removed id. 19.4.8's Antigravity reconcile now imports images/shared, so the Antigravity pi-utils shim re-exports base64ImageDataFailureReason and parseImageMetadata from the mime subpath and reuses the factory-droid USER_AGENT literal. 19.4.8 advertises no new breaking changes over 19.4.7 (optional additions such as gatewayRoute and continueShortcuts, plus fixes).
- Build-time @oh-my-pi/pi-ai, pi-catalog, and pi-utils pins move from 19.4.8 to 19.4.9, with matching pnpm-workspace.yaml minimumReleaseAgeExclude rows. Generated catalogs follow the new pin: Antigravity CLI cost fields that were zero now carry the catalog list prices, and row counts are otherwise unchanged (factory-droid seed still 84). The factory-droid USER_AGENT literal follows the pin (`omp/19.4.9`). 19.4.9's pi-ai error graph imports `isTransientErrnoCode` and `hasTransientErrnoCode`, so the transport pi-utils shim re-exports them from `@oh-my-pi/pi-utils/fetch-retry`; the oauth shim cannot re-export that subpath without a resolution cycle, so it carries the same helpers copied from the pin. The Antigravity pi-utils shim re-exports `matchesShakenText` from `@oh-my-pi/pi-utils/shake-text`. 19.4.9's coding-agent notes list one breaking change, removal of the `encourageEdits` setting, which this repo does not use.
- 构建期 @oh-my-pi/pi-ai、pi-catalog、pi-utils pin 从 19.4.8 升到 19.4.9，并同步 pnpm-workspace.yaml 的 minimumReleaseAgeExclude。生成的目录跟随新 pin：Antigravity CLI 原先为 0 的 cost 字段改为目录标价，行数基本不变（factory-droid seed 仍为 84）。factory-droid 的 USER_AGENT 字面量跟随 pin（`omp/19.4.9`）。19.4.9 的 pi-ai 错误路径会经 shim 导入 `isTransientErrnoCode` 与 `hasTransientErrnoCode`，传输层 pi-utils shim 从 `@oh-my-pi/pi-utils/fetch-retry` 重新导出它们；oauth shim 若重新导出该子路径会形成解析环，因此复制了 pin 中的同一实现。Antigravity pi-utils shim 从 `@oh-my-pi/pi-utils/shake-text` 重新导出 `matchesShakenText`。19.4.9 的 coding-agent 说明有一项破坏性变更：移除 `encourageEdits` 设置，本仓库未使用该设置。

### Removed

- Drop the unused `@oh-my-pi/pi-ai` Cursor exec-frame handoff patch (`isExternalExecHandoff`, `MCP_EXTERNAL_HANDOFF_MESSAGE`, `CursorExecContext`). The Keys Manager `cursor` route is already gone, so install no longer applies that patch.

## [0.4.6] - 2026-12-04

### Added

- Quota readouts now show a monthly plan window for the providers that report one, alongside the five-hour and weekly windows.

### Removed

- The `cursor` transport route is removed: Cursor was acquired by xAI and folded into Grok Build, so the retired product's route no longer ships.
- Stored `llm-omp-transports/cursor` credentials become inert leftovers and can be deleted manually.

## [0.4.5] - 2026-12-04

### Changed

- Build-time `@oh-my-pi/pi-ai`, `pi-catalog`, and `pi-utils` pins move from `18.20.3` to `19.4.2`, with matching `pnpm-workspace.yaml` `patchedDependencies` / `minimumReleaseAgeExclude` rows and a re-ported Cursor exec-frame handoff patch for the `CursorExecContext` / `mcpEffect` surface (prefer local `shell`/`shellStream` when installed).
- Drop the `google-gemini-cli` transport route (and the leftover `google-antigravity` hub surface): upstream omp 19.3+ removed those Cloud Code Assist OAuth providers. Gemini API key / Vertex are not reinvented here. Antigravity remains as the existing `antigravity-cli` ACP route only.
- Node 22 polyfill for `RegExp.escape` (needed by pi-catalog 19.x family templates) is embedded in every omp artifact banner and vitest setup; oauth `HookTables.signOut` and regenerated capability indexes track the new pin.

## [0.4.4] - 2026-11-26

### Changed

- Both packages move their DSH peer cohort from `^0.2.2-rc.3` to `^0.2.2-rc.5` (harness `dsh-v0.2.2-rc.3` → `dsh-v0.2.2-rc.5`), keeping `@deepseek-ai/cordis` at `~4.1.0` and `@deepseek-ai/schemastery` at `~3.19.0`. README DSH badges follow.
- `CONTENT_REFUSED`, raised by `dsh-llm@0.2.2-rc.5` when a provider refuses the request content, is now classified as a request-shaped failure: it neither cools the key nor triggers in-request failover. Every other failure classification is unchanged.

## [0.4.3] - 2026-11-19

### Fixed

- `pnpm run build` now builds every `packages/*` component first, so a root-only build can no longer leave a stale `dsh-llm-omp-transports` artifact in place while the root looks current — a transport route kept serving the previous version's sign-in methods and model catalog.

### Added

- Devin now lists the account's own models instead of a single seed row: a signed-in route discovers them through `GetCliModelConfigs` (cached five minutes, seed kept when the read fails).
- Devin sign-in offers a second method that imports the seat key the official Devin CLI already stores, so a machine already signed in with `devin auth login` needs no browser.
- The Devin account row renders one sign-in button per method the transport flow declares, and the model picker refreshes an account-scoped catalog before it renders.

## [0.4.2] - 2026-11-18

### Changed

- The Models provider card now shows one compact translucent-green `Managed: N Key(s)` chip beside the provider name instead of a full-width note line underneath it.

## [0.4.1] - 2026-11-16

### Changed

- A transport account whose access token has expired but which still holds a refresh token now reads "过期（将自动续期）" / "Expired (auto-renews)" instead of "令牌已过期" / "Token expired", because those routes renew the grant on the next request and the old copy read as a demand to sign in again. A Google access token's one-hour lifetime is the token's, not the sign-in's.

## [0.4.0] - 2026-11-16

### Fixed

- Fixed Antigravity sign-in failing immediately with "Antigravity CLI sign-in failed;

## [0.3.6] - 2026-11-16

### Changed

- The Antigravity route now runs omp's `antigravity-cli` provider over the official
- The route ids split by account: `google-gemini-cli` for Google Cloud projects,
- Moved the build-time `@oh-my-pi/*` pin from 18.18.8 to 18.20.3 and rebuilt the
- Dropped the transport tests that only restated a pin measurement (per-entry

### Fixed

- Sign-in to `google-gemini-cli` now asks for the Google Cloud project id in the

### Removed

- Removed the retired direct Cloud Code Assist Antigravity route: its route record,

## [0.3.5] - 2026-11-15

### Changed

- Both packages move their DSH peer cohort from `^0.2.2-rc.1` to `^0.2.2-rc.3` (harness `dsh-v0.2.2-rc.1` → `dsh-v0.2.2-rc.3`), keeping `@deepseek-ai/cordis` at `~4.1.0` and `@deepseek-ai/schemastery` at `~3.19.0`.
- `@deepseek-ai/dsh-error` joins the declared peers of both packages, because `dsh-llm@0.2.2-rc.3` moved `HarnessError` into it and now declares it as a peer.
- Transport errors carrying provider-neutral codes are raised through the rc.3 `LlmError.fromFailure` path; the emitted error codes, messages, causes and provider facts are unchanged, and neither the session format nor the storage format moved.

## [0.3.4] - 2026-11-11

### Fixed

- Cool the managed key behind a fallback chain after a quota or rate failure, so the next turn switches to another key instead of reusing the one that just failed.

## [0.3.3] - 2026-11-11

### Changed

- Move the pinned @oh-my-pi toolchain to 18.18.8 and re-port the Cursor exec-frame handoff patch onto it.

### Added

- Install the pinned catalog's thinking levels on extra-provider models, so DSH offers the reasoning-effort selector for them.
- Repair already-installed extra-provider profiles the same way, without touching a user-edited model list.

## [0.3.2] - 2026-11-10

### Fixed

- Extra-provider models that accept images are installed and repaired with `input: ["text", "image"]` from the pinned omp catalog instead of looking text-only.

## [0.3.1] - 2026-11-07

### Changed

- Add bilingual preview posters to the plugin detail page (`meta.detail` → `docs/DETAIL*.md`) and to the top of both READMEs.

## [0.3.0] - 2026-11-06

### Changed

- Narrow the `@deepseek-ai/cordis` peer to `~4.1.0`, the range `dsh-llm@0.2.2-rc.1` declares, so cordis 4.2 and later no longer satisfy this plugin.
- Align the transport's `@deepseek-ai/schemastery` peer to `~3.19.0`, the range `dsh-llm@0.2.2-rc.1` depends on.
- Move the `@deepseek-ai/dsh-*` peer corridor from `dsh-v0.2.1-rc.4` to `dsh-v0.2.2-rc.1`.
- No session or storage format changed for this plugin; existing keys, settings, and transport configuration keep working as before.

## [0.2.11] - 2026-10-28

### Changed

- A route without a usage probe now says "usage is not shown for this route" instead of leaving the plan-usage line looking like a failed read.

## [0.2.10] - 2026-10-26

### Added

- Key-pool routes now prefer the account whose plan quota resets soonest (weekly window first, then a session window below 90% used), so leftover quota is spent before it expires; routes without usage data and equally-ranked accounts keep the existing cursor rotation.
- Plan usage can now be read for the Factory Droid transport route: the host resolves the route's read-only `llm-omp-transports/factory-droid` grant and probes its billing limits, so the five-hour and weekly windows become visible without ever rotating or writing the credential.

### Fixed

- A plan-usage read that never answers now gives up after a bounded wait and reports "not reported" (retrying on the slow cadence), and an answer that arrives later is discarded instead of overwriting a newer reading.
- Plan-usage reads now probe at most four accounts at once and skip the credential lookup entirely for a cached account, so a wide key pool no longer opens one vendor request per key on every refresh.
- Dead cache entries are evicted when a key is removed or a provider is released, and a displayed snapshot can no longer be mutated by a caller.
- The plan-usage label now trusts the expiry of the credential actually used, so a stale account-row timestamp can neither mask a real refusal nor fake an expired account.
- A stale usage reading is re-checked on the slow (ten-minute) cadence instead of sticking until the card is remounted.
- A rejected plan-usage refresh now shows a localized "not reported" state and retries on the slow ten-minute cadence, instead of leaving the account row pending for the rest of the card session.
- A credential-store read that fails transiently is retried once and then reported as a temporary failure, so a momentary blip no longer looks like a refused or expired credential (the last known numbers stay visible and no sign-in is prompted).
- An expired stored OAuth credential no longer asks the user to sign in again for plan usage: the card says the account is managed by DSH instead, because only a model request refreshes that token.
- Plan-usage states that are not reported now refresh on a ten-minute cadence (and keep their last known label while doing so), instead of sticking until the card is remounted.

## [0.2.9] - 2026-10-25

### Fixed

- Read a provider card's plan usage from the credential that actually serves the route: an OAuth account managed natively by DSH no longer shows "sign in again" (and no longer re-prompts after a successful sign-in), and when that credential is unreadable the row says "managed by DSH" instead of pretending the provider reports no usage.

### Changed

- Plan usage now renders as one muted line at the bottom of each key or account row (`W 61% · 5h 32% · 3 天后重置`) instead of a separate block on the provider card, so the card no longer grows a usage section.
- A route that cannot report usage shows nothing at all — no block, no line, no placeholder; the "sign in again" note stays for an OAuth account whose grant needs renewing.
- Usage coverage now includes Command Code, xAI SuperGrok and Cline, alongside Claude, Codex, Z.AI, Kimi, MiniMax and OpenCode Go.

## [0.2.8] - 2026-10-24

### Changed

- Name all seven transport routes in the known limits, and stop describing `factory-droid` as deferred.
- Restructure both READMEs into grouped capability areas with comparison tables for accounts, transport routes and failure policy; the extra-provider catalog stays as a folded list.
- Regroup provider coverage into four groups — DSH built-in, plugin extra built-in, OAuth accounts and transport routes — with the supported and not-pooled lists folded into two details blocks; `kilo` and `zai` are OAuth accounts signed in by the plugin's bundled clients, not a separate category.
- Bump the `@oh-my-pi/*` build-time pin from 18.12.3 to 18.12.6 (whole cohort: pi-ai, pi-catalog, pi-utils, pi-natives, pi-wire, omptype) and regenerate the pi-ai patch; the cursor exec-frame handoff patch body is unchanged.

### Fixed

- Restore the `legacy-tier` case in the Google transport note — the README now names both `legacy-tier` and paid accounts that must set `GOOGLE_CLOUD_PROJECT` / `GOOGLE_CLOUD_PROJECT_ID`.
- Cursor route: native `shell` (batch and streamed), `mini_swe_agent_bash`,
- The handoff translation into DSH's tool schemas is lossy: every `GrepArgs`
- The pinned `@oh-my-pi/pi-ai@18.12.3` is now patched via
- A transport route with no stored credential no longer appears in DSH's model picker or the Settings → Models provider list; the route's provider card and sign-in entry stay on the Keys Manager page.

### Added

- Show each managed account's plan usage on its provider card: a compact one-line hint when collapsed, and an expanded strip with one thin bar per window (session and weekly), the used percentage and the reset countdown.
- Quota reads are pull-only, cached in memory with TTL jitter and failure backoff, and never touch key selection or cooldown; a provider whose plan cannot be read shows "not reported" (or "sign in again" on a stale OAuth account) instead of a zero bar.

## [0.2.7] - 2026-10-24

### Changed

- The published transport package's API docs and the root README (EN/ZH) now name every route the transport registers — all seven (`cursor`, `devin`, the two Google routes, `factory-droid` and the two GitLab Duo routes) — instead of claiming a Cursor-only plugin or four routes, so a reader sees the surface the package actually serves.
- An unmanaged extra provider's account button now shows a "signing in" label instead of "Adopting…" while it starts a sign-in, matching a path that never adopts.
- The static-bearer transport docs (README and known limits, EN/ZH) now say a grant with no expiry shows no expiry time and no countdown, matching the blank expiry cell instead of claiming there is no expiry line.
- A concurrent credential refresh no longer reports a missing credential for a healthy GitLab or Factory Droid account: the losing request now reads the refresh the winner already committed instead of failing.
- The model picker now projects the `gitlab-duo` (16 rows) and `gitlab-duo-agent` (1 row) catalogs: this plugin's route-to-accessor table was missing the two GitLab entries, so both routes reported a missing catalog and offered no models even though the transport package ships them.
- Bump the `@deepseek-ai/dsh-*` peer cohort to `^0.2.1-rc.3` (corridor `dsh-v0.2.1-rc.2` → `dsh-v0.2.1-rc.3`: More menus for browsing/creating plugins; New Session draft fix after switching sessions; DeepSeek API-key adapter model-list updates aligned with account sign-in). Session format v4 unchanged. README DSH badges follow.

### Added

- Add the bundled `factory-droid` transport (`lib/omp/factory-droid.mjs`, 200 modules / ~2.0 MB) with a 62-row catalog generated from the pinned KDL registry seed, a WorkOS device-code sign-in, a refreshing credential record and a configurable `providers.factory-droid` allow-list. Three entry-scoped build substitutions (empty catalog data, a verbatim lean provider registry, a lean env-key map) keep the artifact small; the stripped env-key map is documented in `packages/llm-omp/docs/known-limits.md`.
- Add the bundled `gitlab-duo` proxy transport (`lib/omp/gitlab-duo.mjs`, 231 modules / 2.65 MB) over GitLab's AI gateway, with a 16-row alias catalog (upstream id + wire + compat per row), OAuth sign-in with PKCE on a loopback `localhost:8080/callback` (no port fallback, paste as the fallback path), and a refreshing credential record. `GITLAB_CLIENT_ID`/`GITLAB_REDIRECT_URI` register a custom app and `GITLAB_TOKEN` works as the bearer.
- Add the bundled `gitlab-duo-agent` Duo Workflow transport (`lib/omp/gitlab-duo-agent.mjs`, 118 modules / ~1.0 MB) with a one-row static catalog, paste-only `vscode://` sign-in, and a fresh per-request workflow seed so each turn replays the goal transcript through DSH's native tool loop.
- Register all three routes with their five sibling-shaped surfaces: a Models-page entry (`declared: false`, `providers.<route>`), a catalog projection for host pickers (`factoryDroidCatalogModels()`, `gitlabDuoCatalogModels()`, `gitlabDuoAgentCatalogModels()`), a lazy artifact load (`TRANSPORT_UNAVAILABLE` at request time), and one credential record per route at `llm-omp-transports/<route>`. Factory Droid also forwards the stored account scope to the transport as `oauthIdentity`.

## [0.2.6] - 2026-10-24

### Added

- Add the bundled `lib/omp/google.mjs` artifact: omp's Gemini Cloud Code Assist provider, shared by the `google-gemini-cli` and `google-antigravity` routes and dispatching on `model.provider`, with a manifest entry, pinned source hashes and a calibrated size ceiling.
- Add the generated Google model tables (`google-gemini-cli`, `google-antigravity`) and their `googleGeminiCliCatalogModels()` / `googleAntigravityCatalogModels()` projections for host-side model pickers.
- Add the `google-gemini-cli` and `google-antigravity` sign-in flows: a loopback listener on `127.0.0.1` (port fallback to an ephemeral port, five-minute bounded wait, abort-safe), a paste fallback, Cloud Code Assist project discovery and a single-window token refresh that preserves the project and an un-rotated refresh token.
- Register both Google routes: configurable `providers.google-gemini-cli` / `providers.google-antigravity` allow-lists, catalog-model exports for host pickers, and lazy loading of the shared `lib/omp/google.mjs` artifact (a missing build reaches the request as `TRANSPORT_UNAVAILABLE`, never a failed start).
- Project the transport package's model catalogs into the Keys Manager model picker for the `google-gemini-cli`, `google-antigravity` and `factory-droid` routes, each from its own catalog export.
- A transport build that registers one of these routes without shipping its catalog reports the missing catalog in the picker's response instead of showing an unexplained empty model list.

### Fixed

- Fix the Cursor route's file and shell tools: DSH tools whose names collide with Cursor's native exec channel (`read`, `bash`, `write`, `delete`, `ls`, `grep`, `todo`) are advertised as `dsh_<name>` so the transport keeps them in its MCP tool list; the event stream restores the DSH name on the tool call, while history replay keeps the advertised `dsh_<name>` alias so the follow-up request matches. The seven `dsh_<native>` names are reserved: declaring a DSH tool under one fails the request with `TOOL_ALIAS_COLLISION` instead of being silently resolved.

## [0.2.5] - 2026-10-23

### Added

- Sign in to Kilo and Z.AI (GLM Coding Plan) from Keys Manager: Kilo polls a device-code page, Z.AI opens a browser URL and accepts the pasted redirect URL or code.
- Both sign-ins mint a static credential stored as an ordinary key row (`signin:kilo` / `signin:zai-coding-plan`); Sign in again replaces that row's literal in place.
- The first Kilo sign-in creates its plugin route and first key; Z.AI joins an adopted route as one more pool row, and neither writes a `llm-pi-ai` grant.
- Add the `devin` transport route: a second omp-backed artifact (`lib/omp/devin.mjs`) speaking Devin's Connect-framed chat protocol, with its own generated catalog (`swe-1-6`, `swe-1-6-fast`), manifest entry, drift gate and calibrated size ceiling.
- Add the `llm-omp-transports/devin` sign-in flow: PKCE authorize page plus a paste-the-callback prompt (the pinned loopback listener is Bun-only), a token exchange and a static bearer with a derived `expires`; there is no refresh.
- Register the Devin adapter, its Models-page profile, `providers.devin.models` allow-list and provider info beside Cursor's, sharing one route-parameterised adapter and projection.
- Fill DSH attribution headers only where a request left them absent, so Devin's chat call keeps its required `connect-go` client identity while the header-less `GetUserJwt` handshake still carries the harness `user-agent`.

### Fixed

- Document the `devin` transport route in the root README (EN/ZH): paste-only sign-in, no refresh token, unverified endpoints, and the corrected "one grant per route" wording.
- Root known limits now name Kilo and Z.AI Coding Plan as in-process sign-in routes and state the transport `expires` contract per resolver.
- The sign-in dialog masks a pasted authorization code (Z.AI and Devin) behind a reveal toggle, resets the reveal on every new prompt, and uses `autocomplete="new-password"` so a saved password is never filled in.
- A transport grant with a usable token and no `expires` stays `active` on the Devin route with no expiry cell, while the Cursor route (which needs a dated grant) reports `needs-reauth`.
- A transport route whose installed build ships no model catalog now reports it once in the state warnings instead of showing an empty model list without explanation.
- Signing in to Kilo seeds the route from the plugin catalog instead of waiting for endpoint model discovery before the key row appears.
- The model picker explains an empty catalog instead of rendering a bare empty list when the installed transport build ships no catalog for the route; Save is off until the catalog exists.
- Adopting a catalog route that has no Models profile now creates one from the installed catalog, so the connection test and the Models page can select the route's models instead of refusing with "no settings profile yet".

## [0.2.4] - 2026-10-22

### Fixed

- A per-key connection test against a healthy provider reports success again (a one-token answer ends with `max-tokens`, which is a completion), and a failed re-authentication no longer deletes the grant record its surviving account row references; an account whose grant record was lost is now healed on the read path (activation or a connection test) from the route's live projection, instead of staying unusable.
- Cursor now appears as a configured provider wherever providers are listed (DSH Models, fallback chains, third-party plugins), and its transport card gains a collapsible model picker that narrows the route to the selected catalog models; an empty selection keeps the full catalog.
- The transport model picker fails closed when the settings store cannot be read: it reports the read error with a Retry action and keeps Save disabled, instead of showing the all-models state whose one save would have cleared a narrowed selection; a stored model id the shipped catalog no longer offers is filtered out of the picker so the remaining selection still saves.

## [0.2.3] - 2026-10-22

### Added

- The provider list gains five single-select quick filters — All, Built-in, Plugin, OAuth-capable and Transport — that narrow the managed and available lists and compose with the existing search.
- OAuth-capable uses the same verdict as a row's Add account button, so it lists exactly the routes that can start a sign-in right now.
- The chosen filter also governs the transport accounts section, which appears under All and Transport; with Transport selected and no accounts it stays visible with a `0` count and the existing empty copy.
- The quick-filter chips show a visible focus ring, the row is announced as a labelled group, the unattributed count keeps its number in its accessible name, and an empty transport list says so instead of reusing the search-empty copy.

### Fixed

- A transport-plugin route (Cursor) now renders as a plugin Transport provider card and can no longer be adopted, key-bound or tested as a pi-ai provider; its account controls moved into that card.
- A transport account whose route id collides with an ordinary provider's id keeps its row (and its only sign-in/remove control) instead of being treated as card-owned by a card that never rendered it.
- Activating an account no longer holds the global mutation queue while it reads the OAuth credential, so a slow credential store cannot delay unrelated key or settings changes; the activation's errors, returned state and cooldown reset are unchanged.
- An activation now writes its credential projection only while the route still serves the value it read, and never deletes a grant another writer replaced. A rejected state flush puts the projection back — removing it only when the activation created it — so a refused activation leaves nothing behind.
- A refused activation restores the route's owner classification along with the projection it puts back, so requests keep using the restored credential and failures keep attributing to it instead of falling back to the key pool; the activated account keeps its claim whenever its projection is still serving.
- Provider rows show an `Unattributed` count for stream attempts a route served with no account owner — whether its ownership read had not landed yet or had failed — and the count clears once a later read attributes the route. A failover retry is a new attempt, so one request can be counted more than once.
- A request waiting on ownership hydration no longer keeps the process alive for the rest of the bounded wait.

### Changed

- Release notes are now assembled from authored `.changes/unreleased/` fragments instead of `git log` subjects, and a release with no changelog bullets is refused.
- Backfill `CHANGELOG.md` for 0.1.0–0.2.2 with authored notes; earlier sections listed merge subjects.

## [0.2.2] - 2026-10-21

### Added

- Extra providers can declare environment-sourced request headers; values are read from your environment when the provider is added and refused loudly when missing, blank or credential-bearing.
- `coreweave` joins the catalog through that carrier with `COREWEAVE_API_KEY` and `COREWEAVE_PROJECT` for its `OpenAI-Project` header, and providers with declared headers use their seed catalog instead of model discovery.
- Changing the environment later surfaces as a state warning, and removing the provider drops only the header value it set.
- New published component `dsh-llm-omp-transports` serves Cursor through DSH's LLM seam: text and reasoning deltas, usage before a single finish, finish kinds, error classification and abort.
- Tool calls are projected from DSH into the transport and unresolved calls hand off to DSH's tool loop; transport-resolved native frames are not re-dispatched.
- Cursor sign-in uses a PKCE flow with poll and refresh, and a generated 123-row model table comes from a pinned catalog.
- The install now mounts two components (the plugin detail page lists both), and the keys manager lists, activates, removes and re-authenticates the resulting Cursor accounts beside the pi-ai pool.
- Key and account rows gain a Test action that runs one real request through the LLM seam and reports whether that credential serves the route, without touching health, cursor or binding state.

### Changed

- Release prep drives both published packages from one version input: the resolved version is written to both manifests with both tags, and a transport manifest that disagrees with it is refused.

### Fixed

- An OAuth-served route no longer fails with `MISSING_CREDENTIAL`: a broker reference is written only while the key pool actually serves the route, so pi-ai can reach its own grant, and a broken binding left by an earlier version is healed at startup.
- A login harvest that aborts because the attempt already settled now demotes the pi-ai projection it had written, so the route stops serving a superseded grant instead of staying bound to it.

### Docs

- README documents the Desktop/Web install path.
- README lists the extra providers in a collapsible table.

## [0.2.1] - 2026-10-20

### Fixed

- The plugin declares `authorization` in its inject list, so loading no longer fails with `cannot get property "authorization" without inject`.

## [0.2.0] - 2026-10-20

### Added

- OAuth accounts are pool members beside keys for Anthropic, GitHub Copilot, Kimi Coding, OpenAI Codex, OpenRouter, Radius and xAI: each provider card offers "Add account" next to "Add key".
- Account rows show the signed-in identity, status (active, cooling, paused, missing), last-used time and counters, with activate, re-authenticate and remove actions.
- Sign-in runs through the DSH authorization seam, bridging device-code and paste prompts into the plugin dialog.
- Accounts inherit sticky, round-robin, failover and cooldown behaviour; a failing account cools down and the provider falls back to its key pool, and re-activating the account restores it.
- Refresh rotations upstream are synced back into the owning account, and grant tokens stay in the DSH credential store: the manager keeps references and identity metadata only.

### Docs

- The install documentation states that a registry install ships a prebuilt tarball and runs no build on your machine, while the clone/link path builds during `pnpm i`.
- The per-language documentation links moved into each README's Documentation section; no link changed target.

## [0.1.0] - 2026-10-19

### Added

- Twelve extra API-key providers from oh-my-pi are available as ordinary `llm-pi-ai` routes: siliconflow, siliconflow-cn, litellm, charm-hyper, zhipu-coding-plan, alibaba-token-plan, abliteration, cline-pass, commandcode, firepass, yolo-auto, and ollama-cloud.
- An extra provider is added with its API key, shows a seed model list until runtime discovery overrides it, and is released back to the plain route when removed.
- Several API keys per provider, each with an alias and a health state, instead of one shared key.
- Each session is pinned to one key, with round-robin selection for new sessions.
- A failed request retries on the same key within a bounded budget, then fails over to another key.
- A failing key cools down exponentially, capped at seven days, and returns to the rotation on its own.
- The plugin detail page gains a search-driven manager, and the existing model cards show a "managed by Keys Manager" badge.

### Fixed

- Retry pins expire after 60 seconds, and starting a new step no longer deletes another in-flight step's pin.
- Request-step records are keyed to the provider the request finally uses, and unmanaged providers are skipped before anything is recorded.

### Docs

- README rebuilt around a quick start, the two supported install paths (`dsh plugin --profile web add` and clone plus `dsh plugin --profile web link .`), the provider table and the managed-state notes, with a full Chinese translation.
- Development, release and known-limit pages moved to `docs/` in both languages, and the known limits for concurrent steps, ambient request identity and purpose-scoped streams are stated instead of implied.
