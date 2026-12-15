---
category: Changed
---
- Both packages move their DSH peer cohort from `^0.2.2-rc.5` to `^0.2.3-alpha.4` (harness `dsh-v0.2.2-rc.5` → `dsh-v0.2.3-alpha.4`), `@deepseek-ai/cordis` from `~4.1.0` to `~4.2.0-alpha.3`, `@deepseek-ai/schemastery` from `~3.19.0` to `~3.20.0-alpha.3`, and the root React peer to `^19.3.1`. README DSH badges follow.
- `assertUsableApiKey` was removed from `@deepseek-ai/dsh-llm`; the omp transport now applies the shared `normalizeApiKey` from `@deepseek-ai/dsh-credentials` and raises the same `INVALID_CREDENTIAL` refusal itself. No provider behavior changes.
- CI and release workflows move to Node `24.22.3`, the floor `0.2.3-alpha.4` declares, and the client test harness reads React 19's `__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE` dispatcher instead of the React 18 secret internals.
