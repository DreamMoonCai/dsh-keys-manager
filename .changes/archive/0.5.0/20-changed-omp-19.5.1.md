---
category: Changed
---

- Build-time @oh-my-pi/pi-ai, pi-catalog, and pi-utils pins move from 19.4.10 to 19.5.1 on the root package and packages/llm-omp, with matching pnpm-workspace.yaml minimumReleaseAgeExclude rows retargeted to the exact 19.5.1 cohort. pnpm lock re-resolves that cohort to 19.5.1. Generated catalogs and extra-capabilities follow the new pin; row counts are unchanged (Antigravity CLI 9, factory-droid seed 84). The factory-droid USER_AGENT literal follows the pin (omp/19.5.1). 19.5.0 adds openSqliteReader to the Antigravity conversation store; the Antigravity pi-utils shim now provides that reader on the existing bun-sqlite stand-in, and the stand-in gains run plus a create:false guard so a missing store is not created. 19.5.0 also removes StreamOptions.relocateDemotedReasoning, replaces the prompt-cache-prewarm axis, and removes getSessionOwnersDir(); this repo does not reference them.

<!-- CN -->
- 构建期 @oh-my-pi/pi-ai、pi-catalog、pi-utils pin 在根目录与 packages/llm-omp 从 19.4.10 升到 19.5.1，并同步 pnpm-workspace.yaml 的 minimumReleaseAgeExclude 到精确的 19.5.1 这一组。pnpm lock 将该组重新解析到 19.5.1。生成的目录与 extra-capabilities 跟随新 pin；行数不变（Antigravity CLI 9，factory-droid 仍为 84）。factory-droid 的 USER_AGENT 字面量跟随 pin（omp/19.5.1）。19.5.0 的 Antigravity 会话库改为导入 openSqliteReader；Antigravity 的 pi-utils shim 在现有 bun-sqlite 替身上提供该读取器，并为替身补上 run 和 create:false 保护，避免缺失的库被新建。19.5.0 还移除了 StreamOptions.relocateDemotedReasoning、替换了 prompt-cache-prewarm 轴，并移除了 getSessionOwnersDir()；本仓库未引用这些接口。
