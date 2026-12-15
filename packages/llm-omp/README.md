# dsh-llm-omp-transports

A DeepSeek Harness LLM transport component for providers whose wire protocols
the vendored `llm-pi-ai` does not speak. It is published from this repository
as `dsh-llm-omp-transports` and installed as a dependency of
`dsh-keys-manager`: installing the Keys Manager plugin brings this component,
and the plugin page lists both bundle components
(`dsh-keys-manager` and `llm-omp-transports`).

| Fact | Value |
|---|---|
| npm package | `dsh-llm-omp-transports` |
| Plugin id | `llm-omp-transports` |
| Routes | `devin`, `antigravity-cli`, `factory-droid`, `gitlab-duo`, `gitlab-duo-agent` (the seam is provider-generic) |
| Credential scope | `llm-omp-transports/<provider>` — one record per route (`devin`, `antigravity-cli`, `factory-droid`, `gitlab-duo`, `gitlab-duo-agent`) |
| Runtime | Node 24 (the bundle imports Node builtins only) |
| License | MIT |

The plugin registers its own route on the DSH `llm` seam, so it depends on no
upstream DSH change. `@oh-my-pi/pi-ai` and `@oh-my-pi/pi-catalog` are used at
**build time only**: the build inlines the pinned omp transports into one ESM
artifact per route (`lib/omp/devin.mjs`), plus one shared
artifacts for Antigravity CLI (`lib/omp/antigravity-cli.mjs` / `antigravity-login.mjs`), and the published
package imports nothing from `@oh-my-pi/*` or `bun:*` at runtime.

## Devin support status

- **Text streaming** — yes. Assistant text and reasoning are projected onto
  DSH's `StreamChunk` stream, with the per-turn usage the chat frames report.
- **Reasoning streaming** — yes as content; no reasoning-effort selector. Both
  pinned rows advertise no efforts, and a request that selects one is refused
  with `UNSUPPORTED_REASONING_EFFORT`.
- **Tool-call handoff** — yes, native to DSH's tool loop. The transport emits
  the call, finishes the turn `toolUse`, and DSH executes it; the result is
  replayed from history on the next request.
- **Sign-in** — two methods. Either paste the callback: the pinned omp login is
  a declarative `oauth-code` rule whose loopback listener is Bun-only, so this
  package opens the authorize page and asks for the address the browser landed
  on (or just the code). Or import the seat key the official Devin CLI already
  stores (`devin auth login` → `credentials.toml`), which is offline and needs
  no browser. There is **no refresh** (`refresh "none"`): an expired grant
  demands a new sign-in, and an imported key is a static bearer.
- **Models** — the committed table is the pinned catalog's one-row seed
  (`swe-1-6`); Devin's roster is credential-scoped, so a signed-in route
  replaces it with `GetCliModelConfigs` for that account. The answer is served
  for five minutes (a failure included); a failed read keeps that account's last
  good roster, and a signed-out route or a switched account serves the seed
  rather than the previous account's rows.
- **Route** — `devin`, declared configurable so the Models page has a
  `providers.devin` profile with an allow-list.
- **Images** — not yet: text-only input, image blocks refused
  with `CONTENT_UNSUPPORTED`.

## Google / Antigravity support status

Upstream omp 19.3+ removed the Cloud Code Assist OAuth transports
(`google-gemini-cli` and `google-antigravity`). This package **does not**
re-register those routes and does **not** invent a Gemini API-key or Vertex
transport here — those wires are ordinary HTTP and belong outside the omp-only
transport set.

Antigravity remains as the ACP route `antigravity-cli` (the official `agy`
CLI). It is not a rename of `google-gemini-cli`: different login, different
credential record, different model table.

## Factory Droid support status

- **Text streaming** — yes, including reasoning parts and usage.
- **Wires** — four protocols behind one proxy, selected by the model **id** inside the
  artifact (Anthropic Messages for Claude rows, the Responses API for GPT/Grok, Chat
  Completions for Kimi/GLM/DeepSeek, native generateContent for Gemini). The plugin never
  chooses a backend, and rows carry no base URL: the transport derives the per-wire proxy
  path and honours the account's residency host.
- **Sign-in** — WorkOS **device code**: the flow shows the verification page and the user
  code, the human approves in the browser, and the poll completes the grant. No listener and
  no paste; the attempt's own signal is the only cancellation channel.
- **Refresh** — yes: one refresh inside a 60 s window under the credential store's per-key
  lock, keeping the account scope (`orgId`/`region`/`inferenceRegion`), which the adapter
  forwards to the transport as `oauthIdentity` so a EU account gets its own host.
- **Catalog** — 77 rows from the KDL registry seed (`models.json` has no factory-droid key),
  zero-cost Factory credits.
- **Build** — the graph needs three **entry-scoped build substitutions** (empty catalog data,
  a lean provider registry, a lean env-key map) to fit its ceiling; see the limits below.

## GitLab Duo support status

Two routes over GitLab's AI surface, both registered from one catalog pin.

**`gitlab-duo` (proxy).** The transport POSTs for a direct-access token, substitutes the
row's `upstreamModelId` and delegates to one of three generic wire transports
(Anthropic Messages, OpenAI Responses, Chat Completions) through GitLab's gateway.

- 16 catalog rows carrying the upstream id, the wire and the full compat object.
- **Sign-in** — OAuth code with PKCE, the loopback listener on `localhost:8080/callback`
  **without port fallback** (the redirect is registered exactly) and a paste prompt as the
  fallback path. `GITLAB_CLIENT_ID`/`GITLAB_REDIRECT_URI` support a custom OAuth app, and a
  `GITLAB_TOKEN` personal access token works as the bearer.
- **Refresh** — one refresh inside a 60 s window; the artifact's direct-access token cache
  is keyed on the GitLab token, so a rotated token misses it by construction.

**`gitlab-duo-agent` (Duo Workflow).** One WebSocket workflow per turn; GitLab's
server-side loop yields at every tool call, so DSH's native tool loop executes them and the
next turn replays the result through the goal transcript.

- 1 static row (`claude_sonnet_4_6_vertex`, 1M context); live model discovery is not
  implemented, and the server may pin another model on its side.
- **Sign-in** — paste-only: the browser hands the code to VS Code, so the human pastes the
  full `vscode://gitlab.gitlab-workflow/authentication?code=…&state=…` URL. The state is
  mandatory (no listener means it is the only thing tying the paste to the attempt), and a
  refresh echoes the `vscode` redirect.
- **Session state** — a fresh map per request (plan A6): each turn re-seeds a workflow and
  replays the transcript instead of resuming another turn's socket. Correct but heavier;
  sticky resume is a follow-up.

## Hard constraints

- **Pinned, build-time-only omp.** `@oh-my-pi/pi-ai` and `@oh-my-pi/pi-catalog`
  are pinned to `18.18.8` and declared as devDependencies. No runtime package
  may import them: `tests/build.test.ts` checks that every static import of the
  shipped artifact is a Node builtin.
- **Node 24 load.** The artifact is imported through a plain Node ESM loader
  with no Bun global present, and must expose its stream export. The Bun and
  `@oh-my-pi/pi-utils` surface the bundled graph reaches is covered by the
  shims in `scripts/omp-shim/`; a missing shim symbol or a new shim category
  fails the build.
- **Drift gate.** `scripts/omp-manifest.json` records the pinned versions, the
  measured artifact, the shim surface and the hashes of every source the
  transport depends on, plus the shim symbols the esbuild graph actually
  reaches. `tests/build.test.ts` re-checks all of it, and CI asserts the
  committed manifest is unchanged after a build, so an omp bump that changes
  the contract shows up as a reviewable manifest diff before it can reach a
  request.
- **Generated catalogs.** The model tables (`devin`,
  `antigravity-cli`, `factory-droid`, `gitlab-duo`, `gitlab-duo-agent`) are
  generated from the pinned catalog and are not hand-edited. An omp or catalog
  bump requires `pnpm -C packages/llm-omp run generate:catalog`.

## Limits and risks

- **Real endpoints unverified.** The login, refresh and agent endpoint shapes
  are ported from the pinned omp sources; this repository's tests replay
  recorded fixtures and never call the providers, so live behavior is
  unverified until it is exercised against a real account.
- **In-process checkpoint cache.** Per-conversation checkpoints live in a
  module-level, in-process LRU (128 conversations) inside the bundled omp
  transport. Nothing is persisted: an evicted or lost checkpoint rebuilds from
  the request history, exactly like the first request after a restart, and a
  multi-step tool turn must replay its history.
- **Image input is advertised as text-only.** Forwarding is future work; until
  it lands the projection refuses non-text blocks instead of silently dropping
  them. Many pinned catalog rows claim image support but are
  advertised text-only.
- **Tool handoff runs in DSH's own loop.** A turn that needs a tool ends with
  the tool call; DSH's loop executes it and the result is replayed on the
  follow-up request. Tool declarations travel as MCP definitions, and
  `toolHistory` is accepted but cannot be replayed (the active tool set is the
  projection).
- **Advisory request knobs are ignored.** Each route forwards only the knobs
  its wire carries; the rest of DSH's `maxTokens`/`temperature`/`stop`/
  `purpose` never reaches the wire.
- **Unofficial Devin client.** The transport presents the released Devin CLI
  identity (`ideName: "devin-cli"`, `ideType: "chisel"`, `ideVersion:
  "3000.11.205"`) and a `connect-go` client header the omp sources copy from the
  CLI. A first live turn rejected with `401`/`403` stops the route until a
  product decision, never a retry under another identity.
- **Attribution deviates on one call.** The Devin chat request must keep the
  transport's own `connect-go` client header — the backend gates on it. The
  header-less `GetUserJwt` handshake has no identity of its own, so the adapter
  fills DSH's attribution `user-agent` only where a header is absent. Other
  routes' requests keep full attribution.
- **Devin has no refresh.** The pinned rule declares `refresh "none"`, so the
  record is a static bearer with a derived `expires` (JWT `exp` minus five
  minutes, else one year). An expired or corrupt record is `REAUTH_REQUIRED`,
  not renewed. Because the omp loopback listener is Bun-only and the browser
  half is untestable offline, the flow is paste-only for now; a bare pasted
  code skips the state check (the page is the only place the state could
  travel).

- **The Factory Droid artifact strips the registry-derived env-key map.** Its graph would
  otherwise pull omp's whole provider registry, so one entry-scoped substitution keeps the
  pin's `getEnvApiKey` but not the `PROVIDER_REGISTRY` half — the computed Foundry/ADC/Bedrock
  resolvers are gone. That path is unreachable for this route (every request carries the
  stored WorkOS token), and a catalog-declared plain variable (`OPENAI_API_KEY`, …) still
  resolves. The install id is per-process rather than persisted for the same reason: the
  transport must not write to a user's home.
- **Antigravity CLI only.** The Cloud Code Assist OAuth hub routes
  (`google-gemini-cli` / `google-antigravity`) and `lib/omp/google.mjs` were
  removed with omp 19.4.2. The remaining Google-adjacent surface is the
  `antigravity-cli` ACP route (see support status above).


## Develop and test

```sh
pnpm -C packages/llm-omp typecheck
pnpm -C packages/llm-omp build
pnpm -C packages/llm-omp test
pnpm -C packages/llm-omp run generate:catalog
```

`build` bundles the pinned omp graphs from the `scripts/omp-entry*.ts` entries
into `lib/omp/*.mjs` (devin, antigravity-cli/login, factory-droid,
gitlab-duo/agent) and rewrites `scripts/omp-manifest.json`; run it before
`test` after a pin or shim change. CI runs the same sequence and then fails if
the committed manifest drifted.

The install proof lives at the repository root and needs `pnpm` and `dsh` on
`PATH`:

```sh
node scripts/verify-install.mjs
```

It packs both packages, installs the root tarball into a fresh DSH profile,
and asserts that the composed profile carries both loader rows
(`dsh-keys-manager` and `llm-omp-transports`). It does not exercise the
plugin-manager UI or any provider network behavior.

## Release

This package is released from the same release PR and carries the same version
as `dsh-keys-manager`; the root `CHANGELOG.md` and its generated sections cover
the root package only. A release-prep run writes one version to both
`package.json` files, and the Release workflow publishes both and pushes the
`dsh-llm-omp-transports@<version>` tag.
The root [release docs](../../docs/release.md) describe the full flow.

Package documentation is English-only; the root `README.md` /
`README.zh-CN.md` and the root `docs/*.zh-CN.md` files carry the bilingual
plugin surface.

## License

Released under the [MIT License](../../LICENSE).

- **The GitLab Duo proxy is the largest artifact.** It bundles three production wire
  transports plus GitLab's gateway shim, which is why its ceiling is the package's highest;
  the same entry-scoped substitutions keep the model catalog and the builtin registry out.
- **Duo's Anthropic inner wire is not proven end-to-end in the suite.** The transport retries
  a refused turn on that wire, so the test bounds the turn and asserts the request; the SSE
  decode itself is exercised through the OpenAI wires and by the sibling routes' suites.
- **`gitlab-duo-agent`'s checkpoint loop is not proven in-suite.** The suite proves the REST
  bootstrap, the bearer, and that no socket opens before a workflow exists, plus the adapter's
  tool handoff contract; the fake-socket round trip (start frame, checkpoint deltas,
  `runMCPTool` reseed, stall restart) needs a scripted nine-call bootstrap and a checkpoint
  corpus, and is the recorded follow-up. The first live turn is a manual smoke item.

## Deferred

`factory-droid` **ships** in this component: the 17 MB graph that kept it out of the earlier
plan (issue `I-000253`) is built through the accepted, drift-gated build substitutions, so the
issue is resolved by that work rather than bypassed. What remains deferred is narrower:

- **Sticky GitLab Duo workflow resume.** Each turn re-seeds a workflow and replays the goal
  transcript instead of resuming the previous socket; correct but heavier, and the in-memory
  session map that would resume it is a follow-up.
- **The live transcript proof for `gitlab-duo-agent`.** The fake-socket checkpoint round trip
  (start frame, checkpoint deltas, `runMCPTool` reseed, stall restart) needs a scripted REST
  bootstrap plus a checkpoint corpus, and the first live turn is a manual smoke item.
- **The Duo Anthropic inner wire's SSE decode** — the wire retries a refused turn, so its
  suite bounds the turn and asserts the request instead of the stream.
