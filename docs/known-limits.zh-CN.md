# 已知限制

[English](known-limits.md) | **简体中文** — 返回 [README](../README.md)

Keys Manager 插件当前的设计边界：

- CoreWeave Serverless Inference 在添加时从 DSH 进程环境读取 `COREWEAVE_PROJECT`（即 `<team>/<project>`），并作为静态 `OpenAI-Project` 头写进路由档案，因此请求始终发送添加时设定的项目。要更改项目，请先在 Keys Manager 中释放（停止接管）该提供商，再以新值重启 DSH 并再次添加该提供商。释放时会移除本插件写入、且仍与当前环境变量值相等的 `OpenAI-Project` 值；无法归属的值会保留，并在界面警告中报告；手写的 header 若恰好等于环境变量值，也会按同一规则被移除。插件创建的档案会在下次添加时被移除并重建，接管的档案则保留并重新接管；两种情况都只补齐档案尚未声明的 header，从不覆盖已存储的值。
- OAuth2 账号池已作为增量 1 落地，覆盖七家 pi-ai 支持的提供商；详见下方"OAuth 账户"限制。Anthropic key 池仍管理普通的 `ANTHROPIC_API_KEY`——其 OAuth/联邦令牌路径是独立的账户行，不属于 key 池成员。
- Cloudflare AI Gateway 与 Workers AI 除 API key 外还需要 Cloudflare 账号 ID（AI Gateway 还需网关 ID）。它们被上报为不支持的 key 池，应在 Models 中原生配置。
- 提供商原生云凭据链（例如 Bedrock 路由使用的 AWS profile）不会拆分成单 key 行；这些提供商除非还提供 API key 变量，否则会显示说明性原因。
- 停止接管会还原档案的 `apiKeyEnv`，但用户在 Models 中做的其他提供商修改会保留。停止接管由插件创建的额外提供商的路由档案时，会移除整条路由（包括后续修改）；确认文案中已说明这一点。
- 冷却计数只属于当前 Harness home；不在多个 host 之间共享。
- 重试身份是环境性的：重试 pin 与请求步骤按会话和提供商记录，而不是按 HTTP 请求。同一会话和提供商的多个步骤并发运行时，重试流可能消费不到自己的 pin，或一个结束的步骤可能清掉另一步骤的 pin。没有 `purpose` 的直连流在其窗口开启时也可能消费一个待处理的重试 pin。pin 窗口为 60 秒，它限制了但不消除这种暴露；并发多步骤重试行为仍是尽力而为。

## OAuth 账户（增量 1）

- 经 `llm-pi-ai` seam 的账户登录覆盖该 host 实现了 OAuth 流的七家提供商：Anthropic、GitHub Copilot、Kimi Coding、OpenAI Codex、OpenRouter、Radius、xAI。另有两条路由通过本插件自带的登录客户端登录——Kilo 与 Z.AI Coding Plan，见下方[内置登录](#内置登录kilozai-coding-plan)。在这些路由之外扩展覆盖在 [issue #15](https://github.com/btspoony/dsh-keys-manager/issues/15) 跟踪。
- 授权刷新失败按 fail-loud 处理：账户进入冷却。支持 key 池的路由会回落到该提供商的 key 池；仅有 OAuth 的路由没有 API-key 池，将停止服务，直到重新登录账户。重新认证是手动的——从账户菜单重新登录。
- 每个提供商同时只保留一个活跃授权。
- 条件删除是凭证 seam 不具备的能力：凭证库只提供 `deleteRecord(key)`，没有比较/版本守卫，因此降级或补偿 `llm-pi-ai/<provider>` 投影只能是"先比较、后删除"。原生授权若落在最后一次比较与删除排队入口之间的亚微任务窗口内，即使它已不属于被移除的账户，仍可能被删除。管理器用 seam 每 key 锁内的比较加删除前复读收窄了该窗口，并有回归测试精确固定这一残留行为。上游能力请求见 store issue I-000090（credential seam: compare-and-delete / versioned delete primitive）。
- 增量 1 的选择模型以 key 为中心：该提供商的 API key 构成粘滞/轮询/切换/冷却的选择环，同时只由一条被投影的 OAuth 授权服务该提供商。按账户排名（在账户间轮换）属于后续工作，不在本增量内。

## 内置登录（Kilo、Z.AI Coding Plan）

- 两个流程都是构建时从 `@oh-my-pi/pi-ai@18.18.8` 抽取的非官方客户端。提供商随时可能改动登录端点、scope 或响应；失效会以提供商自己的错误文本出现在登录对话框中，而不会导致崩溃。
- Kilo 的凭据是有效期一年的 bearer token，没有刷新令牌（`refresh: ''`）。它无法在后台续期：过期后从该行重新登录。
- Z.AI Coding Plan 流程最终签发一把 API key（`<id>.<secret>`），不是登录授权。该 key 会以 `oh-my-pi` 为名出现在 Z.AI 控制台中；在控制台删除或轮换它会使对应行失效，之后像普通 key 一样进入冷却。同一流程不覆盖 `zai-coding-cn`（中国区端点），那是独立路由。
- 这些登录只能从 Keys Manager 页面发起。DSH CLI 与 Models 页面都不会触发它们，也不会写入 `llm-pi-ai/<provider>` 授权记录。
- 签发得到的凭据就是该提供商池中的又一行：没有按账户的轮换或排名，与上述七家 pi-ai OAuth 账户一致。

## 传输路由（Devin、Antigravity CLI、Factory Droid、GitLab Duo）

- 五条传输路由（`devin`、`antigravity-cli`、`factory-droid`、`gitlab-duo`、`gitlab-duo-agent`）每一条都在 `llm-omp-transports/<route>` 只保留一条授权：其后没有 key 池，也没有可按账户配置的轮换。
- 只要授权的 `access` 令牌可用且该路由能使用它，状态就是 `active`：要么 `expires` 在未来，要么仅在 `devin` 上完全没有 `expires`（其解析器接受的静态 bearer 形态）。Devin 的 CLI 导入写入的正是这种记录（导入的席位密钥既不失效也不刷新），而浏览器登录仍从令牌推导有效期；这类行不显示有效期与倒计时。需要带有效期授权的路由在同样的记录上会显示 `needs-reauth`。若 `expires` 存在但无法读取，那是损坏的记录而非静态 bearer，路由会上报 `needs-reauth`。
- 授权过期的后果按路由而定：Devin 没有刷新令牌，过期后停止服务，直到重新登录；存有刷新令牌的路由会在凭据 seam 上自动刷新并继续服务，只有刷新被拒或没有存刷新令牌时才停止。
- Devin 提供两种登录方式：浏览器授权页 + 粘贴回调（本机没有监听端口），以及**直接导入官方 Devin CLI 已保存的席位密钥**（`devin auth login` → `$XDG_DATA_HOME/devin/credentials.toml`，其次 `~/.local/share`，再次 macOS 的 Library 路径），后者完全离线、无需浏览器。Windsurf 企业席位的独立登录流程未移植。
- Devin 的模型目录是**按账号授权**的：插件内置表只有一行种子（`swe-1-6`），登录后由 `GetCliModelConfigs` 发现该账号的真实模型列表（结果服务五分钟，失败也只在窗口过后才重试）。发现失败时沿用该账号上一次成功的目录（从未成功过则为种子）；未登录与切换账号一律回落到种子——绝不沿用上一个账号的行——因此路由不会列出空列表，也不会因为发现变慢而让对话失败。
- 各传输客户端都是非官方实现，真实端点均未验证。具体风险（厂商身份、ToS 风险、不转发图片、Devin 无刷新）见[传输包的已知限制](../packages/llm-omp/docs/known-limits.md)。
- 随 `@oh-my-pi` 19.4.2 升级，已移除 Cloud Code Assist OAuth hub 路由
  `google-gemini-cli` 与 `google-antigravity`（上游 omp 19.3+ 已删除这些提供商）。
  Antigravity 仅保留为 `antigravity-cli` ACP 路由，不能当作 `google-gemini-cli`
  的替代。本仓库不会重造 Gemini API key / Vertex 传输。

- `factory-droid` 已发布。其登录方式是设备码轮询——给出验证 URL 与用户码，不使用本地监听器——客户端与上述路由一样是非官方实现。该产物通过已接受的入口级替换构建，体积节省记录在传输包中；其构建替换、目录与归属说明见[传输包的已知限制](../packages/llm-omp/docs/known-limits.md)。
- `gitlab-duo` 复用 GitLab 自带的 OAuth 客户端，其回环回调固定为 `localhost:8080/callback`，没有端口回退：8080 被占用时，粘贴提示是唯一可用的路径。账户必须已启用 Duo——直连引导阶段的 `403` 会以认证失败结束本轮，而不会给出空回答——直连令牌在产物内部缓存 25 分钟。其余内容见[传输包的已知限制](../packages/llm-omp/docs/known-limits.md)。
- `gitlab-duo-agent` 的登录仅支持粘贴：浏览器把授权码交给 VS Code，因此需要粘贴完整的 `vscode://gitlab.gitlab-workflow/authentication?code=…&state=…` URL——没有监听器，且 state 为必填。每个请求都会新建一个 workflow 而不是续用已有 socket，工具执行保留在 DSH 一侧（同时只有一个 `runMCPTool` 在运行），目录只提供一行静态条目。其余内容见[传输包的已知限制](../packages/llm-omp/docs/known-limits.md)。
- 覆盖边界：`qwen`/alibaba（`alibaba-token-plan`）、`zai-coding-cn`（zhipu）、`xai` 与 `ollama-cloud` 通过普通 API-key 或既有提供商路由使用，不经过本 OAuth 账号池。

## `muse-code`

- `muse-code` 不需要传输：随附 pi-ai 的 `meta` 提供商已经服务 Muse 系列模型（`openai-responses` 走 `https://api.meta.ai/v1`），pi-ai 也自带该提供商的登录流程。
- 该结论来自静态验证：提供商的目录条目与其客户端源码在路由形态和凭据形态上一致。开发过程中没有发起真实请求；首次真实调用属于手动冒烟检查，其结果不记录在此。
