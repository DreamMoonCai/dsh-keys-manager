# Known limits

[English](known-limits.md) | [简体中文](known-limits.zh-CN.md) — Back to [README](../README.md)

Current design boundaries of the Keys Manager plugin:

- CoreWeave Serverless Inference resolves `COREWEAVE_PROJECT` (the
  `<team>/<project>` pair) from the DSH process environment at add time and
  stores it as a static `OpenAI-Project` header on the route profile, so
  requests keep sending the project that was set when the provider was added.
  To change it, release the provider from Keys Manager first, then restart
  DSH with the new value and add the provider again. Release removes the
  `OpenAI-Project` value this plugin wrote while it still equals the current
  environment value; a value it cannot attribute is kept and reported in the
  UI warnings, and a hand-written header that happens to equal the
  environment value is removed by the same rule. A profile the plugin created
  is removed and recreated on the next add, while an adopted profile is kept
  and re-adopted; in both cases the plugin only fills a declared header the
  profile does not already carry and never overwrites a stored value.
- OAuth2 account pools ship as increment 1 for seven pi-ai-backed providers;
  see the OAuth accounts limits below. Anthropic key pools still manage a
  plain `ANTHROPIC_API_KEY` — its OAuth/federation token paths are separate
  account rows, not key-pool members.
- Cloudflare AI Gateway and Workers AI require a Cloudflare account ID (and a
  gateway ID for AI Gateway) in addition to the API key. They are reported as
  unsupported key pools and should be configured natively in Models.
- Provider-native cloud credential chains (for example an AWS profile used by
  a Bedrock route) are not split into per-key rows; those providers are shown
  with an explanatory reason unless they also expose an API-key variable.
- A release restores the profile's `apiKeyEnv`, but other provider edits made
  by the user in Models are preserved. Releasing an extra provider whose route
  profile the plugin created removes that route, including later edits; the
  confirmation text says so.
- Cooldown counters are local to this Harness home; they are not shared
  between hosts.
- Retry identity is ambient: retry pins and request steps are recorded per
  session and provider, not per HTTP request. When several steps of the same
  session and provider run concurrently, a retry stream may fail to consume
  its own pin, or a finishing step may clear another step's pin. A direct
  stream without a `purpose` may also consume one pending retry pin while its
  window is open. The pin window is 60 seconds, which bounds this exposure
  but does not eliminate it; concurrent multi-step retry behavior remains
  best-effort.

## OAuth accounts (increment 1)

- Account sign-in through the `llm-pi-ai` seam covers the seven providers
  whose OAuth flows that host implements: Anthropic, GitHub Copilot, Kimi
  Coding, OpenAI Codex, OpenRouter, Radius, and xAI. Two more routes sign in
  through this plugin's own bundled clients — Kilo and Z.AI Coding Plan; see
  [In-process sign-in](#in-process-sign-in-kilo-zai-coding-plan) below.
  Extending coverage beyond these routes is tracked in
  [issue #15](https://github.com/btspoony/dsh-keys-manager/issues/15).
- Grant refresh failure is fail-loud: the account cools down. A
  key-capable route falls back to the provider's key pool; an OAuth-only
  route has no API-key pool and stops serving requests until an account is
  signed in again. Re-authentication is manual —
  re-login from the account menu.
- Only one active grant per provider is kept.
- Conditional delete is a credential-seam capability this plugin does not
  have: the store offers `deleteRecord(key)` with no compare/version guard,
  so demoting or compensating the `llm-pi-ai/<provider>` projection is a
  decide-then-delete pair. A native grant written in the sub-microtask window
  between the final comparison and the delete's queue entry can therefore be
  deleted even though it no longer belongs to the account being removed. The
  manager narrows the window (a compare inside the seam's per-key lock plus a
  pre-delete re-read) and a regression test pins the residual exactly. The
  upstream capability request is store issue I-000090 (credential seam:
  compare-and-delete / versioned delete primitive).
- Increment 1 keeps the selection model key-centric: the provider's API
  keys form the sticky/round-robin/failover/cooldown ring, and exactly one
  projected OAuth grant serves the provider. Per-account ranking
  (rotating between accounts) is future work, not part of this increment.

## In-process sign-in (Kilo, Z.AI Coding Plan)

- Both flows are unofficial clients extracted from
  `@oh-my-pi/pi-ai@18.18.8` at build time. The provider can change its login
  endpoints, scopes or responses at any time; a break shows up as the
  provider's own error text in the sign-in dialog, not as a crash.
- Kilo's credential is a one-year bearer token with no refresh token
  (`refresh: ''`). It cannot be renewed in the background: when it expires,
  sign in again from that row.
- Z.AI Coding Plan's flow ends in a minted API key (`<id>.<secret>`), not a
  login grant. The key appears in the Z.AI console named `oh-my-pi`; deleting
  or rotating it there invalidates the row, which then cools down like any
  other key. The same flow does not cover `zai-coding-cn` (the China
  endpoint), which is a separate route.
- These sign-ins can only be started from the Keys Manager page. Nothing in
  the DSH CLI or the Models page starts them, and no `llm-pi-ai/<provider>`
  grant record is written.
- The minted credential is one more row in the provider's pool: there is no
  per-account rotation or ranking, exactly as with the seven pi-ai OAuth
  accounts above.

## Transport routes (Devin, Antigravity CLI, Factory Droid, GitLab Duo)

- Each of the five transport routes (`devin`, `antigravity-cli`,
  `factory-droid`, `gitlab-duo`, `gitlab-duo-agent`)
  keeps exactly one grant at `llm-omp-transports/<route>`: there is no key
  pool behind it and no per-account rotation to configure.
- A transport route with no stored credential is absent from DSH's provider
  lists (the model picker and Settings → Models); its sign-in entry lives on
  its Keys Manager provider card, which is always rendered. The first
  reconcile runs asynchronously right after plugin apply, so for a moment at
  startup the routes are still listed until the first credential read lands.
  When the host credential seam exposes no record listing, all five routes
  stay registered instead of hiding (fail-open, logged).
- A stored grant is `active` when its `access` token is usable and its route
  can serve it: a dated `expires` in the future, or — on `devin` only — no
  `expires` at all, the static-bearer shape its resolver accepts. Devin's CLI
  import writes exactly that record (the imported seat key neither expires nor
  refreshes), while its browser sign-in still derives an expiry from the token;
  such a row shows no expiry time and no countdown. Routes whose resolver
  needs a dated grant report `needs-reauth` on that shape. An `expires` that
  is present but unreadable is a corrupt record, not a static bearer, and the
  route reports `needs-reauth`.
- An expired grant's fate is per route: Devin has no refresh token, so it
  stops until you sign in again; routes with a refresh token renew it on the
  credential seam and keep serving, and stop only when the refresh is rejected
  or no refresh token is stored.
- Devin offers two ways to sign in: the browser authorize page plus a pasted
  callback (nothing listens on the loopback port), and **importing the seat key
  the official Devin CLI already stores** (`devin auth login` →
  `$XDG_DATA_HOME/devin/credentials.toml`, then `~/.local/share`, then the macOS
  Library path). The import is offline and needs no browser. Windsurf Enterprise
  seats have their own login flow, which is not ported.
- Devin's model roster is **credential-scoped**: the committed table carries one
  seed row (`swe-1-6`), and a sign-in lets the route discover the account's real
  models through `GetCliModelConfigs` (served for five minutes; a failed read is
  retried only after that window). A failed read keeps that account's last good
  roster (the seed when none was ever published); a signed-out route and a
  switched account serve the seed — never the previous account's rows — so the
  route never lists nothing and never fails a turn because discovery was slow.
- The transport clients are unofficial and their live endpoints are
  unverified. Their specifics (vendor identities, ToS risk, no image input, no
  Devin refresh) are in
  [the transports package known limits](../packages/llm-omp/docs/known-limits.md).
- The Cloud Code Assist OAuth hub routes `google-gemini-cli` and
  `google-antigravity` were removed with the `@oh-my-pi` 19.4.2 bump (upstream
  omp 19.3+ dropped those providers). Antigravity remains only as the
  `antigravity-cli` ACP route; it is not a stand-in for `google-gemini-cli`.
  Gemini API key / Vertex transports are not reinvented here.

- The Google clients are unofficial and present vendor-internal OAuth
  identities, like the shipped routes. A `401`/`403` on the first live turn with
  a token that looks valid is a stop to report to the maintainers — the client
  is never retried with another identity. Every transport claim in this
  repository is proven against fixtures only; the first live turn is a manual
  smoke check.
- `factory-droid` ships. Its sign-in is a device-code poll — a verification URL
  plus a user code, with no local listener — and the client is unofficial like
  the routes above. The artifact is built through accepted entry-scoped
  substitutions and the size saving is recorded in the transports package; its
  build substitutions, catalog and attribution caveats are in
  [the transports package known limits](../packages/llm-omp/docs/known-limits.md).
- `gitlab-duo` reuses GitLab's own bundled OAuth client and its loopback
  callback is `localhost:8080/callback` with no port fallback: a busy 8080 leaves
  the paste prompt as the only path. Duo must be enabled on the account — a
  `403` on the direct-access bootstrap ends the turn as an auth failure, never as
  an empty answer — and the direct-access token is cached for 25 minutes inside
  the artifact. The rest is in
  [the transports package known limits](../packages/llm-omp/docs/known-limits.md).
- `gitlab-duo-agent` sign-in is paste-only: the browser hands the code to VS
  Code, so you paste the full
  `vscode://gitlab.gitlab-workflow/authentication?code=…&state=…` URL — there is
  no listener and the state is mandatory. Each request starts a fresh workflow
  instead of resuming a socket, tool execution stays on DSH's side (one
  `runMCPTool` in flight at a time), and the catalog offers one static row. The
  rest is in
  [the transports package known limits](../packages/llm-omp/docs/known-limits.md).
- Coverage boundary: `qwen`/alibaba (`alibaba-token-plan`), `zai-coding-cn`
  (zhipu), `xai` and `ollama-cloud` are served through ordinary API-key or
  existing provider routes, not through this OAuth account pool.

## `muse-code`

- `muse-code` needs no transport: the vendored pi-ai `meta` provider already
  serves the Muse models (`openai-responses` against
  `https://api.meta.ai/v1`), and pi-ai ships that provider's own sign-in flow.
- That verification is static: the provider's catalog entry and its client
  source agree on the route and credential shape. No live request was made
  while developing this; the first live call is a manual smoke check, and its
  result is not recorded here.
