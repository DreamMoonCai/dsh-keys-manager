---
category: Changed
---

- Build-time @oh-my-pi/pi-ai, pi-catalog, and pi-utils pins move from 19.4.8 to 19.4.9, with matching pnpm-workspace.yaml minimumReleaseAgeExclude rows. Generated catalogs follow the new pin: Antigravity CLI cost fields that were zero now carry the catalog list prices, and row counts are otherwise unchanged (factory-droid seed still 84). The factory-droid USER_AGENT literal follows the pin (`omp/19.4.9`). 19.4.9's pi-ai error graph imports `isTransientErrnoCode` and `hasTransientErrnoCode`, so the transport pi-utils shim re-exports them from `@oh-my-pi/pi-utils/fetch-retry`; the oauth shim cannot re-export that subpath without a resolution cycle, so it carries the same helpers copied from the pin. The Antigravity pi-utils shim re-exports `matchesShakenText` from `@oh-my-pi/pi-utils/shake-text`. 19.4.9's coding-agent notes list one breaking change, removal of the `encourageEdits` setting, which this repo does not use.

<!-- CN -->
- 构建期 @oh-my-pi/pi-ai、pi-catalog、pi-utils pin 从 19.4.8 升到 19.4.9，并同步 pnpm-workspace.yaml 的 minimumReleaseAgeExclude。生成的目录跟随新 pin：Antigravity CLI 原先为 0 的 cost 字段改为目录标价，行数基本不变（factory-droid seed 仍为 84）。factory-droid 的 USER_AGENT 字面量跟随 pin（`omp/19.4.9`）。19.4.9 的 pi-ai 错误路径会经 shim 导入 `isTransientErrnoCode` 与 `hasTransientErrnoCode`，传输层 pi-utils shim 从 `@oh-my-pi/pi-utils/fetch-retry` 重新导出它们；oauth shim 若重新导出该子路径会形成解析环，因此复制了 pin 中的同一实现。Antigravity pi-utils shim 从 `@oh-my-pi/pi-utils/shake-text` 重新导出 `matchesShakenText`。19.4.9 的 coding-agent 说明有一项破坏性变更：移除 `encourageEdits` 设置，本仓库未使用该设置。
