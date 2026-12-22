---
category: Changed
---

- Upgrade the `@deepseek-ai/dsh-*` peer and devDependency surface on the root package and `packages/llm-omp` to `0.3.0-rc.3`; `@deepseek-ai/cordis` moves to the cohort's `~4.2.1` range and `@deepseek-ai/schemastery` to `~3.20.1` (both peer and devDependency ranges). No source change: `0.3.0-rc.3` is additive on the surface these packages consume (user-question timeouts, optional working-directory/tool-registry config, Chat preset tool narrowing, CUA defaults), with no breaking change.

<!-- CN -->
- 根包与 `packages/llm-omp` 的 `@deepseek-ai/dsh-*` peer/devDependency 升级到 `0.3.0-rc.3`；`@deepseek-ai/cordis` 迁到该版本的 `~4.2.1` 范围，`@deepseek-ai/schemastery` 迁到 `~3.20.1`（peer 与 devDependency 范围同步）。无源码改动：`0.3.0-rc.3` 对这些包消费的面均为新增或非触达改动（user-questions 超时、working-directory/tool-registry 可选配置、Chat preset 工具收窄、CUA 默认值），无破坏性变更。
