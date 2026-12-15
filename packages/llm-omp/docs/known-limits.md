# Known limits

Current limits and risks of the `dsh-llm-omp-transports` component, as shipped
for the `devin`, `antigravity-cli`, `factory-droid`,
`gitlab-duo` and `gitlab-duo-agent` routes. Details and rationale are in the
[package README](../README.md); the bilingual plugin surface lives in the
repository root docs.

## Devin client

- The transport is an **unofficial Devin client**. It presents the released
  Devin CLI identity (`ideName: "devin-cli"`, `ideType: "chisel"`,
  `ideVersion: "3000.11.205"`) and copies the CLI's `connect-go` client header;
  the backend gates behavior on that tuple.
- The MIT license covers the code, not the service. A first live turn rejected
  with `401`/`403` stops the route until the decision recorded as stop
  condition **S4** — never a retry under another identity.
- **Attribution deviates on the handshake.** The chat request must keep the
  `connect-go` client header, so DSH's attribution `user-agent` is filled only
  where a request left the header absent (the header-less `GetUserJwt`
  handshake). Other routes' requests keep full attribution.
- The real Devin endpoints and protocol behavior are **unverified**: tests drive
  Connect frames through the bundled transport with a stubbed `fetch` and never
  call Devin. Treat a first live sign-in and turn as a manual check.
- One grant per route is stored at `llm-omp-transports/devin`.
- **There is no refresh.** The pinned rule declares `refresh "none"`, so the
  record is a static bearer with a derived `expires` (JWT `exp` minus five
  minutes, else one year). An expired or present-but-unreadable `expires` is
  `REAUTH_REQUIRED`; an absent one is served as a static bearer.
- **Sign-in is paste-only** for now: omp completes this login with a Bun-only
  loopback listener on `127.0.0.1:59653`, so this package opens the authorize
  page and asks for the address the browser landed on. Nothing listens on that
  port, so the browser's redirect target fails to load and the code stays in the
  address bar to paste. A full callback URL or `code#state` is state-checked; a
  bare code skips the check (documented weakening of CSRF protection).
- **A second method imports the seat key the official Devin CLI already stores**
  (`devin auth login` → `$XDG_DATA_HOME/devin/credentials.toml`, else
  `~/.local/share`, else the macOS Library path). It is offline and needs no
  browser; the key is accepted only when `api_server_url` is absent or one of
  `server.codeium.com` / `server.enterprise.windsurf.com`, because a key issued
  for another host would not authenticate this route's requests. The key neither
  expires nor refreshes, so the record is a static bearer.
- **Windsurf Enterprise seats are not supported.** omp's `devin-windsurf` login
  drives `windsurf.com/editor/signin` with its own PKCE exchange and a second
  loopback port; that flow is not ported, so such a seat has to use the Devin CLI
  import above.
- **The model roster is discovered per account.** Devin's catalog is
  credential-scoped, so the committed table carries the seed (`swe-1-6`) and the
  route replaces it with the answer of `GetCliModelConfigs` for the signed-in
  grant. The answer is served for five minutes; a failed read is retried only
  after that window, so a down endpoint costs one attempt per window instead of
  one per turn. A failed read keeps that account's last good roster (the seed
  when none was ever published); a signed-out route and a switched account serve
  the seed — never another account's rows — so the route neither publishes an
  empty catalog nor fails a turn because discovery was slow.

## Google / Antigravity

- The Cloud Code Assist OAuth hub routes `google-gemini-cli` and
  `google-antigravity` (and the shared `lib/omp/google.mjs` artifact) were
  removed with the `@oh-my-pi` 19.4.2 bump — upstream omp 19.3+ dropped those
  providers. KeysManager does not reinvent Gemini API key / Vertex transports.
- Antigravity remains only as the `antigravity-cli` ACP route (separate login
  via `antigravity-login`, separate catalog). It is not a rename of
  `google-gemini-cli`.


## Factory Droid

- The route **ships**: the graph that once measured 327 modules / 16 991 893 B
  (issue `I-000253`) is built through the accepted entry-scoped substitutions, at
  228 modules / 2 178 824 B.
- The transport is an **unofficial Factory client**: it presents `factory-cli/1.1.0` plus
  the vendor identity headers the backend gates on.
- **Three entry-scoped build substitutions** keep the artifact at ~2 MB: the model catalog is
  empty for this entry (data only; `models.ts` keeps its real code), `providers/register-builtins`
  is replaced by a verbatim copy of its watchdog wrapper plus the three real streams, and
  `env-api-key`'s `PROVIDER_REGISTRY` half is dropped. **The last one is a known loss:** the
  computed Foundry/ADC/Bedrock env-key resolvers do not exist here. It is unreachable for this
  route (every request carries the stored WorkOS token) and catalog-declared plain variables
  still resolve.
- The install id is generated per process instead of persisted at `~/.omp/install-id`; it only
  feeds telemetry attribution.
- **EU accounts:** the adapter forwards the stored account scope as `oauthIdentity`. Without a
  stored `region` the transport falls back to the token's `external_org_id` claim and the
  global host, so a EU account whose record lost its region talks to the global endpoint.
- No reasoning-effort selector: the pin declares no effort ladder for this provider, so a
  selected effort is refused rather than guessed.
- Images are refused even though 66 of the 77 rows advertise image input.
- The catalog is the KDL registry seed and can be wider than an account's entitlements; a
  401/403 on the first live turn is a product decision, never a retry under another identity.

## GitLab Duo (proxy)

- **The bundled OAuth client is GitLab's own** and GitLab rejects it when the registered
  redirect drifts; `GITLAB_CLIENT_ID` + `GITLAB_REDIRECT_URI` register a custom app, and a
  `GITLAB_TOKEN` personal access token is accepted as the bearer.
- The loopback callback is `localhost:8080/callback` with **no port fallback**: a busy 8080
  surfaces the rule's instructions and leaves the paste prompt as the only path.
- Duo must be enabled for the account: a 403 on the direct-access bootstrap ends the turn as
  an auth failure ("Duo not enabled"), never a silent empty answer.
- The direct-access token is cached 25 minutes **inside the artifact**, keyed on the GitLab
  access token; a refresh rotates it and therefore misses the cache by construction.
- The catalog is the pin's 16-row alias table; each row carries the upstream id and the wire
  it routes to.
- **Unproven in-suite:** the Anthropic inner wire retries a refused turn, so the wire suite
  bounds the turn and asserts the request instead of decoding that SSE; the OpenAI wires and
  the sibling routes cover the decode path.

## GitLab Duo agent

- **Paste-only sign-in:** the browser hands the code to VS Code, so the human pastes the full
  `vscode://gitlab.gitlab-workflow/authentication?code=…&state=…` URL. There is no listener,
  the state is mandatory, and a refresh echoes the `vscode` redirect.
- **A fresh workflow per request** (plan A6): each turn re-seeds the workflow and replays the
  goal transcript instead of resuming a socket; correct but heavier, and sticky resume is a
  follow-up.
- The catalog offers one static row; live model discovery is not implemented, and the server
  may pin another model. `GITLAB_TOKEN` works as the bearer here too.
- **The checkpoint loop is not proven in-suite:** the suite covers the REST bootstrap, the
  bearer, that no socket opens before a workflow exists, and the adapter's tool handoff. The
  fake-socket round trip (start frame, checkpoint deltas, `runMCPTool` reseed, stall restart)
  is a recorded follow-up, and the first live turn is a manual smoke item (the Node 24 global
  `WebSocket` accepts the `{headers}` extension; `webSocketFactory` is the seam).
- Tool execution stays on DSH's side: the server loop yields at every call, so one
  `runMCPTool` action is in flight at a time.

## Model coverage

- Models come from the generated catalogs of the pinned
  `@oh-my-pi/pi-catalog@19.4.9` slices; a model the pin adds later is unknown
  (`UNKNOWN_MODEL`) until the pin and the generated tables are refreshed.
- **Image input is advertised as text-only.** Image and file blocks are
  refused with `CONTENT_UNSUPPORTED` rather than dropped; forwarding is future
  work. Many catalog rows claim image input but are advertised as
  text-only.
- Each route ignores the request knobs its wire cannot carry (for example the
  Antigravity CLI has no `maxTokens` field) rather than failing the call.
- The Antigravity CLI catalog is generated from the pinned `antigravity-cli`
  provider rows; see `src/catalog/antigravity-cli.ts` and the drift gate in
  `tests/build-antigravity.test.ts`.
- The Devin catalog's committed table has one seed row (`swe-1-6`); the account's
  real roster arrives from discovery and carries no reasoning efforts (a selected
  effort is refused by the projection). The projection forwards `maxTokens`,
  `temperature` and `stop` (as `stopPatterns`) and reuses `sessionId` as the
  cascade id; `purpose` is still ignored.

## Turns and tools

- Tool execution happens in DSH, not in the transport. An unhandled tool call
  ends the turn and DSH's tool loop runs the tool; the result is replayed on
  the next request. The adapter never runs a tool.
- Tool declarations travel as MCP definitions. `toolHistory` is accepted but
  cannot be replayed — the active declaration set is what the request
  projects.
- A historical tool call whose arguments are not a JSON object, a malformed
  tool-call event and an unknown event kind fail by name
  (`TOOL_ARGUMENTS_INVALID`, `MALFORMED_TOOL_CALL`, `UNKNOWN_EVENT`).
- A system message that is not part of the leading prompt is refused rather
  than reordered or dropped.

## State

- The per-conversation checkpoint cache is **in-process** (a 128-entry LRU
  inside the bundled omp transport) and is never persisted. A lost, evicted or
  restarted cache rebuilds from the request history, so a multi-step turn
  replays its history.
- Antigravity keeps one piece of per-request state: the `Map` the adapter
  creates for endpoint failover (last-good host, agent/trajectory ids). It is
  per request and never persisted.
- No route state is shared between DSH hosts or Harness homes.

## Build and runtime

- The published artifact depends on **no** `@oh-my-pi/*` package and loads
  under Node (`^22.19 || >=24`) with Node builtins only. `@oh-my-pi/pi-ai`,
  `@oh-my-pi/pi-catalog` and `@oh-my-pi/pi-utils` remain pinned at `19.4.9` and
  are build-time dependencies.
- The build output is drift-gated by `scripts/omp-manifest.json`,
  `tests/build.test.ts` and a CI manifest diff. A pin bump without a rebuild,
  or a shim gap, fails before runtime.
- The generated catalogs are not hand-editable; run
  `pnpm -C packages/llm-omp run generate:catalog` after a pin bump.
- Artifacts built from one pin — `devin`, `antigravity-cli` /
  `antigravity-login`, `factory-droid`, `gitlab-duo` and `gitlab-duo-agent` —
  each with its own calibrated size ceiling and source hashes in
  `scripts/omp-manifest.json`. The GitLab and Factory entries use entry-scoped
  build substitutions and per-entry `pi-utils` extensions.
