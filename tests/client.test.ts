import { beforeAll, describe, expect, test, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import React from 'react'
import { apply } from '../src/client/index'
import { LOCALE_DICTS } from '../src/client/locales'
import { createStore } from '../src/client/store'
import { QUOTA_RETRY_MS, QUOTA_TTL_MS, cooldownMinutes, cooldownMs, graceMinutes, graceMs, quotaNeedsRefresh } from '../src/client/format'
import { RuntimeContext } from '../src/client/runtime'
import { KeysManagerBody, KeysManagerCard, managedChipLayout, managedChipPlaced, oauthCapable, originOf } from '../src/client/ui'
import type { AccountAttemptView, ClientContext, KeyView, LocaleDicts, ProviderView, QuotaView, QuotaWindowId, QuotaWindowView, RpcResult, Runtime, StateView, TransportAccountView } from '../src/client/types'

function makeState(): StateView {
  return {
    now: Date.now(),
    writable: true,
    settings: {
      retryCount: 2,
      baseCooldownMs: 300000,
      recoveryGraceMs: 600000,
      maxCooldownMs: 604800000,
      stickySession: true,
      autoSwitch: true,
    },
    providers: [
      {
        provider: 'zai-coding-cn',
        displayName: 'Z.AI Coding CN',
        source: 'dsh',
        managed: true,
        configured: true,
        active: true,
        supported: true,
        settingsNs: 'llm-pi-ai',
        settingsPath: ['providers', 'zai-coding-cn'],
        apiKeyEnv: 'KEYSMGR_ZAI_CODING_CN_AAAAAA',
        brokerRef: 'KEYSMGR_ZAI_CODING_CN_AAAAAA',
        bindingHealthy: true,
        extra: false,
        extraId: null,
        api: null,
        baseURL: 'https://open.bigmodel.cn/api/coding/paas/v4',
        env: ['ZAI_CODING_CN_API_KEY'],
        defaultBaseURL: null,
        nativeAuth: { env: ['ZAI_CODING_CN_API_KEY'], oauth: false },
        models: [],
        keyCount: 1,
        healthyKeyCount: 1,
        status: 'active',
        keys: [
          {
            id: 'k_aaaaaaaa',
            alias: 'Imported',
            status: 'active',
            enabled: true,
            createdAt: 1,
            lastUsedAt: 2,
            cooldownUntil: 0,
            failureLevel: 0,
            consecutiveFailures: 0,
            totalUses: 1,
            totalFailures: 0,
            importedFrom: 'ZAI_CODING_CN_API_KEY',
            valueMissing: false,
            kind: 'api-key',
          },
        ],
      },
      {
        provider: 'deepinfra',
        displayName: 'DeepInfra',
        source: 'extra',
        managed: false,
        configured: false,
        active: false,
        supported: true,
        settingsNs: 'llm-pi-ai',
        settingsPath: ['providers', 'deepinfra'],
        apiKeyEnv: null,
        brokerRef: null,
        extra: true,
        extraId: 'deepinfra',
        api: 'openai-completions',
        baseURL: 'https://api.deepinfra.com/v1/openai',
        env: ['DEEPINFRA_API_KEY'],
        defaultBaseURL: 'https://api.deepinfra.com/v1/openai',
        nativeAuth: null,
        models: [{ id: 'm', name: 'M' }],
        keyCount: 0,
        healthyKeyCount: 0,
        status: 'unmanaged',
        keys: [],
      },
    ],
    managedCount: 1,
    keyCount: 1,
    healthyKeyCount: 1,
    coolingKeyCount: 0,
    pausedKeyCount: 0,
    bindingsCount: 1,
    warnings: [],
  }
}

interface Harness {
  ctx: ClientContext
  calls: Array<{ channel: string; endpoint: string; payload: unknown }>
  registrations: Array<{ options: { name: string; key?: string }; component: unknown }>
  dictionaries: { value?: LocaleDicts }
  cleanups: Array<() => void>
}

/**
 * One RPC answer, or a per-endpoint answer so a test can fail exactly one call
 * while every other read still returns the state snapshot.
 */
type RpcAnswer = RpcResult | ((endpoint: string) => RpcResult)

function makeContext(answer: RpcAnswer = { ok: true, value: makeState() }): Harness {
  const calls: Harness['calls'] = []
  const registrations: Harness['registrations'] = []
  const dictionaries: Harness['dictionaries'] = {}
  const cleanups: Harness['cleanups'] = []
  // Dictionary values the UI tests resolve (N5): a stub t that echoes key
  // names can never catch a copy regression, so the surface under test is
  // rendered with real dictionary values.
  const labels: Record<string, string> = {
    nav: '密钥管理',
    accountIdentity: '账户',
    accountProjected: '服务中',
    adoptAccountTitle: '使用 OAuth 账户登录后即可使用该 Provider。',
    // Round-4 nit I-000087: the account row menu entries are located by
    // their resolved values, not by the stub's key-name echo.
    accountReauth: '重新认证',
    accountActivate: '设为当前',
    // Round-4 finding 4 (I-000085): both empty bodies resolve real copy so
    // the capability branch is asserted by value.
    noKeys: '还没有密钥。添加一个后即可使用该 Provider。',
    noKeysAccount: '还没有账户。添加一个账户后即可使用该 Provider。',
    // R5-N2: the whole login status set resolves real copy, so the dialog
    // assertions locate terminal/pending states by their values instead of
    // the stub's key-name echo.
    loginBrowserOpen: '在浏览器中打开',
    loginFlowEnded: '本次登录流程已结束，请关闭窗口后重新开始。',
    loginReady: '登录成功。',
    loginPending: '等待授权…',
    loginFailed: '登录失败',
    uses: '使用 {n} 次',
    failures: '失败 {n} 次',
    // R7 nit: the account-row status pill is asserted through the resolved
    // copy, so the whole visible status set is resolved — never the stub's
    // key-name echo. I-000105: `keyStatusPaused` joins the set so a paused
    // row can never fall back to rendering its key name.
    keyStatusActive: '正常',
    keyStatusCooling: '冷却中',
    // R9 nit: the cooling row's window lines are asserted through their
    // resolved copy, so the stub carries the same template the zh dictionary
    // registers (`{time} 恢复`).
    coolingUntil: '{time} 恢复',
    keyStatusPaused: '已暂停',
    keyStatusMissing: '凭证缺失',
    keyStatusEmpty: '暂无密钥',
    keyStatusUnmanaged: '未接管',
    unmanaged: '未接管',
    // C6-2: the flow-less route renders the unsupported headline; resolve
    // the real dictionary value instead of the key echo.
    unsupported: '暂不支持密钥池',
    // Round-3 N2: the delete-account copy is asserted through its
    // distinguishing phrases, so the stub resolves the real values.
    deleteAccountBody: '这会从凭证库中删除该账户保存的 OAuth 授权。如果它是当前账户，该 Provider 路由将停用它并回落到 API-key 池；Provider 仍保持接管状态。',
    deleteAccountBodyNoKeys: '这会从凭证库中删除该账户保存的 OAuth 授权。该路由没有 API-key 池，删除后将停止服务，直到重新登录账户。',
    // R6 nit: the last stub-echo locators now resolve real copy as well, so
    // every action these tests click is found by the text the UI renders —
    // never by the key-name echo of a translation the stub does not carry.
    addKey: '添加密钥',
    addAccount: '添加账户',
    // issue #15: the in-process sign-in surface resolves its own copy.
    signInAgain: '重新登录',
    loginPasteHint: '从浏览器地址栏复制完整 URL，或只粘贴授权码。',
    adopt: '接管 Provider',
    signingIn: '正在登录…',
    loginPromptSubmit: '提交',
    delete: '删除',
    testKey: '测试连接',
    testRunning: '测试中…',
    testPassed: '连接正常 · {ms} ms',
    testFailed: '连接失败：{error}',
    // QC N6: the failure copy resolves real values too, so a deadline or an
    // answer without a reason is asserted by the text the UI renders.
    testTimedOut: '测试超时，未收到结果',
    testFailedUnknown: '测试未完成，未返回原因',
    // Transport account surface (`llm-omp-transports/<route>`): every copy the
    // row renders resolves its real zh value, so the assertions below locate
    // the section, status pill and dialogs by rendered text.
    managed: '已接管',
    available: '可添加 Providers',
    // Registered so the negative assertions can fail: an unregistered key
    // renders as the raw key, which none of the copy checks would catch.
    configured: '已配置',
    notConfigured: '未配置',
    transportEmpty: '还没有传输账户。',
    noSearch: '换个关键词试试。',
    managedEmpty: '还没有接管的 Provider。从下方选择一个开始。',
    summaryEmpty: '尚未接管任何 Provider。在插件详情中搜索并接管。',
    summaryText: '已接管 {providers} 个 Provider，共 {keys} 个密钥 · 单会话固定 + Round Robin',
    transportTag: '传输',
    pluginBuiltin: '插件内置',
    transportProviderHint: '该路由由传输插件提供，凭证就在本卡片中管理。',
    transportSignIn: '登录',
    transportExpires: '有效期至 {time}',
    transportStatusActive: '正常',
    transportStatusExpired: '过期（将自动续期）',
    transportStatusNeedsReauth: '需重新登录',
    transportStatusSignedOut: '未登录',
    transportRemoveTitle: '移除 {name} 传输账户？',
    transportRemoveBody: '这会从凭证库中删除该传输路由保存的授权，并取消仍在进行的登录；路由自身不会重建它。要恢复服务需要重新登录。',
    // The transport card's model picker: its copy resolves the real values so
    // the collapsed summary, the loading line and the failure branch are found
    // by rendered text.
    transportModels: '模型',
    transportModelsAll: '全部模型',
    transportModelsSelected: '已选 {n}/{total}',
    transportModelsLoading: '正在加载模型…',
    transportModelsClear: '清除选择',
    transportModelsHint: '不勾选任何模型表示使用全部模型；保存后该路由的模型列表随之收窄。',
    // I-000274: the empty list's explanation resolves real copy too.
    transportModelsMissingCatalog: '已安装的传输构建没有为该路由提供模型目录；列表会一直为空，直到重新构建或升级 dsh-llm-omp-transports。',
    reload: '重试',
    save: '保存',
    saving: '保存中…',
    // Provider quick filter: the chip row resolves its real copy, so the set
    // and order are asserted by the value the UI renders.
    filterAll: '全部',
    filterBuiltin: '内置',
    filterPlugin: '插件',
    filterOauth: '支持 OAuth',
    filterTransport: '传输',
    filterGroup: '筛选',
    // Unattributed request chip: the label and its explanation resolve the real
    // copy, so the row is asserted by what it renders.
    unattributed: '{n} 无归属',
    unattributedHint: '该路由在归属读取尚未落地（或已失败）期间应答的流尝试数；失败转移重试会各计一次，故单个请求可能被计多次。读取完成归属后清零。',
    availableEmpty: '没有匹配的 Provider。',
    // Managed section: its empty body distinguishes "none exist" from "the
    // active chip or the query hides them", so all values resolve real copy.
    managedFilteredEmpty: '当前筛选下没有已接管的 Provider。',
    cancel: '取消',
    deleteConfirm: '确认删除',
    deleting: '删除中…',
    // Plan usage (issue #22): the row line resolves its own copy, and the reset
    // countdown resolves the duration keys it formats. A pending, error or
    // probe-reported absent state has no copy by design; `natively-managed` and
    // the no-probe route (issue #62) do have one.
    quotaNativelyManaged: '由 DSH 原生管理',
    quotaNoProbe: '该路由暂不显示用量',
    quotaNotReported: '未报告',
    quotaResetDue: '已到重置时间',
    quotaSignInAgain: '请重新登录',
    quotaStale: '数据较旧',
    quotaCompactHint: '该 Provider 各账号中最紧的计划用量窗口；展开卡片查看每个账号。',
    // The countdown formats through these; a day-based offset here is chosen
    // away from a whole-day boundary so the rounded label is deterministic.
    timeSeconds: '{n} 秒',
    timeMinutes: '{n} 分钟',
    timeHours: '{n} 小时',
    timeDays: '{n} 天',
  }
  const t = (key: string, params: Record<string, string | number> = {}): string => {
    const template = labels[key] ?? key
    return String(template).replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? `{${name}}`))
  }
  const ctx: ClientContext = {
    connection: {
      rpc: {
        async call(channel, endpoint, payload) {
          calls.push({ channel, endpoint, payload })
          return typeof answer === 'function' ? answer(endpoint) : answer
        },
      },
    },
    locale: {
      register(_ns, dicts) {
        dictionaries.value = dicts
        return () => {}
      },
      bind() {
        return t
      },
      subscribe() {
        return () => {}
      },
      getSnapshot() {
        return { active: 'zh', locales: [], revision: 1 }
      },
    },
    slots: {
      inject(_key, callback) {
        const cleanup = callback()
        if (typeof cleanup === 'function') cleanups.push(cleanup)
        return () => {}
      },
      register(options, component) {
        registrations.push({ options: options as { name: string; key?: string }, component })
        return () => {}
      },
    },
    on() {
      return () => {}
    },
    effect(effect, label) {
      if (label !== undefined && label.includes('lifecycle')) return () => {}
      const cleanup = effect()
      if (typeof cleanup === 'function') cleanups.push(cleanup)
      return () => {}
    },
  }
  return { ctx, calls, registrations, dictionaries, cleanups }
}

describe('client registration', () => {
  test('registers the plugin-detail card, three provider badges, and dictionaries', () => {
    const harness = makeContext()
    apply(harness.ctx)

    const config = harness.registrations.find(entry => entry.options.name === 'plugins.bundle.config')
    const cards = harness.registrations.filter(entry => entry.options.name === 'settings.models.provider-card')
    expect(config).toBeDefined()
    expect(config?.options.key).toBe('dsh-keys-manager')
    expect(harness.registrations.some(entry => entry.options.name === 'settings.section')).toBe(false)
    expect(cards).toHaveLength(3)
    expect(cards.map(entry => entry.options.key).sort()).toEqual(['llm-deepseek', 'llm-deepseek-api-key', 'llm-pi-ai'])

    const dicts = harness.dictionaries.value
    expect(dicts).toBeDefined()
    expect(Object.keys(dicts!.zh).sort()).toEqual(Object.keys(dicts!.en).sort())
    for (const [key, value] of Object.entries(dicts!.zh)) expect(typeof value).toBe('string')
    for (const [key, value] of Object.entries(dicts!.en)) expect(typeof value).toBe('string')
    expect(dicts!.zh.modelsBadge).toContain('{n}')
    expect(dicts!.en.modelsBadge).toContain('{n}')
    expect(dicts!.zh.deleteTitle).toContain('{alias}')
    expect(dicts!.en.deleteTitle).toContain('{alias}')
    expect(dicts!.zh.releaseTitle).toContain('{provider}')

    for (const cleanup of harness.cleanups.reverse()) cleanup()
  })

  test('the registered dictionaries carry the OAuth account key set in both languages', () => {
    // N3/N-C: key-set + non-empty assertion. The key set is derived from
    // the surfaces under test — the login dialog, the account row menu
    // (including the projection badge), and the delete-account dialog —
    // and must exist in the live registration source (LOCALE_DICTS) for
    // both languages, without mirroring every translation literal here.
    const oauthKeys = [
      'addAccount',
      'accountIdentity',
      'accountProjected',
      'accountReauth',
      'accountActivate',
      'adoptAccountTitle',
      'loginTitle',
      'loginPending',
      'loginBrowserOpen',
      'loginPromptTitle',
      'loginPromptSubmit',
      'loginFailed',
      'loginFlowEnded',
      'loginReady',
      'deleteAccountTitle',
      'deleteAccountBody',
      'deleteAccountBodyNoKeys',
      'noKeysAccount',
    ]
    const harness = makeContext()
    apply(harness.ctx)
    const dicts = harness.dictionaries.value
    expect(dicts).toBeDefined()
    for (const key of oauthKeys) {
      expect(typeof dicts!.en[key]).toBe('string')
      expect(dicts!.en[key]!.length).toBeGreaterThan(0)
      expect(typeof dicts!.zh[key]).toBe('string')
      expect(dicts!.zh[key]!.length).toBeGreaterThan(0)
      expect(dicts!.en[key]).not.toBe(dicts!.zh[key])
    }
    // Counter-parts asserted individually, never as a joined string.
    expect(dicts!.en.deleteAccountTitle).toContain('{alias}')
    expect(dicts!.zh.deleteAccountTitle).toContain('{alias}')
    expect(dicts!.en.deleteAccountBody).not.toBe(dicts!.en.deleteAccountBodyNoKeys)
    expect(dicts!.zh.deleteAccountBody).not.toBe(dicts!.zh.deleteAccountBodyNoKeys)
    for (const cleanup of harness.cleanups.reverse()) cleanup()
  })

})

describe('client store', () => {
  test('loads state and calls Remote methods through /api', async () => {
    const harness = makeContext()
    const store = createStore(harness.ctx)
    expect(store.getSnapshot().status).toBe('idle')
    await store.load()
    expect(store.getSnapshot().status).toBe('ready')
    expect(store.getSnapshot().state?.managedCount).toBe(1)
    expect(harness.calls[0]).toEqual({ channel: '/api', endpoint: 'keysManager/getState', payload: { args: {} } })

    const outcome = await store.call('addKey', { provider: 'zai-coding-cn', alias: 'second', value: 'sk-second' })
    expect(outcome.ok).toBe(true)
    expect(harness.calls.at(-1)?.endpoint).toBe('keysManager/addKey')

    const callsBefore = harness.calls.length
    const before = store.getSnapshot().now
    store.tick()
    expect(store.getSnapshot().now).toBeGreaterThanOrEqual(before)
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(harness.calls.length).toBe(callsBefore + 1)
    expect(harness.calls.at(-1)?.endpoint).toBe('keysManager/getState')
  })

  test('tick refreshes cooldown-derived status from the Host', async () => {
    const harness = makeContext()
    const cooling = makeState()
    cooling.providers[0].status = 'cooling'
    cooling.providers[0].keys[0].status = 'cooling'
    cooling.providers[0].keys[0].cooldownUntil = Date.now() + 60_000
    cooling.providers[0].healthyKeyCount = 0
    cooling.healthyKeyCount = 0
    cooling.coolingKeyCount = 1
    const active = makeState()
    let calls = 0
    harness.ctx.connection.rpc.call = async () => ({ ok: true, value: calls++ === 0 ? cooling : active })
    const store = createStore(harness.ctx)
    await store.load()
    expect(store.getSnapshot().state?.providers[0].status).toBe('cooling')
    store.tick()
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(store.getSnapshot().state?.providers[0].status).toBe('active')
    expect(store.getSnapshot().state?.coolingKeyCount).toBe(0)
  })

  test('a load started before a mutation cannot overwrite the mutation result', async () => {
    const harness = makeContext()
    let releaseLoad!: () => void
    const gate = new Promise<void>(resolve => { releaseLoad = resolve })
    let getStateCalls = 0
    harness.ctx.connection.rpc.call = async (channel, endpoint, payload) => {
      if (endpoint === 'keysManager/getState') {
        getStateCalls += 1
        if (getStateCalls === 1) await gate
        const state = makeState()
        state.managedCount = getStateCalls === 1 ? 1 : 2
        return { ok: true, value: state }
      }
      const state = makeState()
      state.managedCount = 2
      return { ok: true, value: state }
    }
    const store = createStore(harness.ctx)
    const loading = store.load()
    await new Promise(resolve => setTimeout(resolve, 0))
    const outcome = await store.call('addKey', { provider: 'zai-coding-cn', alias: 'second', value: 'sk-second' })
    expect(outcome.ok).toBe(true)
    expect(store.getSnapshot().state?.managedCount).toBe(2)
    releaseLoad()
    await loading
    expect(store.getSnapshot().state?.managedCount).toBe(2)
  })

  test('refresh does not race an in-flight mutation', async () => {
    const harness = makeContext()
    const original = harness.ctx.connection.rpc.call
    let release!: () => void
    const gate = new Promise<void>(resolve => { release = resolve })
    harness.ctx.connection.rpc.call = async (channel, endpoint, payload) => {
      if (endpoint === 'keysManager/addKey') await gate
      return original(channel, endpoint, payload)
    }
    const store = createStore(harness.ctx)
    await store.load()
    const callsBefore = harness.calls.length
    const pending = store.call('addKey', { provider: 'zai-coding-cn', alias: 'second', value: 'sk-second' })
    await new Promise(resolve => setTimeout(resolve, 0))
    await store.load()
    expect(harness.calls.length).toBe(callsBefore)
    release()
    await pending
    await store.load()
    expect(harness.calls.at(-1)?.endpoint).toBe('keysManager/getState')
  })

  test('surfaces a failed Remote answer as an error', async () => {
    const harness = makeContext({ ok: false, error: { message: 'no credential store' } })
    const store = createStore(harness.ctx)
    await store.load()
    expect(store.getSnapshot().status).toBe('error')
    expect(store.getSnapshot().error).toBe('no credential store')
    const outcome = await store.call('getState', {})
    expect(outcome.ok).toBe(false)
    if (!outcome.ok) expect(outcome.error).toBe('no credential store')
  })
})


describe('policy form conversions', () => {
  test('preserves sub-minute cooldown and grace precision', () => {
    expect(cooldownMinutes(30_000)).toBe(0.5)
    expect(cooldownMinutes(90_000)).toBe(1.5)
    expect(cooldownMs(1.5)).toBe(90_000)
    expect(graceMinutes(90_000)).toBe(1.5)
    expect(graceMs(1.5)).toBe(90_000)
  })
})


describe('mutation ordering', () => {
  test('a later failed mutation keeps the earlier successful snapshot', async () => {
    const harness = makeContext()
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      if (endpoint === 'keysManager/addKey') {
        const state = makeState()
        state.managedCount = 2
        state.keyCount = 2
        return { ok: true, value: state }
      }
      return { ok: false, error: { message: 'update failed' } }
    }
    const store = createStore(harness.ctx)
    const first = store.call('addKey', { provider: 'zai-coding-cn', alias: 'second', value: 'sk-second' })
    const second = store.call('updateKey', { provider: 'zai-coding-cn', keyId: 'k_aaaaaaaa', patch: { enabled: false } })
    const [firstResult, secondResult] = await Promise.all([first, second])
    expect(firstResult.ok).toBe(true)
    expect(secondResult.ok).toBe(false)
    expect(store.getSnapshot().state?.managedCount).toBe(2)
    expect(store.getSnapshot().error).toBe('update failed')
    expect(store.getSnapshot().busy).toBeNull()
  })

  // PR #26 review round 12: a dropped mutation view was re-read only from
  // `stateOutcome` and the row test's `finally`. A queued mutation behind it
  // that failed drained the queue without reading the dropped change, so the
  // successful rename stayed invisible until the next tick.
  test('a dropped mutation view is re-read when the queue drains on a failure', async () => {
    const state = makeState()
    const accountA = { ...makeOauthKey(), id: 'k_oauthA', alias: 'Account A', projected: true }
    const accountB = { ...makeOauthKey(), id: 'k_oauthB', alias: 'Account B' }
    state.providers[0] = { ...makeOauthProvider(), keys: [accountA, accountB] }
    // Inside the borrow window the host's route carries B's borrowed grant.
    const borrowed = structuredClone(state)
    for (const key of borrowed.providers[0]!.keys) {
      if (key.id === 'k_oauthA') delete key.projected
      if (key.id === 'k_oauthB') key.projected = true
    }
    // The rename the first mutation performed; its view was dropped, so only a
    // re-read can put it in the snapshot.
    const renamed = structuredClone(state)
    renamed.providers[0]!.keys.find(key => key.id === 'k_oauthA')!.alias = 'Account A renamed'
    let releaseTest!: (result: RpcResult) => void
    const testAnswer = new Promise<RpcResult>(resolve => { releaseTest = resolve })
    let releaseFailure!: () => void
    const failureGate = new Promise<void>(resolve => { releaseFailure = resolve })
    let loads = 0
    let mutations = 0
    const harness = makeContext({ ok: true, value: state })
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      if (endpoint === 'keysManager/getState') {
        loads += 1
        // The first load is the pre-test snapshot; every later read observes
        // the rename the dropped mutation performed.
        return { ok: true, value: loads === 1 ? state : renamed }
      }
      if (endpoint === 'keysManager/testKey') return await testAnswer
      if (endpoint === 'keysManager/updateKey') {
        mutations += 1
        if (mutations === 1) return { ok: true, value: borrowed }
        await failureGate
        return { ok: false, error: { message: 'update failed' } }
      }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    await store.load()
    expect(loads).toBe(1)
    const aliasOf = (id: string) =>
      store.getSnapshot().state?.providers[0]?.keys.find(key => key.id === id)?.alias

    const test = store.testKey('zai-coding-cn', 'k_oauthB')
    // The first mutation succeeds inside the borrow window; its view is dropped.
    const first = await store.call('updateKey', { provider: 'zai-coding-cn', keyId: 'k_oauthA', patch: { alias: 'Account A renamed' } })
    expect(first.ok).toBe(true)
    // A second mutation queues behind the dropped one and fails once the test
    // settled: its tail is the only place the queue becomes idle.
    const second = store.call('updateKey', { provider: 'zai-coding-cn', keyId: 'k_oauthA', patch: { alias: 'x' } })
    releaseTest({ ok: true, value: { ok: true, latencyMs: 5 } })
    expect(await test).toEqual({ ok: true, value: { ok: true, latencyMs: 5 } })
    // The window closed, but the queued failure still holds the queue, so the
    // dropped change is not in the snapshot yet.
    expect(aliasOf('k_oauthA')).toBe('Account A')

    releaseFailure()
    expect((await second).ok).toBe(false)
    await new Promise(resolve => setTimeout(resolve, 0))
    // The failing tail drained the queue, so the dropped view is re-read.
    expect(loads).toBe(2)
    expect(aliasOf('k_oauthA')).toBe('Account A renamed')
  })
})


describe('row test dispatch', () => {
  // PR #26 review round 8 (P2): the row test went through the mutation queue and
  // waited behind any pending mutation. Its UI deadline starts at the click, so
  // a test that ran after the row timed out kept borrowing the route invisibly,
  // and its late reply looked like a fresh failure.
  test('a row test is sent at once instead of queueing behind a mutation', async () => {
    const harness = makeContext()
    const sent: string[] = []
    let answerAddKey: ((result: RpcResult) => void) | undefined
    const parkedAnswer = new Promise<RpcResult>(resolve => { answerAddKey = resolve })
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      sent.push(endpoint)
      if (endpoint === 'keysManager/addKey') return await parkedAnswer
      if (endpoint === 'keysManager/testKey') return { ok: true, value: { ok: true, latencyMs: 7 } }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    const pending = store.call('addKey', { provider: 'zai-coding-cn', alias: 'later', value: 'sk-later' })
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(sent).toEqual(['keysManager/addKey'])

    const outcome = await Promise.race([
      store.testKey('zai-coding-cn', 'k_aaaaaaaa'),
      new Promise<'queued'>(resolve => setTimeout(() => resolve('queued'), 50)),
    ])
    expect(outcome).not.toBe('queued')
    if (outcome !== 'queued') expect(outcome).toEqual({ ok: true, value: { ok: true, latencyMs: 7 } })
    // Observation-only: the mutation keeps the busy slot, no snapshot
    // replacement, and the row test is never sent a second time.
    expect(store.getSnapshot().busy).toBe('addKey')
    expect(sent.filter(endpoint => endpoint === 'keysManager/testKey')).toHaveLength(1)

    answerAddKey!({ ok: true, value: makeState() })
    await pending
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(sent.filter(endpoint => endpoint === 'keysManager/testKey')).toHaveLength(1)
    expect(store.getSnapshot().busy).toBeNull()
  })

  // PR #26 review round 9 (R8-1): a row test borrows the route's projection
  // while it runs and the host restores the previous owner before answering.
  // A refresh landing inside that window used to store the borrowed snapshot,
  // leaving the tested row marked as serving (with its activation disabled)
  // until the next tick.
  test('a snapshot taken while a row test borrows the route never lands', async () => {
    const state = makeState()
    const borrowed = structuredClone(state)
    borrowed.providers[0]!.keys[0]!.projected = true
    const harness = makeContext({ ok: true, value: state })
    let loads = 0
    let answerRefresh: ((result: RpcResult) => void) | undefined
    let releaseTest!: (result: RpcResult) => void
    const testAnswer = new Promise<RpcResult>(resolve => { releaseTest = resolve })
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      if (endpoint === 'keysManager/getState') {
        loads += 1
        // The refresh the user starts during the borrow sees the tested row
        // projected; the test's restore makes that answer stale.
        if (loads > 1) return await new Promise<RpcResult>(resolve => { answerRefresh = resolve })
        return { ok: true, value: state }
      }
      if (endpoint === 'keysManager/testKey') return await testAnswer
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    await store.load()
    expect(store.getSnapshot().state?.providers[0]?.keys[0]?.projected).toBeUndefined()

    const test = store.testKey('zai-coding-cn', 'k_aaaaaaaa')
    void store.load()
    await new Promise(resolve => setTimeout(resolve, 0))
    answerRefresh!({ ok: true, value: borrowed })
    await new Promise(resolve => setTimeout(resolve, 0))
    // The borrowed snapshot is dropped; the pre-test snapshot (the route the
    // test restores) is what the page keeps showing.
    expect(store.getSnapshot().state?.providers[0]?.keys[0]?.projected).toBeUndefined()
    expect(store.getSnapshot().busy).toBeNull()

    releaseTest({ ok: true, value: { ok: true, latencyMs: 5 } })
    expect(await test).toEqual({ ok: true, value: { ok: true, latencyMs: 5 } })
    expect(store.getSnapshot().state?.providers[0]?.keys[0]?.projected).toBeUndefined()
  })

  // PR #26 review round 10 (I-000178): `load` learned to drop a snapshot taken
  // inside the borrow window, but a mutation's own StateView comes from that
  // same window. Renaming another row while B is under test stored
  // `B.projected = true`, so B kept its "serving" badge and its activation
  // stayed disabled after the host restored A.
  test('a mutation view taken while a row test borrows the route never lands', async () => {
    const state = makeState()
    const projected = { ...makeOauthKey(), id: 'k_oauthA', alias: 'Account A', projected: true }
    const tested = { ...makeOauthKey(), id: 'k_oauthB', alias: 'Account B' }
    state.providers[0] = { ...makeOauthProvider(), keys: [projected, tested] }
    // Inside the window the host's route carries B's borrowed grant.
    const borrowed = structuredClone(state)
    for (const key of borrowed.providers[0]!.keys) {
      if (key.id === 'k_oauthA') delete key.projected
      if (key.id === 'k_oauthB') key.projected = true
    }
    const harness = makeContext({ ok: true, value: state })
    let releaseTest!: (result: RpcResult) => void
    const testAnswer = new Promise<RpcResult>(resolve => { releaseTest = resolve })
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      if (endpoint === 'keysManager/getState') return { ok: true, value: state }
      if (endpoint === 'keysManager/testKey') return await testAnswer
      if (endpoint === 'keysManager/updateKey') return { ok: true, value: borrowed }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    await store.load()
    const rowProjected = (id: string) =>
      store.getSnapshot().state?.providers[0]?.keys.find(key => key.id === id)?.projected

    const test = store.testKey('zai-coding-cn', 'k_oauthB')
    const rename = await store.call('updateKey', {
      provider: 'zai-coding-cn',
      keyId: 'k_oauthA',
      patch: { alias: 'Account A renamed' },
    })
    expect(rename.ok).toBe(true)
    // The mutation succeeded, but its view belongs to the borrow window: the
    // tested row is not shown as serving, and the pre-window account still is
    // (so B's Set active stays enabled).
    expect(rowProjected('k_oauthB')).toBeUndefined()
    expect(rowProjected('k_oauthA')).toBe(true)

    releaseTest({ ok: true, value: { ok: true, latencyMs: 5 } })
    expect(await test).toEqual({ ok: true, value: { ok: true, latencyMs: 5 } })
    expect(rowProjected('k_oauthB')).toBeUndefined()
    expect(rowProjected('k_oauthA')).toBe(true)
  })

  // PR #26 review round 24 (P2): the client deadline released the row but also
  // ended the snapshot isolation while the RPC kept running, so a refresh that
  // started after it stored the projected test account. The window now lasts
  // until the RPC actually settles.
  test('a timed-out row test keeps dropping snapshots until its RPC settles', async () => {
    const state = makeState()
    const borrowed = structuredClone(state)
    borrowed.providers[0]!.keys[0]!.projected = true
    const harness = makeContext({ ok: true, value: state })
    let releaseTest!: (result: RpcResult) => void
    const testAnswer = new Promise<RpcResult>(resolve => { releaseTest = resolve })
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      if (endpoint === 'keysManager/getState') return { ok: true, value: borrowed }
      if (endpoint === 'keysManager/testKey') return await testAnswer
      if (endpoint === 'keysManager/deleteKey') return { ok: true, value: borrowed }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    const rowProjected = () => store.getSnapshot().state?.providers[0]?.keys[0]?.projected

    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const test = store.testKey('zai-coding-cn', 'k_aaaaaaaa')
      // The deadline releases the row while the host still owes an answer.
      await vi.advanceTimersByTimeAsync(30_000)
      expect(await test).toEqual({ ok: false, error: 'testKey did not answer within 30s' })

      // A refresh started after the deadline belongs to the same borrow window.
      await store.load()
      expect(rowProjected()).toBeUndefined()

      // A state-carrying mutation's view is dropped the same way.
      const mutation = await store.call('deleteKey', { provider: 'zai-coding-cn', keyId: 'k_aaaaaaaa' })
      expect(mutation.ok).toBe(true)
      expect(rowProjected()).toBeUndefined()

      // The RPC settles: the window closes and the deferred read lands.
      releaseTest({ ok: true, value: { ok: false, latencyMs: 0, error: 'timeout' } })
      await Promise.resolve()
      await Promise.resolve()
      await store.load()
      expect(rowProjected()).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })

  // PR #26 review round 26 (P2): the round-24 window had a fixed cap
  // (`deadline + 5s`). A row test whose RPC outlived it lost the snapshot
  // isolation while the host still held the tested projection, so a refresh
  // could store that projection. The window now lasts until the RPC settles.
  test('a timed-out row test keeps snapshot isolation past the old cap', async () => {
    const state = makeState()
    const borrowed = structuredClone(state)
    borrowed.providers[0]!.keys[0]!.projected = true
    const harness = makeContext({ ok: true, value: state })
    let releaseTest!: (result: RpcResult) => void
    const testAnswer = new Promise<RpcResult>(resolve => { releaseTest = resolve })
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      if (endpoint === 'keysManager/getState') return { ok: true, value: borrowed }
      if (endpoint === 'keysManager/testKey') return await testAnswer
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    const rowProjected = () => store.getSnapshot().state?.providers[0]?.keys[0]?.projected

    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const test = store.testKey('zai-coding-cn', 'k_aaaaaaaa')
      // The row deadline ends the row while the host still owes an answer.
      await vi.advanceTimersByTimeAsync(30_000)
      expect(await test).toEqual({ ok: false, error: 'testKey did not answer within 30s' })

      // Well past the cap the round-24 code used, the RPC still borrows the
      // route, so the borrowed snapshot is still dropped.
      await vi.advanceTimersByTimeAsync(25_000)
      await store.load()
      expect(rowProjected()).toBeUndefined()

      // The RPC settles: the isolation ends and a read lands again.
      releaseTest({ ok: true, value: { ok: true, latencyMs: 9 } })
      await vi.advanceTimersByTimeAsync(0)
      await store.load()
      expect(rowProjected()).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })

  // PR #26 review round 26 (P2): the window is also released by a rejecting
  // RPC, not by a cap, and the late rejection stays out of the snapshot.
  test('a timed-out row test keeps snapshot isolation when the RPC rejects', async () => {
    const state = makeState()
    const borrowed = structuredClone(state)
    borrowed.providers[0]!.keys[0]!.projected = true
    const harness = makeContext({ ok: true, value: state })
    let failTest!: (error: Error) => void
    const testAnswer = new Promise<RpcResult>((_resolve, reject) => { failTest = reject })
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      if (endpoint === 'keysManager/getState') return { ok: true, value: borrowed }
      if (endpoint === 'keysManager/testKey') return await testAnswer
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    const rowProjected = () => store.getSnapshot().state?.providers[0]?.keys[0]?.projected

    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const test = store.testKey('zai-coding-cn', 'k_aaaaaaaa')
      await vi.advanceTimersByTimeAsync(30_000)
      expect(await test).toEqual({ ok: false, error: 'testKey did not answer within 30s' })
      await vi.advanceTimersByTimeAsync(25_000)
      await store.load()
      expect(rowProjected()).toBeUndefined()

      // The rejected RPC ends the borrow; nothing about it reaches the snapshot.
      failTest(new Error('route closed'))
      await vi.advanceTimersByTimeAsync(0)
      await store.load()
      expect(rowProjected()).toBe(true)
      expect(store.getSnapshot().error).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  // PR #26 review round 26 (P2): the isolation release is owned by the request
  // that opened the window. An older request settling later must not close the
  // newer window nor invalidate the reads that belong to it.
  test('an old settled request does not clear a newer test isolation', async () => {
    const state = makeState()
    const borrowed = structuredClone(state)
    borrowed.providers[0]!.keys[0]!.projected = true
    const harness = makeContext({ ok: true, value: state })
    const answers: Array<(result: RpcResult) => void> = []
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      if (endpoint === 'keysManager/getState') return { ok: true, value: borrowed }
      if (endpoint === 'keysManager/testKey') {
        return await new Promise<RpcResult>(resolve => { answers.push(resolve) })
      }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    const rowProjected = () => store.getSnapshot().state?.providers[0]?.keys[0]?.projected

    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const first = store.testKey('zai-coding-cn', 'k_aaaaaaaa')
      await vi.advanceTimersByTimeAsync(30_000)
      expect(await first).toEqual({ ok: false, error: 'testKey did not answer within 30s' })

      // A second test starts after the first row already timed out.
      const second = store.testKey('zai-coding-cn', 'k_aaaaaaaa')
      await vi.advanceTimersByTimeAsync(30_000)
      expect(await second).toEqual({ ok: false, error: 'testKey did not answer within 30s' })

      // The older RPC settles first; the newer one still borrows the route.
      answers[0]!({ ok: true, value: { ok: true, latencyMs: 3 } })
      await vi.advanceTimersByTimeAsync(0)
      await store.load()
      expect(rowProjected()).toBeUndefined()

      // Only the newer RPC settling ends the isolation.
      answers[1]!({ ok: true, value: { ok: false, latencyMs: 0, error: 'timeout' } })
      await vi.advanceTimersByTimeAsync(0)
      await store.load()
      expect(rowProjected()).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })

  // PR #26 review round 28 (I-000178 occurrence): the generation used to move
  // only when the SETTLING request owned the newest token. With A under test and
  // B started after it, B settled first and moved the generation, a refresh
  // started during A captured that newer generation, and A's settlement left it
  // untouched — so a snapshot taken inside A's own borrow installed the borrowed
  // view after the host had already restored the route.
  test('a settling test invalidates the snapshots of its own borrow, not only the newest', async () => {
    const state = makeState()
    const borrowed = structuredClone(state)
    borrowed.providers[0]!.keys[0]!.projected = true
    const harness = makeContext({ ok: true, value: state })
    const answers: Array<(result: RpcResult) => void> = []
    let answerRefresh: ((result: RpcResult) => void) | undefined
    let loads = 0
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      if (endpoint === 'keysManager/getState') {
        loads += 1
        // The read the test parks is the one taken inside A's borrow.
        if (loads === 2) return await new Promise<RpcResult>(resolve => { answerRefresh = resolve })
        return { ok: true, value: state }
      }
      if (endpoint === 'keysManager/testKey') {
        return await new Promise<RpcResult>(resolve => { answers.push(resolve) })
      }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    const rowProjected = () => store.getSnapshot().state?.providers[0]?.keys[0]?.projected
    await store.load()
    expect(rowProjected()).toBeUndefined()

    const first = store.testKey('zai-coding-cn', 'k_aaaaaaaa')
    const second = store.testKey('zai-coding-cn', 'k_aaaaaaaa')
    await new Promise(resolve => setTimeout(resolve, 0))
    // B owns the newest token and settles first.
    answers[1]!({ ok: true, value: { ok: true, latencyMs: 3 } })
    await new Promise(resolve => setTimeout(resolve, 0))
    // A refresh starts inside A's still-open borrow and captures the generation
    // B's settlement left behind.
    const refresh = store.load()
    await new Promise(resolve => setTimeout(resolve, 0))
    // A settles: not the newest token, but this window is its own.
    answers[0]!({ ok: true, value: { ok: true, latencyMs: 5 } })
    await new Promise(resolve => setTimeout(resolve, 0))
    answerRefresh!({ ok: true, value: borrowed })
    await refresh
    expect(rowProjected()).toBeUndefined()
    expect(store.getSnapshot().busy).toBeNull()

    expect(await first).toEqual({ ok: true, value: { ok: true, latencyMs: 5 } })
    expect(await second).toEqual({ ok: true, value: { ok: true, latencyMs: 3 } })
  })
})


describe('oauth account store', () => {
  function makeAttempt(): AccountAttemptView {
    return {
      id: 'la_1_ab',
      provider: 'anthropic',
      alias: 'Work account',
      status: 'prompt',
      notices: [{ message: 'Open this page to continue signing in.', url: 'https://example.com/authorize' }],
      prompt: { kind: 'text', message: 'Paste the verification code' },
      createdAt: 1,
      updatedAt: 2,
    }
  }

  test('beginAccountLogin returns the attempt view without replacing the state snapshot', async () => {
    const harness = makeContext()
    harness.ctx.connection.rpc.call = async (_channel, endpoint, payload) => {
      if (endpoint === 'keysManager/beginAccountLogin') {
        expect(payload).toEqual({ args: { provider: 'anthropic', alias: 'Work account' } })
        return { ok: true, value: makeAttempt() }
      }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    await store.load()
    const stateBefore = store.getSnapshot().state
    const outcome = await store.beginAccountLogin('anthropic', 'Work account')
    expect(outcome.ok).toBe(true)
    if (outcome.ok) {
      expect(outcome.value?.id).toBe('la_1_ab')
      expect(outcome.value?.status).toBe('prompt')
      expect(outcome.value?.prompt?.kind).toBe('text')
    }
    // The attempt view is not a StateView; the snapshot keeps the loaded state.
    expect(store.getSnapshot().state).toBe(stateBefore)
    expect(store.getSnapshot().busy).toBeNull()
    expect(store.getSnapshot().error).toBeNull()
  })

  test('answerAccountPrompt acknowledges without touching the snapshot state', async () => {
    const harness = makeContext()
    harness.ctx.connection.rpc.call = async (_channel, endpoint, payload) => {
      expect(endpoint).toBe('keysManager/answerAccountPrompt')
      expect(payload).toEqual({ args: { attemptId: 'la_1_ab', value: '123-456' } })
      return { ok: true, value: null }
    }
    const store = createStore(harness.ctx)
    await store.load()
    const stateBefore = store.getSnapshot().state
    const outcome = await store.answerAccountPrompt('la_1_ab', '123-456')
    expect(outcome).toEqual({ ok: true, value: null })
    expect(store.getSnapshot().state).toBe(stateBefore)
    expect(store.getSnapshot().busy).toBeNull()
  })

  test('accountAttempt polls without queueing or mutating the snapshot', async () => {
    const harness = makeContext()
    harness.ctx.connection.rpc.call = async (_channel, endpoint, payload) => {
      if (endpoint === 'keysManager/accountAttempt') {
        return payload.args.attemptId === 'la_1_ab' ? { ok: true, value: makeAttempt() } : { ok: true, value: null }
      }
      return { ok: true, value: makeState() }
    }
    const store = createStore(harness.ctx)
    await store.load()
    const snapshotBefore = store.getSnapshot()
    const outcome = await store.accountAttempt('la_1_ab')
    expect(outcome.ok).toBe(true)
    if (outcome.ok) expect(outcome.value?.notices[0]?.message).toContain('signing in')
    // A poll is read-only: no busy flag, no state replacement, no error.
    const snapshotAfter = store.getSnapshot()
    expect(snapshotAfter.busy).toBe(snapshotBefore.busy)
    expect(snapshotAfter.state).toBe(snapshotBefore.state)

    const missing = await store.accountAttempt('la_missing')
    expect(missing).toEqual({ ok: true, value: null })
  })

  test('listAccountAttempts returns the attempt array', async () => {
    const harness = makeContext()
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      expect(endpoint).toBe('keysManager/listAccountAttempts')
      return { ok: true, value: [makeAttempt()] }
    }
    const store = createStore(harness.ctx)
    const outcome = await store.listAccountAttempts()
    expect(outcome.ok).toBe(true)
    if (outcome.ok) expect(outcome.value.map(entry => entry.id)).toEqual(['la_1_ab'])
    expect(store.getSnapshot().busy).toBeNull()
  })

  test('activateAccount and removeAccount are queued mutations that refresh the state', async () => {
    const harness = makeContext()
    harness.ctx.connection.rpc.call = async (_channel, endpoint, payload) => {
      if (endpoint === 'keysManager/activateAccount') {
        expect(payload).toEqual({ args: { provider: 'anthropic', accountId: 'k_oauth1' } })
        const state = makeState()
        state.providers[0].keys[0].alias = 'Work account'
        return { ok: true, value: state }
      }
      if (endpoint === 'keysManager/removeAccount') {
        expect(payload).toEqual({ args: { provider: 'anthropic', accountId: 'k_oauth1' } })
        const state = makeState()
        state.managedCount = 0
        return { ok: true, value: state }
      }
      return { ok: true, value: makeState() }
    }
    const store = createStore(harness.ctx)
    await store.load()

    const activated = await store.activateAccount('anthropic', 'k_oauth1')
    expect(activated.ok).toBe(true)
    expect(store.getSnapshot().state?.providers[0].keys[0].alias).toBe('Work account')
    expect(store.getSnapshot().busy).toBeNull()

    const removed = await store.removeAccount('anthropic', 'k_oauth1')
    expect(removed.ok).toBe(true)
    expect(store.getSnapshot().state?.managedCount).toBe(0)
    expect(store.getSnapshot().busy).toBeNull()
  })

  test('account wrapper failures surface the error and clear the busy flag', async () => {
    const harness = makeContext()
    harness.ctx.connection.rpc.call = async () => ({ ok: false, error: { message: 'already in progress' } })
    const store = createStore(harness.ctx)
    await store.load()

    const begun = await store.beginAccountLogin('anthropic')
    expect(begun).toEqual({ ok: false, error: 'already in progress' })
    const polled = await store.accountAttempt('la_1_ab')
    expect(polled).toEqual({ ok: false, error: 'already in progress' })
    const answered = await store.answerAccountPrompt('la_1_ab', 'x')
    expect(answered).toEqual({ ok: false, error: 'already in progress' })
    const activated = await store.activateAccount('anthropic', 'k_oauth1')
    expect(activated).toEqual({ ok: false, error: 'already in progress' })
    expect(store.getSnapshot().error).toBe('already in progress')
    expect(store.getSnapshot().busy).toBeNull()
  })
})


describe('quota read install guards', () => {
  test('a quota answer inside a row-test borrow window is dropped and re-read', async () => {
    const borrowed = makeState()
    borrowed.providers[0]!.keys[0]!.projected = true
    const harness = makeContext(endpoint => endpoint === 'keysManager/quotaRefresh'
      ? { ok: true, value: borrowed }
      : { ok: true, value: makeState() })
    // Park the row test's own answer so its borrow window stays open while the
    // quota read lands inside it.
    let releaseTest: () => void = () => {}
    const testGate = new Promise<void>(resolve => {
      releaseTest = resolve
    })
    const baseCall = harness.ctx.connection.rpc.call
    ;(harness.ctx.connection.rpc as { call: typeof baseCall }).call = async (channel, endpoint, payload) => {
      if (endpoint !== 'keysManager/testKey') return baseCall(channel, endpoint, payload)
      harness.calls.push({ channel, endpoint, payload })
      await testGate
      return { ok: true, value: { ok: true, latencyMs: 1 } }
    }
    const store = createStore(harness.ctx)
    await store.load()

    const testRequest = store.testKey('zai-coding-cn', 'k_aaaaaaaa')
    const outcome = await store.refreshQuota('zai-coding-cn')
    expect(outcome.ok).toBe(true)
    // The view carried the tested row as projected; installing it would be the
    // stale projection `stateOutcome` already refuses.
    expect(store.getSnapshot().state?.providers[0]?.keys[0]?.projected).toBeUndefined()

    releaseTest()
    await testRequest
    await new Promise(resolve => setTimeout(resolve, 0))
    await new Promise(resolve => setTimeout(resolve, 0))
    // The dropped view's recovery read is the idle tail's getState.
    expect(harness.calls.at(-1)?.endpoint).toBe('keysManager/getState')
    expect(store.getSnapshot().state?.providers[0]?.keys[0]?.projected).toBeUndefined()
  })

  test('a quota answer that arrives after the borrow window closed is still recovered', async () => {
    const borrowed = makeState()
    borrowed.providers[0]!.keys[0]!.projected = true
    let releaseQuota: () => void = () => {}
    const quotaGate = new Promise<void>(resolve => {
      releaseQuota = resolve
    })
    const harness = makeContext({ ok: true, value: makeState() })
    const baseCall = harness.ctx.connection.rpc.call
    ;(harness.ctx.connection.rpc as { call: typeof baseCall }).call = async (channel, endpoint, payload) => {
      harness.calls.push({ channel, endpoint, payload })
      if (endpoint === 'keysManager/quotaRefresh') {
        // The borrow window closes while this answer is still in flight.
        await quotaGate
        return { ok: true, value: borrowed }
      }
      return baseCall(channel, endpoint, payload)
    }
    const store = createStore(harness.ctx)
    await store.load()

    // Start a row test (borrow window opens), start the quota read, then finish
    // the test BEFORE the quota answer lands.
    const testRequest = store.testKey('zai-coding-cn', 'k_aaaaaaaa')
    const quotaRequest = store.refreshQuota('zai-coding-cn')
    await testRequest
    await new Promise(resolve => setTimeout(resolve, 0))
    releaseQuota()
    await quotaRequest
    await new Promise(resolve => setTimeout(resolve, 0))
    await new Promise(resolve => setTimeout(resolve, 0))

    // The answer describes a window that no longer holds, so it is dropped —
    // and because no later tail run exists, the finally-block recovery re-reads.
    expect(store.getSnapshot().state?.providers[0]?.keys[0]?.projected).toBeUndefined()
    expect(harness.calls.at(-1)?.endpoint).toBe('keysManager/getState')
  })

  test('a successful quota read moves an error-status snapshot back to ready', async () => {
    let quotaFails = true
    const harness = makeContext(endpoint => {
      if (endpoint === 'keysManager/getState' && quotaFails) {
        return { ok: false, error: { message: 'state unavailable' } }
      }
      return { ok: true, value: makeState() }
    })
    const store = createStore(harness.ctx)
    await store.load()
    // No state yet → the snapshot is an error.
    expect(store.getSnapshot().status).toBe('error')
    expect(store.getSnapshot().error).toBe('state unavailable')

    quotaFails = false
    const outcome = await store.refreshQuota('zai-coding-cn')
    expect(outcome.ok).toBe(true)
    // A successful read installs a usable snapshot (status flips to ready) while
    // the unacknowledged banner is preserved.
    expect(store.getSnapshot().status).toBe('ready')
    expect(store.getSnapshot().state?.managedCount).toBe(1)
    expect(store.getSnapshot().error).toBe('state unavailable')
  })

  test('a background quota read keeps an unacknowledged error banner', async () => {
    const harness = makeContext(endpoint => endpoint === 'keysManager/addKey'
      ? { ok: false, error: { message: 'write failed' } }
      : { ok: true, value: makeState() })
    const store = createStore(harness.ctx)
    await store.load()

    const failed = await store.call('addKey', { provider: 'zai-coding-cn', alias: 'x', value: 'y' })
    expect(failed.ok).toBe(false)
    expect(store.getSnapshot().error).toBe('write failed')

    const outcome = await store.refreshQuota('zai-coding-cn')
    expect(outcome.ok).toBe(true)
    // Same rule as the idle path's `keepError`: a background read never
    // dismisses a banner the user has not acknowledged.
    expect(store.getSnapshot().error).toBe('write failed')
    expect(store.getSnapshot().busy).toBeNull()
    expect(store.getSnapshot().state?.managedCount).toBe(1)
  })
})

describe('transport account store', () => {
  function makeTransportAttempt(): AccountAttemptView {
    return { id: 'la_2_cd', provider: 'gitlab-duo', status: 'pending', notices: [], createdAt: 3, updatedAt: 4 }
  }

  test('transport wrappers post the route and adopt the returned state', async () => {
    const harness = makeContext()
    const sent: Array<{ endpoint: string; payload: unknown }> = []
    harness.ctx.connection.rpc.call = async (_channel, endpoint, payload) => {
      sent.push({ endpoint, payload })
      if (endpoint === 'keysManager/getState') return { ok: true, value: makeState() }
      if (endpoint === 'keysManager/beginTransportLogin') return { ok: true, value: makeTransportAttempt() }
      const state = makeState()
      state.transportAccounts = [{
        id: 'gitlab-duo',
        scope: 'llm-omp-transports/gitlab-duo',
        displayName: 'GitLab Duo',
        status: 'active',
        active: true,
      }]
      return { ok: true, value: state }
    }
    const store = createStore(harness.ctx)
    await store.load()

    const begun = await store.beginTransportLogin('gitlab-duo')
    expect(begun.ok).toBe(true)
    if (begun.ok) expect(begun.value?.id).toBe('la_2_cd')
    expect(sent.at(-1)).toEqual({ endpoint: 'keysManager/beginTransportLogin', payload: { args: { provider: 'gitlab-duo' } } })

    const activated = await store.activateTransportAccount('gitlab-duo')
    expect(activated.ok).toBe(true)
    expect(sent.at(-1)).toEqual({ endpoint: 'keysManager/activateTransportAccount', payload: { args: { provider: 'gitlab-duo' } } })
    expect(store.getSnapshot().state?.transportAccounts?.[0]?.status).toBe('active')

    const removed = await store.removeTransportAccount('gitlab-duo')
    expect(removed.ok).toBe(true)
    expect(sent.at(-1)).toEqual({ endpoint: 'keysManager/removeTransportAccount', payload: { args: { provider: 'gitlab-duo' } } })
    expect(store.getSnapshot().busy).toBeNull()
  })
})


/**
 * Minimal React test renderer for the no-DOM vitest environment.
 *
 * The client bundle deliberately ships without react-dom and the repo adds no
 * test-only renderer, so rendering tests drive the real hooks dispatcher:
 * components run for real and produce plain element trees, while per-position
 * hook chains keep component state across re-renders. Effects run only inside
 * `flush()` and no DOM is ever touched.
 */
type FlatNode = { type: unknown; props: Record<string, unknown> | null; text: string; path: string }

const reactInternals = (React as unknown as {
  __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE: { H: unknown }
}).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

const ReactCurrentDispatcher = {
  get current(): unknown { return reactInternals.H },
  set current(value: unknown) { reactInternals.H = value },
}

function depsEqual(a: unknown[] | undefined, b: unknown[] | undefined): boolean {
  if (a === undefined || b === undefined || a.length !== b.length) return false
  return a.every((item, index) => Object.is(item, b[index]))
}

function setRuntimeContext(runtime: Runtime | null): void {
  ;(RuntimeContext as unknown as { _currentValue?: unknown })._currentValue = runtime
}

function mountView(component: (props: Record<string, unknown>) => React.ReactElement | null, props: Record<string, unknown> = {}) {
  const pool = new Map<string, { records: Array<{ kind: string; value: any }>; cursor: number }>()
  const effectQueue: Array<{ record: { kind: string; value: any }; run: () => void | (() => void) }> = []
  let nodes: FlatNode[] = []
  let currentChain: { records: Array<{ kind: string; value: any }>; cursor: number } | null = null
  let rendering = false
  let dirty = false

  const tick = (): Promise<void> => new Promise(resolve => setTimeout(resolve, 0))

  function renderAll(): void {
    if (rendering) {
      dirty = true
      return
    }
    rendering = true
    dirty = false
    try {
      nodes = []
      renderElement(React.createElement(component, props), 'root')
    } finally {
      rendering = false
    }
    if (dirty) renderAll()
  }

  function renderElement(node: unknown, path: string): string {
    if (node === null || node === undefined || typeof node === 'boolean') return ''
    if (typeof node === 'string' || typeof node === 'number') {
      nodes.push({ type: null, props: null, text: String(node), path })
      return String(node)
    }
    if (Array.isArray(node)) {
      return node.map((child, index) => renderElement(child, `${path}/${index}`)).join('')
    }
    const element = node as { type: unknown; props: Record<string, unknown> | null; key?: unknown }
    if (typeof element.type === 'function') {
      const name = (element.type as { name?: string }).name ?? 'anon'
      const chainKey = `${path}#${name}`
      let chain = pool.get(chainKey)
      if (chain === undefined) {
        chain = { records: [], cursor: 0 }
        pool.set(chainKey, chain)
      }
      const previousChain = currentChain
      const previousDispatcher = ReactCurrentDispatcher.current
      currentChain = chain
      ReactCurrentDispatcher.current = dispatcher
      let output: unknown
      try {
        chain.cursor = 0
        output = (element.type as (props: Record<string, unknown>) => unknown)(element.props ?? {})
      } finally {
        ReactCurrentDispatcher.current = previousDispatcher
        currentChain = previousChain
      }
      return renderElement(output, chainKey)
    }
    const text = renderElement((element.props?.children ?? null) as unknown, `${path}>`)
    nodes.push({ type: element.type, props: element.props, text, path })
    return text
  }

  function nextRecord(kind: string, create: () => unknown): { kind: string; value: any } {
    const chain = currentChain
    if (chain === null) throw new Error('hook called outside of a rendered component')
    if (chain.cursor >= chain.records.length) chain.records.push({ kind, value: create() })
    const record = chain.records[chain.cursor]!
    if (record.kind !== kind) throw new Error(`hook order changed: expected ${record.kind}, got ${kind}`)
    chain.cursor += 1
    return record
  }

  const scheduleRender = (): void => renderAll()

  const dispatcher = {
    useState(initial: unknown): [unknown, (action: unknown) => void] {
      const holder = nextRecord('state', () => {
        const cell = {
          value: typeof initial === 'function' ? (initial as () => unknown)() : initial,
          set(action: unknown): void {
            const next = typeof action === 'function' ? (action as (current: unknown) => unknown)(cell.value) : action
            if (!Object.is(next, cell.value)) {
              cell.value = next
              scheduleRender()
            }
          },
        }
        return cell
      }).value as { value: unknown; set: (action: unknown) => void }
      return [holder.value, holder.set]
    },
    useRef(initial: unknown): { current: unknown } {
      return nextRecord('ref', () => ({ current: initial })).value
    },
    useMemo(factory: () => unknown, deps: unknown[]): unknown {
      const cell = nextRecord('memo', () => ({ cached: undefined as unknown, deps: undefined as unknown[] | undefined })).value as { cached: unknown; deps: unknown[] | undefined }
      if (cell.deps === undefined || !depsEqual(cell.deps, deps)) {
        cell.cached = factory()
        cell.deps = deps
      }
      return cell.cached
    },
    useCallback(fn: unknown, deps: unknown[]): unknown {
      return dispatcher.useMemo(() => fn, deps)
    },
    useEffect(run: () => void | (() => void), deps: unknown[]): void {
      const record = nextRecord('effect', () => ({ deps: undefined as unknown[] | undefined, queued: false, cleanup: undefined as (() => void) | undefined }))
      const cell = record.value as { deps: unknown[] | undefined; queued: boolean; cleanup?: () => void }
      if (cell.deps === undefined || !depsEqual(cell.deps, deps)) {
        cell.deps = deps
        if (!cell.queued) {
          cell.queued = true
          effectQueue.push({ record, run })
        }
      }
    },
    useSyncExternalStore(subscribe: (listener: () => void) => () => void, getSnapshot: () => unknown): unknown {
      const cell = nextRecord('store', () => ({ value: undefined as unknown, unsubscribe: undefined as (() => void) | undefined })).value as { value: unknown; unsubscribe?: () => void }
      cell.value = getSnapshot()
      if (cell.unsubscribe === undefined) cell.unsubscribe = subscribe(scheduleRender)
      return cell.value
    },
    useContext(ctx: { _currentValue?: unknown }): unknown {
      return ctx._currentValue
    },
    useId(): string { return 'km-test-id' },
    useDebugValue(): void {},
    useImperativeHandle(): void {},
    useLayoutEffect(run: () => void | (() => void), deps: unknown[]): void { dispatcher.useEffect(run, deps) },
    useInsertionEffect(run: () => void | (() => void), deps: unknown[]): void { dispatcher.useEffect(run, deps) },
    useTransition(): [boolean, (callback: () => void) => void] { return [false, (callback: () => void) => callback()] },
    useDeferredValue(value: unknown): unknown { return value },
  }

  renderAll()

  return {
    get nodes(): FlatNode[] { return nodes },
    render(): FlatNode[] {
      renderAll()
      return nodes
    },
    async flush(): Promise<void> {
      let guard = 0
      while (effectQueue.length > 0 && guard < 25) {
        const batch = effectQueue.splice(0)
        for (const entry of batch) {
          const cell = entry.record.value as { queued: boolean; cleanup?: () => void }
          cell.cleanup?.()
          const cleanup = entry.run()
          cell.cleanup = typeof cleanup === 'function' ? cleanup : undefined
          cell.queued = false
        }
        await tick()
      }
      await tick()
    },
    unmount(): void {
      for (const chain of pool.values()) {
        for (const record of [...chain.records].reverse()) {
          const cell = record.value as { cleanup?: () => void; unsubscribe?: () => void }
          if (record.kind === 'effect') cell.cleanup?.()
          if (record.kind === 'store') cell.unsubscribe?.()
        }
      }
      pool.clear()
    },
  }
}

function hostNodes(nodes: FlatNode[]): FlatNode[] {
  return nodes.filter(node => typeof node.type === 'string')
}

function findByClass(nodes: FlatNode[], className: string): FlatNode[] {
  return hostNodes(nodes).filter(node => String((node.props?.className as string | undefined) ?? '').split(/\s+/).includes(className))
}

function findButtons(nodes: FlatNode[], needle: string): FlatNode[] {
  return hostNodes(nodes).filter(node => node.type === 'button' && node.text.includes(needle))
}

function descendants(nodes: FlatNode[], ancestor: FlatNode): FlatNode[] {
  return nodes.filter(node => node.path.startsWith(ancestor.path))
}

function makeOauthKey(): KeyView {
  const base = makeState().providers[0]!.keys[0]!
  return {
    ...base,
    id: 'k_oauth9',
    alias: 'Work account',
    importedFrom: null,
    kind: 'oauth',
    totalUses: 3,
    totalFailures: 1,
    oauth: { provider: 'zai-coding-cn', email: 'work@anthropic.example', accountId: 'acc_9', expiresAt: Date.now() + 3_600_000 },
  }
}

function makeOauthProvider(): ProviderView {
  const base = makeState().providers[0]!
  return {
    ...base,
    nativeAuth: { env: ['ZAI_CODING_CN_API_KEY'], oauth: true },
    keys: [makeOauthKey(), makeState().providers[0]!.keys[0]!],
  }
}

/** One `llm-omp-transports/<route>` row as the host projects it. */
function makeTransportAccount(overrides: Partial<TransportAccountView> = {}): TransportAccountView {
  return {
    id: 'gitlab-duo',
    scope: 'llm-omp-transports/gitlab-duo',
    displayName: 'GitLab Duo',
    email: 'dev@gitlab.example',
    accountId: 'user_1',
    expiresAt: Date.now() + 3_600_000,
    status: 'active',
    active: true,
    ...overrides,
  }
}

/** The provider row a transport route carries: a plugin route with no key pool. */
function makeTransportProvider(): ProviderView {
  return {
    provider: 'gitlab-duo',
    displayName: 'GitLab Duo',
    source: 'dsh',
    origin: 'plugin',
    transport: true,
    managed: false,
    configured: false,
    active: false,
    supported: false,
    accountSupported: false,
    reason: 'This route is served by a transport plugin; manage its account from this provider card.',
    settingsNs: 'llm-omp-transports',
    settingsPath: ['providers', 'gitlab-duo'],
    apiKeyEnv: null,
    brokerRef: null,
    extra: false,
    extraId: null,
    api: null,
    baseURL: null,
    env: [],
    defaultBaseURL: null,
    nativeAuth: null,
    models: [],
    keyCount: 0,
    healthyKeyCount: 0,
    status: 'unmanaged',
    keys: [],
  }
}

/** The one provider card of a route, from the rendered tree. */
function providerCard(nodes: FlatNode[], route: string): FlatNode {
  const card = findByClass(nodes, 'km-provider').find(node => descendants(nodes, node).some(child => child.type === null && child.text === route))
  if (card === undefined) throw new Error(`no provider card for ${route}`)
  return card
}

/** Expand one provider card and re-render, as a click on its head does. */
function openProviderCard(view: { nodes: FlatNode[]; render: () => void }, route: string): void {
  const head = descendants(view.nodes, providerCard(view.nodes, route))
    .find(node => node.type === 'button' && String(node.props?.className ?? '').includes('km-provider-head'))
  ;(head!.props!.onClick as () => void)()
  view.render()
}

function makeTransportAttemptView(): AccountAttemptView {
  return { id: 'la_2_cd', provider: 'gitlab-duo', status: 'pending', notices: [], createdAt: 3, updatedAt: 4 }
}

function makeAttemptView(): AccountAttemptView {
  return {
    id: 'la_1_ab',
    provider: 'zai-coding-cn',
    alias: 'Work account',
    status: 'prompt',
    notices: [{ message: 'Open this page to continue signing in.', url: 'https://example.com/authorize' }],
    prompt: { kind: 'text', message: 'Paste the verification code' },
    createdAt: 1,
    updatedAt: 2,
  }
}

function makePendingAttemptView(): AccountAttemptView {
  return { ...makeAttemptView(), status: 'pending', prompt: undefined }
}

function makeReadyAttemptView(): AccountAttemptView {
  return { ...makeAttemptView(), status: 'ready', prompt: undefined, accountId: 'k_oauth9', updatedAt: 3 }
}

/** A parked select prompt: a closed choice the dialog must start on. */
function makeSelectAttemptView(options: Array<{ id: string; label: string }>): AccountAttemptView {
  return { ...makeAttemptView(), prompt: { kind: 'select', message: 'Choose the account to continue with', options } }
}

/**
 * Parity for one key set: present and non-empty in every registered locale,
 * translated rather than copied, and identical to the packaged
 * locale/*.json copy the host loads.
 */
function expectLocaleParity(keys: readonly string[]): LocaleDicts {
  const harness = makeContext()
  apply(harness.ctx)
  const dicts = harness.dictionaries.value
  expect(dicts).toBeDefined()
  const enJson = JSON.parse(readFileSync(new URL('../locale/en.json', import.meta.url), 'utf8')) as Record<string, string>
  const zhJson = JSON.parse(readFileSync(new URL('../locale/zh.json', import.meta.url), 'utf8')) as Record<string, string>
  for (const key of keys) {
    expect(typeof dicts!.en[key]).toBe('string')
    expect(typeof dicts!.zh[key]).toBe('string')
    expect(dicts!.en[key]!.length).toBeGreaterThan(0)
    expect(dicts!.zh[key]!.length).toBeGreaterThan(0)
    expect(dicts!.zh[key]).not.toBe(dicts!.en[key])
    // The packaged copy the host loads is a second source of the same value.
    expect(dicts!.en[key]).toBe(enJson[key])
    expect(dicts!.zh[key]).toBe(zhJson[key])
  }
  for (const cleanup of harness.cleanups.reverse()) cleanup()
  return dicts!
}

describe('account ui', () => {
  beforeAll(() => {
    // The node test environment has no DOM; modal effects only need the
    // document surface to exist so their focus/inert bookkeeping can no-op.
    ;(globalThis as unknown as { document?: unknown }).document = {
      getElementById: () => null,
      createElement: () => ({ remove() {} }),
      addEventListener: () => {},
      removeEventListener: () => {},
      activeElement: null,
      body: {},
      head: { appendChild: () => {} },
    }
    ;(globalThis as unknown as { HTMLElement?: unknown }).HTMLElement = class FakeHTMLElement {}
  })

  test('oauth-capable managed providers show Add account beside Add key; others keep Add key only', async () => {
    const state = makeState()
    state.providers[0]!.nativeAuth = { env: ['ZAI_CODING_CN_API_KEY'], oauth: true }
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    const head = findByClass(view.nodes, 'km-provider-head')[0]
    expect(head).toBeDefined()
    ;(head!.props!.onClick as () => void)()
    view.render()

    expect(findButtons(view.nodes, '添加密钥')).toHaveLength(1)
    expect(findButtons(view.nodes, '添加账户')).toHaveLength(1)
    view.unmount()

    // A provider without native OAuth keeps the single Add key entry.
    const plainHarness = makeContext()
    const plainStore = createStore(plainHarness.ctx)
    setRuntimeContext({ ctx: plainHarness.ctx, store: plainStore })
    const plainView = mountView(KeysManagerBody)
    await plainView.flush()
    const plainHead = findByClass(plainView.nodes, 'km-provider-head')[0]
    expect(plainHead).toBeDefined()
    ;(plainHead!.props!.onClick as () => void)()
    plainView.render()
    expect(findButtons(plainView.nodes, '添加密钥')).toHaveLength(1)
    expect(findButtons(plainView.nodes, '添加账户')).toHaveLength(0)
    plainView.unmount()
    setRuntimeContext(null)
  })

  test('unmanaged OAuth-capable providers enable Adopt and offer Add account; Add key stays gated by key support', async () => {
    // MF1: an OAuth-only route is adoptable for accounts even though the
    // key pool does not apply — Adopt is enabled, Add account rides the
    // adopt flow, and Add key stays disabled on the managed route.
    const unmanaged = makeState()
    unmanaged.providers[0] = {
      ...makeState().providers[0]!,
      provider: 'openai-codex',
      displayName: 'OpenAI Codex',
      managed: false,
      configured: false,
      active: false,
      supported: false,
      accountSupported: true,
      reason: 'Uses ChatGPT OAuth sign-in only; no API-key credential',
      nativeAuth: { env: [], oauth: true },
      keyCount: 0,
      healthyKeyCount: 0,
      status: 'unmanaged',
      keys: [],
    }
    const harness = makeContext({ ok: true, value: unmanaged })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    const head = findByClass(view.nodes, 'km-provider-head')[0]
    expect(head).toBeDefined()
    ;(head!.props!.onClick as () => void)()
    view.render()

    const adopt = findButtons(view.nodes, '接管 Provider')[0]
    expect(adopt).toBeDefined()
    expect(adopt!.props!.disabled).toBe(false)
    expect(findButtons(view.nodes, '添加账户')).toHaveLength(1)
    // I-000063: the adopt panel headline resolves the account title, not
    // the unsupported reason — assert the dictionary value, never the key.
    const adoptTitle = findByClass(view.nodes, 'km-adopt-title')[0]
    expect(adoptTitle).toBeDefined()
    expect(adoptTitle!.text).toBe('使用 OAuth 账户登录后即可使用该 Provider。')
    view.unmount()

    // On the managed OAuth-only route, Add key is disabled (server refuses
    // it too) while Add account stays available.
    const managed = makeState()
    managed.providers[0] = {
      ...makeOauthProvider(),
      supported: false,
      accountSupported: true,
      reason: 'Uses ChatGPT OAuth sign-in only; no API-key credential',
    }
    const managedHarness = makeContext({ ok: true, value: managed })
    const managedStore = createStore(managedHarness.ctx)
    setRuntimeContext({ ctx: managedHarness.ctx, store: managedStore })
    const managedView = mountView(KeysManagerBody)
    await managedView.flush()
    const managedHead = findByClass(managedView.nodes, 'km-provider-head')[0]
    expect(managedHead).toBeDefined()
    ;(managedHead!.props!.onClick as () => void)()
    managedView.render()
    const addKey = findButtons(managedView.nodes, '添加密钥')[0]
    expect(addKey).toBeDefined()
    expect(addKey!.props!.disabled).toBe(true)
    expect(findButtons(managedView.nodes, '添加账户')).toHaveLength(1)
    managedView.unmount()
    setRuntimeContext(null)
  })

  test('a legacy snapshot without accountSupported keeps Adopt and the empty state consistent (R5-N3)', async () => {
    // R5-N3: the adopt gate read `accountSupported === true` while the
    // empty-state gate read oauthCapable(), which treats a missing host
    // verdict as supported. On a snapshot that predates the field the two
    // gates disagreed: the adopt panel claimed the provider was unsupported
    // and disabled Adopt while Add account was offered beside it. Both gates
    // now derive from oauthCapable().
    const reason = 'Uses ChatGPT OAuth sign-in only; no API-key credential'
    const legacy = makeState()
    legacy.providers[0] = {
      ...makeState().providers[0]!,
      provider: 'openai-codex',
      displayName: 'OpenAI Codex',
      managed: false,
      configured: false,
      active: false,
      supported: false,
      // Deliberately absent: the pre-C6-2 host snapshot shape.
      reason,
      nativeAuth: { env: [], oauth: true },
      keyCount: 0,
      healthyKeyCount: 0,
      status: 'unmanaged',
      keys: [],
    }
    const harness = makeContext({ ok: true, value: legacy })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()
    expect(findButtons(view.nodes, '接管 Provider')[0]!.props!.disabled).toBe(false)
    expect(findButtons(view.nodes, '添加账户')).toHaveLength(1)
    expect(findByClass(view.nodes, 'km-adopt-title')[0]!.text).toBe('使用 OAuth 账户登录后即可使用该 Provider。')
    view.unmount()

    // The empty-state gate agrees on the same snapshot: a managed legacy
    // route with no keys invites a sign-in instead of claiming an
    // unsupported verdict it does not mean.
    const managed = makeState()
    managed.providers[0] = {
      ...makeOauthProvider(),
      supported: false,
      reason,
      keyCount: 0,
      healthyKeyCount: 0,
      status: 'empty',
      keys: [],
    }
    const managedHarness = makeContext({ ok: true, value: managed })
    const managedStore = createStore(managedHarness.ctx)
    setRuntimeContext({ ctx: managedHarness.ctx, store: managedStore })
    const managedView = mountView(KeysManagerBody)
    await managedView.flush()
    ;(findByClass(managedView.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    managedView.render()
    expect(findByClass(managedView.nodes, 'km-empty-keys')[0]!.text).toContain('还没有账户。添加一个账户后即可使用该 Provider。')
    expect(findByClass(managedView.nodes, 'km-empty-keys')[0]!.text).not.toContain('暂不支持密钥池')
    managedView.unmount()
    setRuntimeContext(null)
  })

  test('a nativeAuth.oauth route without a registered flow hides Add account (C6-2)', async () => {
    // C6-2: the catalog flag says the provider supports OAuth upstream, but
    // the host verdict says no flow can begin here. The sign-in entry must be
    // hidden — offering it would open a dialog whose begin() fails.
    const reason = 'This provider has no OAuth sign-in flow registered in this Harness build'
    const unmanaged = makeState()
    unmanaged.providers[0] = {
      ...makeState().providers[0]!,
      provider: 'antigravity-cli',
      displayName: 'Google Gemini CLI',
      managed: false,
      configured: false,
      active: false,
      supported: false,
      accountSupported: false,
      reason,
      nativeAuth: { env: [], oauth: true },
      keyCount: 0,
      healthyKeyCount: 0,
      status: 'unmanaged',
      keys: [],
    }
    const harness = makeContext({ ok: true, value: unmanaged })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    const head = findByClass(view.nodes, 'km-provider-head')[0]
    expect(head).toBeDefined()
    ;(head!.props!.onClick as () => void)()
    view.render()
    expect(findButtons(view.nodes, '添加账户')).toHaveLength(0)
    // Neither capability exists, so Adopt is disabled and the unsupported
    // headline carries the host's truthful reason instead of a sign-in
    // invitation only the flow-less route cannot honour.
    expect(findButtons(view.nodes, '接管 Provider')[0]!.props!.disabled).toBe(true)
    expect(findByClass(view.nodes, 'km-adopt-title')[0]!.text).toBe('暂不支持密钥池')
    expect(view.nodes.map(node => node.text)).toContain(reason)
    view.unmount()

    // The same verdict on a managed route hides Add account beside the
    // (disabled) Add key entry.
    const managed = makeState()
    managed.providers[0] = {
      ...makeOauthProvider(),
      supported: false,
      accountSupported: false,
      reason,
    }
    const managedHarness = makeContext({ ok: true, value: managed })
    const managedStore = createStore(managedHarness.ctx)
    setRuntimeContext({ ctx: managedHarness.ctx, store: managedStore })
    const managedView = mountView(KeysManagerBody)
    await managedView.flush()
    const managedHead = findByClass(managedView.nodes, 'km-provider-head')[0]
    expect(managedHead).toBeDefined()
    ;(managedHead!.props!.onClick as () => void)()
    managedView.render()
    expect(findButtons(managedView.nodes, '添加账户')).toHaveLength(0)
    expect(findButtons(managedView.nodes, '添加密钥')[0]!.props!.disabled).toBe(true)
    managedView.unmount()
    setRuntimeContext(null)
  })

  test('a managed flow-less route states the unsupported verdict instead of inviting a key (C6-2/M1)', async () => {
    // M1: C6-2 makes a managed route with nativeAuth.oauth but no enumerable
    // flow reachable. Neither capability exists there, so the empty body must
    // not invite a key beside the disabled Add key — it states the truthful
    // unsupported verdict (the same copy the adopt headline uses).
    const reason = 'This provider has no OAuth sign-in flow registered in this Harness build'
    const state = makeState()
    state.providers[0] = {
      ...makeOauthProvider(),
      supported: false,
      accountSupported: false,
      reason,
      keyCount: 0,
      healthyKeyCount: 0,
      status: 'empty',
      keys: [],
    }
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()
    const empty = findByClass(view.nodes, 'km-empty-keys')[0]
    expect(empty).toBeDefined()
    // R5-N1: the flow-less verdict is visible text, not only the disabled Add
    // key's hover title — the empty body states the unsupported headline AND
    // the host's real reason, exactly like the unmanaged adopt panel does.
    expect(empty!.text).toContain('暂不支持密钥池')
    expect(empty!.text).toContain(reason)
    expect(empty!.text).not.toContain('还没有密钥。添加一个后即可使用该 Provider。')
    expect(findButtons(view.nodes, '添加密钥')[0]!.props!.disabled).toBe(true)
    expect(findButtons(view.nodes, '添加账户')).toHaveLength(0)
    view.unmount()
    setRuntimeContext(null)
  })

  test('a managed keyless provider renders the empty-state pill, not the unmanaged label', async () => {
    // Round-3 finding 7: adopting an OAuth-only route sits at
    // managed + zero keys until the first sign-in; the pill must read as
    // the empty state, never as "Not managed" beside the Managed badge.
    const state = makeState()
    state.providers[0] = { ...makeOauthProvider(), keyCount: 0, healthyKeyCount: 0, status: 'empty', keys: [] }
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    const head = findByClass(view.nodes, 'km-provider-head')[0]
    expect(head).toBeDefined()
    const headText = descendants(view.nodes, head!).map(node => node.text).filter(Boolean)
    expect(headText).toContain('暂无密钥')
    expect(headText).not.toContain('未接管')
    view.unmount()
    setRuntimeContext(null)

    // The unmanaged route keeps the default arm.
    const unmanaged = makeState()
    const unmanagedHarness = makeContext({ ok: true, value: unmanaged })
    const unmanagedStore = createStore(unmanagedHarness.ctx)
    setRuntimeContext({ ctx: unmanagedHarness.ctx, store: unmanagedStore })
    const unmanagedView = mountView(KeysManagerBody)
    await unmanagedView.flush()
    const deepInfraHead = findByClass(unmanagedView.nodes, 'km-provider-head')[1]
    expect(deepInfraHead).toBeDefined()
    const deepInfraText = descendants(unmanagedView.nodes, deepInfraHead!).map(node => node.text).filter(Boolean)
    expect(deepInfraText).toContain('未接管')
    expect(deepInfraText).not.toContain('暂无密钥')
    unmanagedView.unmount()
    setRuntimeContext(null)
  })

  test('an OAuth-only keyless route invites a sign-in instead of telling the user to add a key (I-000085)', async () => {
    // Round-4 finding 4: on a managed route with no key capability, Add key
    // is disabled, so the empty body must invite the only available action
    // (Add account) rather than "Add one".
    const state = makeState()
    state.providers[0] = {
      ...makeOauthProvider(),
      supported: false,
      accountSupported: true,
      reason: 'Uses ChatGPT OAuth sign-in only; no API-key credential',
      keyCount: 0,
      healthyKeyCount: 0,
      status: 'empty',
      keys: [],
    }
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()
    const empty = findByClass(view.nodes, 'km-empty-keys')[0]
    expect(empty).toBeDefined()
    // The sign-in invitation, resolved from the dictionary — never the
    // key-capable "Add one" copy, and never the raw key name. R5-N1 appends
    // the host's reason beneath every key-unsupported empty body (the same
    // rule the unmanaged adopt panel applies), so the copy is matched rather
    // than pinned to the whole block.
    expect(empty!.text).toContain('还没有账户。添加一个账户后即可使用该 Provider。')
    expect(empty!.text).not.toContain('还没有密钥。添加一个后即可使用该 Provider。')
    expect(empty!.text).toContain('Uses ChatGPT OAuth sign-in only; no API-key credential')
    expect(empty!.text).not.toContain('noKeys')
    // The viable action is present beside the copy; Add key stays gated.
    expect(findButtons(view.nodes, '添加账户')).toHaveLength(1)
    expect(findButtons(view.nodes, '添加密钥')[0]!.props!.disabled).toBe(true)
    view.unmount()
    setRuntimeContext(null)
  })

  test('oauth rows render as distinct account rows with identity, glyph, and counters', async () => {
    const state = makeState()
    state.providers[0] = makeOauthProvider()
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    const head = findByClass(view.nodes, 'km-provider-head')[0]
    expect(head).toBeDefined()
    ;(head!.props!.onClick as () => void)()
    view.render()

    expect(findByClass(view.nodes, 'km-account-row')).toHaveLength(1)
    expect(findByClass(view.nodes, 'km-key-row')).toHaveLength(1)
    const row = findByClass(view.nodes, 'km-account-row')[0]!
    const inside = descendants(view.nodes, row)
    expect(inside.some(node => node.text === 'work@anthropic.example')).toBe(true)
    expect(findByClass(view.nodes, 'km-account-glyph')).toHaveLength(1)
    // N5: resolved dictionary values, not key names or a pinned separator.
    expect(inside.some(node => node.text === '账户')).toBe(true)
    // Round-3 N1: the counter parts asserted individually, never as a
    // joined string pin of the separator format.
    expect(inside.some(node => node.text === '使用 3 次')).toBe(true)
    expect(inside.some(node => node.text === '失败 1 次')).toBe(true)
    // R7 nit: scope the pill query to the account row — the provider header
    // renders one too, so a whole-view count passes even when the row's own
    // pill is missing — and assert the resolved copy.
    const pills = findByClass(inside, 'km-status')
    expect(pills).toHaveLength(1)
    expect(pills[0]!.text).toBe('正常')
    view.unmount()
    setRuntimeContext(null)
  })

  test('a demoted account row resolves the missing status copy', async () => {
    // R7 nit: the demoted row's own pill renders the resolved
    // "credential missing" copy, scoped to the row instead of the view.
    const state = makeState()
    state.providers[0] = { ...makeOauthProvider(), keys: [{ ...makeOauthKey(), status: 'missing', valueMissing: true }] }
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()

    const row = findByClass(view.nodes, 'km-account-row')[0]!
    const pills = findByClass(descendants(view.nodes, row), 'km-status')
    expect(pills).toHaveLength(1)
    expect(pills[0]!.text).toBe('凭证缺失')
    view.unmount()
    setRuntimeContext(null)
  })

  test('a cooling account row resolves the cooling status copy', async () => {
    // I-000105: the cooling arm is rendered and asserted by its resolved
    // copy, so the dictionary entry is exercised rather than dead fixture.
    const cooldownUntil = Date.now() + 60_000
    const state = makeState()
    state.providers[0] = {
      ...makeOauthProvider(),
      keys: [{ ...makeOauthKey(), status: 'cooling', cooldownUntil }],
    }
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()

    const row = findByClass(view.nodes, 'km-account-row')[0]!
    const pills = findByClass(descendants(view.nodes, row), 'km-status')
    expect(pills).toHaveLength(1)
    expect(pills[0]!.text).toBe('冷却中')
    // R9 nit: the cooling WINDOW itself must be observable, not just the
    // pill. AccountRow renders the resolved "recovers at" copy on a
    // `km-key-time km-warn` node only while `cold` is true, so a regression
    // that hardcodes cold=false drops the node (and the resolved timestamp).
    const coldLines = findByClass(descendants(view.nodes, row), 'km-warn')
    expect(coldLines).toHaveLength(1)
    expect(String(coldLines[0]!.props!.className).split(/\s+/)).toContain('km-key-time')
    const clock = new Intl.DateTimeFormat('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(cooldownUntil))
    expect(coldLines[0]!.text).toBe(`${clock} 恢复`)
    view.unmount()
    setRuntimeContext(null)
  })

  test('a paused account row resolves the paused status copy', async () => {
    // I-000105: `statusKey` maps 'paused' to `keyStatusPaused`; the fixture
    // must carry the resolved copy, or the row would render the bare key.
    const state = makeState()
    state.providers[0] = { ...makeOauthProvider(), keys: [{ ...makeOauthKey(), status: 'paused' }] }
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()

    const row = findByClass(view.nodes, 'km-account-row')[0]!
    const pills = findByClass(descendants(view.nodes, row), 'km-status')
    expect(pills).toHaveLength(1)
    expect(pills[0]!.text).toBe('已暂停')
    view.unmount()
    setRuntimeContext(null)
  })

  test('the projected account row is badged and its Set active entry is disabled', async () => {
    // Step 6: exactly one account row carries the projection badge, and
    // only that row's Set active entry is disabled.
    const state = makeState()
    const projected = { ...makeOauthKey(), projected: true }
    const other = { ...makeOauthKey(), id: 'k_oauth8', oauth: { provider: 'zai-coding-cn', email: 'other@anthropic.example', accountId: 'acc_8', expiresAt: Date.now() + 3_600_000 } }
    state.providers[0] = { ...makeOauthProvider(), keys: [projected, other] }
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()

    const rows = findByClass(view.nodes, 'km-account-row')
    expect(rows).toHaveLength(2)
    const badged = rows.filter(row => descendants(view.nodes, row).some(node => node.text === '服务中'))
    expect(badged).toHaveLength(1)
    const dots = descendants(view.nodes, badged[0]!).filter(node => node.type === 'button' && node.props?.['aria-haspopup'] === 'menu')
    ;(dots[0]!.props!.onClick as () => void)()
    view.render()
    const activate = descendants(view.nodes, badged[0]!).filter(node => node.type === 'button' && node.text.includes('设为当前'))
    expect(activate).toHaveLength(1)
    expect(activate[0]!.props!.disabled).toBe(true)

    // The non-projected row keeps Set active enabled.
    const otherRow = rows.find(row => row.path !== badged[0]!.path)!
    const otherDots = descendants(view.nodes, otherRow).filter(node => node.type === 'button' && node.props?.['aria-haspopup'] === 'menu')
    ;(otherDots[0]!.props!.onClick as () => void)()
    view.render()
    const otherActivate = descendants(view.nodes, otherRow).filter(node => node.type === 'button' && node.text.includes('设为当前'))
    expect(otherActivate).toHaveLength(1)
    expect(otherActivate[0]!.props!.disabled).toBe(false)
    view.unmount()
    setRuntimeContext(null)
  })

  test('after a demotion the badge and Set active return to the not-serving state', async () => {
    // Round-3 finding 4, client view: what the host publishes after its own
    // demotion (no row projected) drops the serving badge and re-enables
    // Set active — the documented re-activation path is reachable again.
    const demoted = makeState()
    const row = makeOauthKey()
    demoted.providers[0] = { ...makeOauthProvider(), keys: [row] }
    const harness = makeContext({ ok: true, value: demoted })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()
    const rows = findByClass(view.nodes, 'km-account-row')
    expect(rows).toHaveLength(1)
    expect(rows.filter(row => descendants(view.nodes, row).some(node => node.text === '服务中'))).toHaveLength(0)
    const dots = descendants(view.nodes, rows[0]!).filter(node => node.type === 'button' && node.props?.['aria-haspopup'] === 'menu')
    ;(dots[0]!.props!.onClick as () => void)()
    view.render()
    const activate = descendants(view.nodes, rows[0]!).filter(node => node.type === 'button' && node.text.includes('设为当前'))
    expect(activate).toHaveLength(1)
    expect(activate[0]!.props!.disabled).toBe(false)
    view.unmount()
    setRuntimeContext(null)
  })

  test('the delete-account copy states the key-pool fallback only for key-capable routes', async () => {
    // Step 8: an OAuth-only route states the real consequence (no serving
    // until re-login); a key-capable route keeps the fallback clause.
    const buildCopy = async (supported: boolean): Promise<string> => {
      const state = makeState()
      state.providers[0] = { ...makeOauthProvider(), supported, reason: supported ? undefined : 'Uses ChatGPT OAuth sign-in only; no API-key credential' }
      const harness = makeContext({ ok: true, value: state })
      const store = createStore(harness.ctx)
      setRuntimeContext({ ctx: harness.ctx, store })
      const view = mountView(KeysManagerBody)
      await view.flush()
      ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
      view.render()
      const dots = descendants(view.nodes, findByClass(view.nodes, 'km-account-row')[0]!).filter(node => node.type === 'button' && node.props?.['aria-haspopup'] === 'menu')
      ;(dots[0]!.props!.onClick as () => void)()
      view.render()
      // R6 nit: locate the destructive account menu item by the structural
      // hooks the row already renders (role="menuitem" + km-menu-danger)
      // instead of the stub's key-name echo for t('delete').
      const del = descendants(view.nodes, findByClass(view.nodes, 'km-account-row')[0]!)
        .filter(node => node.type === 'button' && node.props?.['role'] === 'menuitem' && findByClass([node], 'km-menu-danger').length > 0)
      expect(del).toHaveLength(1)
      ;(del[0]!.props!.onClick as () => void)()
      view.render()
      const copy = findByClass(view.nodes, 'km-modal-copy')[0]!
      view.unmount()
      setRuntimeContext(null)
      return copy.text
    }
    // Round-3 N2: assert the copy itself through its distinguishing
    // phrases — a swapped translation or key-name echo can no longer pass.
    expect(await buildCopy(true)).toContain('回落到 API-key 池')
    expect(await buildCopy(true)).not.toContain('停止服务')
    expect(await buildCopy(false)).toContain('停止服务')
    expect(await buildCopy(false)).not.toContain('回落到 API-key 池')
  })

/** The unmanaged `kilo` extra card the in-process sign-in owns. */
function makeKiloProvider(): ProviderView {
  return {
    provider: 'kilo',
    displayName: 'Kilo',
    source: 'extra',
    managed: false,
    configured: false,
    active: false,
    supported: true,
    accountSupported: true,
    settingsNs: 'llm-pi-ai',
    settingsPath: ['providers', 'kilo'],
    apiKeyEnv: null,
    brokerRef: null,
    extra: true,
    extraId: 'kilo',
    api: 'openai-completions',
    baseURL: 'https://api.kilo.ai/api/gateway',
    env: [],
    defaultBaseURL: 'https://api.kilo.ai/api/gateway',
    nativeAuth: null,
    models: [],
    keyCount: 0,
    healthyKeyCount: 0,
    status: 'unmanaged',
    keys: [],
  }
}

/** A managed `zai` route holding one in-process sign-in row. */
function makeSignInProvider(): ProviderView {
  const base = makeState().providers[0]!
  return {
    ...base,
    provider: 'zai',
    displayName: 'Z.AI (GLM Coding Plan)',
    accountSupported: true,
    apiKeyEnv: 'KEYSMGR_ZAI_AAAAAA',
    brokerRef: 'KEYSMGR_ZAI_AAAAAA',
    keys: [{ ...base.keys[0]!, id: 'k_signin1', alias: 'GLM', importedFrom: 'signin:zai-coding-plan' }],
  }
}

/** The zai paste step: a browser URL notice plus a text prompt. */
function makePasteAttemptView(): AccountAttemptView {
  return {
    ...makeAttemptView(),
    provider: 'zai',
    notices: [{ message: 'Open this URL to continue signing in.', url: 'https://chat.z.ai/api/oauth/authorize' }],
    prompt: { kind: 'manual-code', message: 'Paste the final redirect URL or the authorization code' },
  }
}

  test('the sign-in capability follows the host verdict, not the catalog flag', () => {
    // A route with no catalog OAuth flag still reports the host's verdict
    // (issue #15: kilo/zai sign in through this plugin, not through pi-ai).
    const kilo = makeKiloProvider()
    expect(oauthCapable(kilo)).toBe(true)
    // A legacy snapshot predates the verdict and keeps the catalog fallback.
    const legacy = { ...kilo, accountSupported: undefined, nativeAuth: { env: [], oauth: true } }
    expect(oauthCapable(legacy)).toBe(true)
    expect(oauthCapable({ ...legacy, nativeAuth: { env: [], oauth: false } })).toBe(false)
    // An explicit refusal wins over a catalog flag that says otherwise.
    expect(oauthCapable({ ...kilo, accountSupported: false, nativeAuth: { env: [], oauth: true } })).toBe(false)
  })

  // I-000263: this card starts a sign-in without adopting, so its progress
  // copy names the sign-in; the adopt copy stays on the real adopt buttons.
  test('an unmanaged extra card signs in directly and reports a sign-in, never an adopt, while it starts', async () => {
    expectLocaleParity(['signingIn'])
    const state = makeState()
    state.providers = [makeKiloProvider()]
    const harness = makeContext()
    const calls: string[] = []
    let releaseLogin!: () => void
    const loginEntered = new Promise<void>(resolve => { releaseLogin = resolve })
    harness.ctx.connection.rpc.call = async (_channel, endpoint, payload) => {
      calls.push(endpoint)
      if (endpoint === 'keysManager/getState') return { ok: true, value: state }
      if (endpoint === 'keysManager/beginAccountLogin') {
        expect(payload).toEqual({ args: { provider: 'kilo', alias: undefined } })
        await loginEntered
        return { ok: true, value: makePendingAttemptView() }
      }
      if (endpoint === 'keysManager/accountAttempt') return { ok: true, value: makePendingAttemptView() }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()

    const addAccount = findButtons(view.nodes, '添加账户')[0]
    expect(addAccount).toBeDefined()
    ;(addAccount!.props!.onClick as () => void)()

    // While the login call is in flight the button reports a sign-in. The
    // adopt copy would claim a step this path never runs.
    expect(findButtons(view.nodes, '正在登录…')).toHaveLength(1)
    expect(findButtons(view.nodes, '接管中…')).toHaveLength(0)

    releaseLogin()
    await view.flush()

    // The first sign-in creates the route, so no adopt step runs first.
    expect(calls).toContain('keysManager/beginAccountLogin')
    expect(calls).not.toContain('keysManager/adoptProvider')
    view.unmount()
    setRuntimeContext(null)
  })

  test('the sign-in dialog shows the browser link and the paste hint', async () => {
    const state = makeState()
    state.providers = [makeSignInProvider()]
    const harness = makeContext()
    // The next parked prompt, swapped in when an answer is submitted. The
    // first re-park repeats the message verbatim (the Z.AI retry), which the
    // prompt-signature effect cannot notice.
    let answers = 0
    let current = makePasteAttemptView()
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      if (endpoint === 'keysManager/getState') return { ok: true, value: state }
      if (endpoint === 'keysManager/beginAccountLogin') return { ok: true, value: current }
      if (endpoint === 'keysManager/accountAttempt') return { ok: true, value: current }
      if (endpoint === 'keysManager/answerAccountPrompt') {
        answers += 1
        current = answers === 1
          ? { ...makePasteAttemptView(), updatedAt: 5 }
          : { ...makePasteAttemptView(), prompt: { kind: 'manual-code', message: 'Paste the new code' }, updatedAt: 6 }
        return { ok: true, value: null }
      }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()

    const addAccount = findButtons(view.nodes, '添加账户')[0]
    expect(addAccount).toBeDefined()
    ;(addAccount!.props!.onClick as () => void)()
    await view.flush()

    expect(findByClass(view.nodes, 'km-modal')).toHaveLength(1)
    const link = hostNodes(view.nodes).find(node => node.type === 'a')
    expect(link?.props?.href).toBe('https://chat.z.ai/api/oauth/authorize')
    // The rule's manual paste step, and the wording a `zcode://` redirect needs.
    expect(view.nodes.some(node => node.text === 'Paste the final redirect URL or the authorization code')).toBe(true)
    expect(view.nodes.some(node => node.text === '从浏览器地址栏复制完整 URL，或只粘贴授权码。')).toBe(true)

    // Finding 3: a pasted code is the only secret in the exchange (Z.AI's flow
    // has no PKCE), so the field is masked, never autofilled, and a reveal
    // toggle unmasks it on demand.
    const inPromptForm = (checkbox: boolean): FlatNode | undefined => {
      const form = findByClass(view.nodes, 'km-login-prompt')[0]
      if (form === undefined) return undefined
      return descendants(view.nodes, form).find(node =>
        node.type === 'input' && (node.props?.type === 'checkbox') === checkbox)
    }
    const pasteInput = (): FlatNode => inPromptForm(false)!
    const reveal = (): FlatNode => inPromptForm(true)!
    expect(pasteInput().props).toMatchObject({ type: 'password', autoComplete: 'new-password' })
    expect(reveal().props?.checked).toBe(false)
    ;(reveal().props!.onChange as (event: unknown) => void)({ target: { checked: true } })
    view.render()
    expect(pasteInput().props?.type).toBe('text')

    // The safety property: the next code starts masked even when the host
    // re-parks the identical prompt (the retry path), and again when it asks a
    // different question.
    const answerOnce = async (): Promise<void> => {
      ;(pasteInput().props!.onChange as (event: unknown) => void)({ target: { value: 'the-code' } })
      view.render()
      const form = findByClass(view.nodes, 'km-login-prompt')[0]!
      ;(form.props!.onSubmit as (event: { preventDefault(): void }) => void)({ preventDefault() {} })
      await view.flush()
      // The poll that delivers the new prompt resolves after the first flush
      // drained; its render queues the re-mask effect, so drain once more.
      await view.flush()
    }
    await answerOnce()
    expect(view.nodes.some(node => node.text === 'Paste the final redirect URL or the authorization code')).toBe(true)
    expect(pasteInput().props?.type).toBe('password')
    expect(reveal().props?.checked).toBe(false)

    // Reveal again, then let the host ask something new.
    ;(reveal().props!.onChange as (event: unknown) => void)({ target: { checked: true } })
    view.render()
    await answerOnce()
    expect(view.nodes.some(node => node.text === 'Paste the new code')).toBe(true)
    expect(pasteInput().props?.type).toBe('password')
    expect(reveal().props?.checked).toBe(false)
    view.unmount()
    setRuntimeContext(null)
  })

  test('the sign-in dialog cancels an in-process attempt', async () => {
    const state = makeState()
    state.providers = [makeSignInProvider()]
    let cancelled = false
    const harness = makeContext()
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      if (endpoint === 'keysManager/getState') return { ok: true, value: state }
      if (endpoint === 'keysManager/beginAccountLogin') return { ok: true, value: makePasteAttemptView() }
      if (endpoint === 'keysManager/cancelAccountLogin') {
        cancelled = true
        return { ok: true, value: null }
      }
      if (endpoint === 'keysManager/accountAttempt') {
        return {
          ok: true,
          value: cancelled
            ? { ...makePasteAttemptView(), status: 'cancelled', prompt: undefined, updatedAt: 9, error: 'The zai sign-in was cancelled' }
            : makePasteAttemptView(),
        }
      }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()
    ;(findButtons(view.nodes, '添加账户')[0]!.props!.onClick as () => void)()
    await view.flush()

    const cancel = findButtons(view.nodes, '取消')[0]
    expect(cancel).toBeDefined()
    ;(cancel!.props!.onClick as () => void)()
    await view.flush()
    expect(cancelled).toBe(true)
    // The poller sees the terminal state and renders it.
    expect(view.nodes.some(node => node.text === 'The zai sign-in was cancelled')).toBe(true)
    view.unmount()
    setRuntimeContext(null)
  })

  test('a seam-driven login dialog offers no Cancel', async () => {
    // The seam settles its own attempts; the dialog can only be closed.
    const state = makeState()
    state.providers[0] = makeOauthProvider()
    const harness = makeContext()
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      if (endpoint === 'keysManager/getState') return { ok: true, value: state }
      if (endpoint === 'keysManager/beginAccountLogin') return { ok: true, value: makeAttemptView() }
      if (endpoint === 'keysManager/accountAttempt') return { ok: true, value: makeAttemptView() }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()
    ;(findButtons(view.nodes, '添加账户')[0]!.props!.onClick as () => void)()
    await view.flush()

    expect(findByClass(view.nodes, 'km-modal')).toHaveLength(1)
    expect(findButtons(view.nodes, '取消')).toHaveLength(0)
    view.unmount()
    setRuntimeContext(null)
  })

  test('a sign-in row offers Sign in again with its own row id', async () => {
    const state = makeState()
    state.providers = [makeSignInProvider()]
    const harness = makeContext()
    let loginArgs: unknown
    harness.ctx.connection.rpc.call = async (_channel, endpoint, payload) => {
      if (endpoint === 'keysManager/getState') return { ok: true, value: state }
      if (endpoint === 'keysManager/beginAccountLogin') {
        loginArgs = payload
        return { ok: true, value: makePendingAttemptView() }
      }
      if (endpoint === 'keysManager/accountAttempt') return { ok: true, value: makePendingAttemptView() }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()

    const row = findByClass(view.nodes, 'km-key-row')[0]!
    const dots = descendants(view.nodes, row).filter(node => node.type === 'button' && node.props?.['aria-haspopup'] === 'menu')
    ;(dots[0]!.props!.onClick as () => void)()
    view.render()
    const reauth = descendants(view.nodes, findByClass(view.nodes, 'km-key-row')[0]!)
      .filter(node => node.type === 'button' && node.text.includes('重新登录'))
    expect(reauth).toHaveLength(1)
    ;(reauth[0]!.props!.onClick as () => void)()
    await view.flush()
    expect(loginArgs).toEqual({ args: { provider: 'zai', alias: 'GLM', targetAccountId: 'k_signin1' } })
    view.unmount()
    setRuntimeContext(null)
  })

  test('the new sign-in strings are translated in every locale', () => {
    expectLocaleParity(['signInAgain', 'loginPasteHint'])
  })

  test('the account re-authentication entry carries the target row id', async () => {
    // Round-3 finding 6, client half: Re-authenticate passes the row id so
    // the host can bind the fresh grant to that row.
    const state = makeState()
    state.providers[0] = makeOauthProvider()
    let loginArgs: unknown
    const harness = makeContext({ ok: true, value: state })
    const originalCall = harness.ctx.connection.rpc.call.bind(harness.ctx.connection.rpc)
    harness.ctx.connection.rpc.call = async (channel, endpoint, payload) => {
      if (endpoint === 'keysManager/beginAccountLogin') {
        loginArgs = payload
        return { ok: true, value: makePendingAttemptView() }
      }
      if (endpoint === 'keysManager/accountAttempt') return { ok: true, value: makePendingAttemptView() }
      return originalCall(channel, endpoint, payload)
    }
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()
    const dots = descendants(view.nodes, findByClass(view.nodes, 'km-account-row')[0]!).filter(node => node.type === 'button' && node.props?.['aria-haspopup'] === 'menu')
    ;(dots[0]!.props!.onClick as () => void)()
    view.render()
    const reauth = descendants(view.nodes, findByClass(view.nodes, 'km-account-row')[0]!).filter(node => node.type === 'button' && node.text.includes('重新认证'))
    expect(reauth).toHaveLength(1)
    ;(reauth[0]!.props!.onClick as () => void)()
    await view.flush()
    expect(loginArgs).toEqual({ args: { provider: 'zai-coding-cn', alias: 'Work account', targetAccountId: 'k_oauth9' } })
    view.unmount()
    setRuntimeContext(null)
  })

  test('login dialog walks prompt → answer → ready and closes after a state refresh', async () => {
    const state = makeState()
    state.providers[0] = makeOauthProvider()
    let answered = false
    let getStateCalls = 0
    const harness = makeContext()
    harness.ctx.connection.rpc.call = async (_channel, endpoint, payload) => {
      if (endpoint === 'keysManager/getState') {
        getStateCalls += 1
        return { ok: true, value: state }
      }
      if (endpoint === 'keysManager/beginAccountLogin') {
        expect(payload).toEqual({ args: { provider: 'zai-coding-cn', alias: undefined } })
        return { ok: true, value: makeAttemptView() }
      }
      if (endpoint === 'keysManager/answerAccountPrompt') {
        expect(payload).toEqual({ args: { attemptId: 'la_1_ab', value: '123-456' } })
        answered = true
        return { ok: true, value: null }
      }
      if (endpoint === 'keysManager/accountAttempt') {
        return { ok: true, value: answered ? makeReadyAttemptView() : makeAttemptView() }
      }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()

    const addAccount = findButtons(view.nodes, '添加账户')[0]
    expect(addAccount).toBeDefined()
    ;(addAccount!.props!.onClick as () => void)()
    await view.flush()

    // The dialog shows the browser-open notice and the parked prompt.
    expect(findByClass(view.nodes, 'km-modal')).toHaveLength(1)
    const link = hostNodes(view.nodes).find(node => node.type === 'a')
    expect(link?.props?.href).toBe('https://example.com/authorize')
    expect(link?.text).toContain('在浏览器中打开')
    expect(findButtons(view.nodes, '提交')).toHaveLength(1)
    expect(view.nodes.some(node => node.text === 'Paste the verification code')).toBe(true)

    const form = findByClass(view.nodes, 'km-login-prompt')[0]
    expect(form).toBeDefined()
    const promptInput = descendants(view.nodes, form!).find(node => node.type === 'input')
    expect(promptInput).toBeDefined()
    ;(promptInput!.props!.onChange as (event: unknown) => void)({ target: { value: '123-456' } })
    view.render()
    const submittedForm = findByClass(view.nodes, 'km-login-prompt')[0]
    expect(submittedForm).toBeDefined()
    ;(submittedForm!.props!.onSubmit as (event: { preventDefault(): void }) => void)({ preventDefault() {} })
    await view.flush()

    expect(answered).toBe(true)
    // ready: snapshot refresh, then the dialog closes itself.
    expect(findByClass(view.nodes, 'km-modal')).toHaveLength(0)
    expect(getStateCalls).toBeGreaterThanOrEqual(2)
    view.unmount()
    setRuntimeContext(null)
  })

  // Round-9 finding P2: a select is a closed choice whose answer starts empty,
  // and the empty string matched no rendered option — the submit button stayed
  // disabled until the user touched the control, so a one-option prompt could
  // not be answered at all. The dialog now seeds the answer from the first
  // option whenever the parked prompt arrives or changes.

  test('a select prompt starts on its first option so submit is enabled without a manual change (P2)', async () => {
    const state = makeState()
    state.providers[0] = makeOauthProvider()
    const selectAttempt = makeSelectAttemptView([
      { id: 'personal', label: 'Personal account' },
      { id: 'work', label: 'Work account' },
    ])
    const harness = makeContext()
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      if (endpoint === 'keysManager/getState') return { ok: true, value: state }
      if (endpoint === 'keysManager/beginAccountLogin') return { ok: true, value: selectAttempt }
      if (endpoint === 'keysManager/accountAttempt') return { ok: true, value: selectAttempt }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()
    const addAccount = findButtons(view.nodes, '添加账户')[0]
    expect(addAccount).toBeDefined()
    ;(addAccount!.props!.onClick as () => void)()
    await view.flush()

    const form = findByClass(view.nodes, 'km-login-prompt')[0]
    expect(form).toBeDefined()
    const select = descendants(view.nodes, form!).find(node => node.type === 'select')
    expect(select).toBeDefined()
    // Seeded from the first option, matching a rendered option exactly.
    expect(select!.props!.value).toBe('personal')
    const submit = findButtons(view.nodes, '提交')[0]
    expect(submit).toBeDefined()
    expect(submit!.props!.disabled).toBe(false)
    view.unmount()
    setRuntimeContext(null)
  })

  test('a one-option select prompt can be submitted and sends that option (P2)', async () => {
    const state = makeState()
    state.providers[0] = makeOauthProvider()
    const selectAttempt = makeSelectAttemptView([{ id: 'only', label: 'Only account' }])
    const answers: Array<{ args: { attemptId: string; value: string } }> = []
    const harness = makeContext()
    harness.ctx.connection.rpc.call = async (_channel, endpoint, payload) => {
      if (endpoint === 'keysManager/getState') return { ok: true, value: state }
      if (endpoint === 'keysManager/beginAccountLogin') return { ok: true, value: selectAttempt }
      if (endpoint === 'keysManager/accountAttempt') return { ok: true, value: selectAttempt }
      if (endpoint === 'keysManager/answerAccountPrompt') {
        answers.push(payload as { args: { attemptId: string; value: string } })
        return { ok: true, value: null }
      }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()
    const addAccount = findButtons(view.nodes, '添加账户')[0]
    expect(addAccount).toBeDefined()
    ;(addAccount!.props!.onClick as () => void)()
    await view.flush()

    const submit = findButtons(view.nodes, '提交')[0]
    expect(submit).toBeDefined()
    expect(submit!.props!.disabled).toBe(false)
    const form = findByClass(view.nodes, 'km-login-prompt')[0]
    expect(form).toBeDefined()
    ;(form!.props!.onSubmit as (event: { preventDefault(): void }) => void)({ preventDefault() {} })
    await view.flush()
    // No manual selection: the first (and only) option is what gets sent.
    expect(answers).toEqual([{ args: { attemptId: 'la_1_ab', value: 'only' } }])
    view.unmount()
    setRuntimeContext(null)
  })

  test('notice URLs only render as links for http/https schemes (S2)', async () => {
    const state = makeState()
    state.providers[0] = makeOauthProvider()
    const unsafeAttempt = { ...makeAttemptView(), notices: [{ message: 'Open this page to continue signing in.', url: 'javascript:alert(1)' }] }
    const harness = makeContext()
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      if (endpoint === 'keysManager/getState') return { ok: true, value: state }
      if (endpoint === 'keysManager/beginAccountLogin') return { ok: true, value: unsafeAttempt }
      if (endpoint === 'keysManager/accountAttempt') return { ok: true, value: unsafeAttempt }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()
    const addAccount = findButtons(view.nodes, '添加账户')[0]
    ;(addAccount!.props!.onClick as () => void)()
    await view.flush()

    // A non-http(s) notice URL stays plain text: no anchor, no href.
    expect(hostNodes(view.nodes).filter(node => node.type === 'a')).toHaveLength(0)
    expect(view.nodes.some(node => node.text.includes('Open this page to continue signing in.'))).toBe(true)
    view.unmount()
    setRuntimeContext(null)
  })

  test('a vanished login flow ends the dialog with the neutral flow-ended state', async () => {
    const state = makeState()
    state.providers[0] = makeOauthProvider()
    let accountAttemptCalls = 0
    const harness = makeContext()
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      if (endpoint === 'keysManager/getState') return { ok: true, value: state }
      if (endpoint === 'keysManager/beginAccountLogin') return { ok: true, value: makePendingAttemptView() }
      if (endpoint === 'keysManager/accountAttempt') {
        accountAttemptCalls += 1
        return { ok: true, value: null }
      }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()

    const addAccount = findButtons(view.nodes, '添加账户')[0]
    expect(addAccount).toBeDefined()
    ;(addAccount!.props!.onClick as () => void)()
    await view.flush()

    // null means the flow is gone: a neutral ended state, not success.
    expect(findByClass(view.nodes, 'km-modal')).toHaveLength(1)
    expect(view.nodes.some(node => node.text === '本次登录流程已结束，请关闭窗口后重新开始。')).toBe(true)
    expect(view.nodes.some(node => node.text === '登录成功。')).toBe(false)
    const pollsAtEnd = accountAttemptCalls
    await view.flush()
    await view.flush()
    expect(accountAttemptCalls).toBe(pollsAtEnd)
    view.unmount()
    setRuntimeContext(null)
  })

  test('three consecutive polling failures stop polling and render the failure notice (N1)', async () => {
    // Fake only the dialog's polling interval: the mount harness awaits
    // real setTimeout(0) ticks in flush().
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
    try {
      const state = makeState()
      state.providers[0] = makeOauthProvider()
      let accountAttemptCalls = 0
      const harness = makeContext()
      harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
        if (endpoint === 'keysManager/getState') return { ok: true, value: state }
        if (endpoint === 'keysManager/beginAccountLogin') return { ok: true, value: makePendingAttemptView() }
        if (endpoint === 'keysManager/accountAttempt') {
          accountAttemptCalls += 1
          return { ok: false, error: { message: 'host restarted under the dialog' } }
        }
        return { ok: false, error: { message: `unexpected ${endpoint}` } }
      }
      const store = createStore(harness.ctx)
      setRuntimeContext({ ctx: harness.ctx, store })
      const view = mountView(KeysManagerBody)
      await view.flush()
      ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
      view.render()
      ;(findButtons(view.nodes, '添加账户')[0]!.props!.onClick as () => void)()
      await view.flush()
      // Initial poll + two interval ticks = three consecutive failures.
      await vi.advanceTimersByTimeAsync(1000)
      await view.flush()
      await vi.advanceTimersByTimeAsync(1000)
      await view.flush()
      expect(accountAttemptCalls).toBe(3)
      // The failure notice renders with the RPC error instead of an endless
      // "Waiting for authorization…".
      expect(findByClass(view.nodes, 'km-modal')).toHaveLength(1)
      expect(view.nodes.some(node => node.text === '登录失败')).toBe(true)
      expect(view.nodes.some(node => node.text.includes('host restarted under the dialog'))).toBe(true)
      // Polling stopped: further time adds no calls.
      await vi.advanceTimersByTimeAsync(5000)
      await view.flush()
      expect(accountAttemptCalls).toBe(3)
      view.unmount()
    } finally {
      vi.useRealTimers()
      setRuntimeContext(null)
    }
  })

  test('overlapping login polls cannot resurrect an older nonterminal state (C5)', async () => {
    // Round-5 finding C5: an accountAttempt RPC that outlasts the 1 s tick can
    // resolve out of order, and an older `pending` view landing after a newer
    // `failed` left the dialog stuck nonterminal forever. The poll loop skips
    // its tick while a poll is in flight, and any response older than the
    // state already shown is discarded.
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
    try {
      const state = makeState()
      state.providers[0] = makeOauthProvider()
      let accountAttemptCalls = 0
      const deferred: Array<(value: RpcResult) => void> = []
      const olderPending = makePendingAttemptView()
      const failed = { ...makeAttemptView(), status: 'failed' as const, prompt: undefined, error: 'sign-in rejected', updatedAt: 5 }
      const harness = makeContext()
      harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
        if (endpoint === 'keysManager/getState') return { ok: true, value: state }
        if (endpoint === 'keysManager/beginAccountLogin') return { ok: true, value: makeAttemptView() }
        if (endpoint === 'keysManager/answerAccountPrompt') return { ok: true, value: null }
        if (endpoint === 'keysManager/accountAttempt') {
          accountAttemptCalls += 1
          if (accountAttemptCalls === 1) return { ok: true, value: makeAttemptView() }
          // The interval's poll outlasts several ticks.
          if (accountAttemptCalls === 2) return new Promise<RpcResult>(resolve => deferred.push(resolve))
          return { ok: true, value: failed }
        }
        return { ok: false, error: { message: `unexpected ${endpoint}` } }
      }
      const store = createStore(harness.ctx)
      setRuntimeContext({ ctx: harness.ctx, store })
      const view = mountView(KeysManagerBody)
      await view.flush()
      ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
      view.render()
      ;(findButtons(view.nodes, '添加账户')[0]!.props!.onClick as () => void)()
      await view.flush()
      expect(accountAttemptCalls).toBe(1)

      // A slow poll is in flight; further ticks must not stack behind it.
      await vi.advanceTimersByTimeAsync(1000)
      expect(accountAttemptCalls).toBe(2)
      await vi.advanceTimersByTimeAsync(3000)
      expect(accountAttemptCalls).toBe(2)

      // Answering the prompt forces a fresh poll, which returns the terminal
      // failed state out of order with the still-pending interval poll.
      const form = findByClass(view.nodes, 'km-login-prompt')[0]
      expect(form).toBeDefined()
      const input = descendants(view.nodes, form!).find(node => node.type === 'input')
      ;(input!.props!.onChange as (event: unknown) => void)({ target: { value: '123-456' } })
      view.render()
      const submitted = findByClass(view.nodes, 'km-login-prompt')[0]
      ;(submitted!.props!.onSubmit as (event: { preventDefault(): void }) => void)({ preventDefault() {} })
      await view.flush()
      expect(accountAttemptCalls).toBe(3)
      expect(view.nodes.some(node => node.text === '登录失败')).toBe(true)
      expect(view.nodes.some(node => node.text.includes('sign-in rejected'))).toBe(true)

      // The earlier pending response resolves late: it must not reopen the flow.
      deferred[0]!({ ok: true, value: olderPending })
      await view.flush()
      expect(view.nodes.some(node => node.text === '登录失败')).toBe(true)
      expect(view.nodes.some(node => node.text === '等待授权…')).toBe(false)
      expect(findByClass(view.nodes, 'km-modal')).toHaveLength(1)
      // Terminal state sticks and polling has stopped.
      await vi.advanceTimersByTimeAsync(5000)
      await view.flush()
      expect(accountAttemptCalls).toBe(3)
      view.unmount()
    } finally {
      vi.useRealTimers()
      setRuntimeContext(null)
    }
  })

  test('both row menus offer a Test action that reports its outcome inline', async () => {
    const state = makeState()
    state.providers[0] = makeOauthProvider()
    const pending: Array<{ args: unknown; resolve: (value: RpcResult) => void }> = []
    const harness = makeContext({ ok: true, value: state })
    const originalCall = harness.ctx.connection.rpc.call.bind(harness.ctx.connection.rpc)
    harness.ctx.connection.rpc.call = async (channel, endpoint, payload) => {
      if (endpoint !== 'keysManager/testKey') return originalCall(channel, endpoint, payload)
      return await new Promise<RpcResult>(resolve => { pending.push({ args: (payload as { args: unknown }).args, resolve }) })
    }
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()

    // An account row test sends the pinned row id and reports its latency inline.
    const openMenu = (className: string): void => {
      const row = findByClass(view.nodes, className)[0]!
      const dots = descendants(view.nodes, row).filter(node => node.type === 'button' && node.props?.['aria-haspopup'] === 'menu')
      ;(dots[0]!.props!.onClick as () => void)()
      view.render()
    }
    openMenu('km-account-row')
    const accountTest = descendants(view.nodes, findByClass(view.nodes, 'km-account-row')[0]!)
      .filter(node => node.type === 'button' && node.text.includes('测试连接'))
    expect(accountTest).toHaveLength(1)
    ;(accountTest[0]!.props!.onClick as () => void)()
    await view.flush()
    expect(view.nodes.some(node => node.text === '测试中…')).toBe(true)
    expect(pending[0]!.args).toEqual({ provider: 'zai-coding-cn', keyId: 'k_oauth9' })
    pending[0]!.resolve({ ok: true, value: { ok: true, latencyMs: 812 } })
    await view.flush()
    expect(view.nodes.some(node => node.text === '连接正常 · 812 ms')).toBe(true)

    // A second row can be tested afterwards; a failure renders its message.
    openMenu('km-key-row')
    const keyTest = descendants(view.nodes, findByClass(view.nodes, 'km-key-row')[0]!)
      .filter(node => node.type === 'button' && node.text.includes('测试连接'))
    expect(keyTest).toHaveLength(1)
    ;(keyTest[0]!.props!.onClick as () => void)()
    await view.flush()
    expect(pending[1]!.args).toEqual({ provider: 'zai-coding-cn', keyId: 'k_aaaaaaaa' })
    pending[1]!.resolve({ ok: true, value: { ok: false, latencyMs: 4, error: 'invalid api key' } })
    await view.flush()
    expect(view.nodes.some(node => node.text === '连接失败：invalid api key')).toBe(true)
    view.unmount()
    setRuntimeContext(null)
  })

  test('a row test that never answers leaves its running state at the client deadline', async () => {
    const state = makeState()
    state.providers[0] = makeOauthProvider()
    const harness = makeContext({ ok: true, value: state })
    const originalCall = harness.ctx.connection.rpc.call.bind(harness.ctx.connection.rpc)
    harness.ctx.connection.rpc.call = async (channel, endpoint, payload) => {
      if (endpoint !== 'keysManager/testKey') return originalCall(channel, endpoint, payload)
      // The host never answers: a lost or wedged RPC.
      return await new Promise<RpcResult>(() => {})
    }
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    ;(findByClass(view.nodes, 'km-provider-head')[0]!.props!.onClick as () => void)()
    view.render()

    // Only the test's own deadline is faked; the mount harness awaits real
    // setTimeout(0) ticks, so the fake timers start once rendering is settled.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const row = findByClass(view.nodes, 'km-key-row')[0]!
      const dots = descendants(view.nodes, row).filter(node => node.type === 'button' && node.props?.['aria-haspopup'] === 'menu')
      ;(dots[0]!.props!.onClick as () => void)()
      view.render()
      const testItem = descendants(view.nodes, findByClass(view.nodes, 'km-key-row')[0]!)
        .filter(node => node.type === 'button' && node.text.includes('测试连接'))
      ;(testItem[0]!.props!.onClick as () => void)()
      view.render()
      expect(view.nodes.some(node => node.text === '测试中…')).toBe(true)

      // QC N4: without a client deadline the row stays `running` forever and
      // its Test action is permanently disabled.
      await vi.advanceTimersByTimeAsync(120_000)
      await Promise.resolve()
      await Promise.resolve()
      view.render()
      expect(view.nodes.some(node => node.text === '测试中…')).toBe(false)
      // QC N6: the failure line never renders an empty detail.
      expect(view.nodes.some(node => node.text === '连接失败：测试超时，未收到结果')).toBe(true)

      // PR review SF4: the row deadline releases only the row. The store's
      // serialized mutation queue is released by its own bound, so a lost
      // answer cannot pin every later mutation behind it.
      expect(store.getSnapshot().busy).toBe(null)
      const followUp = store.call('deleteKey', { provider: 'zai-coding-cn', keyId: 'k_aaaaaaaa' })
      await Promise.resolve()
      await Promise.resolve()
      await followUp
      expect(harness.calls.some(entry => entry.endpoint === 'keysManager/deleteKey')).toBe(true)
    } finally {
      vi.useRealTimers()
      view.unmount()
      setRuntimeContext(null)
    }
  })
})


describe('transport account surface', () => {
  const TRANSPORT_KEYS = [
    'transportProviderHint',
    'transportTag',
    'transportSignIn',
    'transportExpires',
    'transportStatusActive',
    'transportStatusExpired',
    'transportStatusNeedsReauth',
    'transportStatusSignedOut',
    'transportRemoveTitle',
    'transportRemoveBody',
  ] as const

  test('the transport copy exists in both dictionaries and mirrors locale/*.json', () => {
    const dicts = expectLocaleParity(TRANSPORT_KEYS)
    expect(dicts.en.transportExpires).toContain('{time}')
    expect(dicts.zh.transportExpires).toContain('{time}')
    expect(dicts.en.transportRemoveTitle).toContain('{name}')
    expect(dicts.zh.transportRemoveTitle).toContain('{name}')
  })

  test('an orphan transport account refreshes its own usage', async () => {
    const quota: QuotaView = { status: 'ok', fetchedAt: Date.now(), windows: [quotaWindow('week', 0.5, 60 * 60 * 1000)] }
    // No provider card for this route: the row renders in the orphan section,
    // starts with no snapshot, and the answer carries one.
    const bare = makeTransportAccount({ id: 'orphan-route', scope: 'llm-omp-transports/orphan-route' })
    const answered = makeState()
    answered.transportAccounts = [{ ...bare, quota }]
    const initial = makeState()
    initial.transportAccounts = [bare]
    const harness = makeContext(endpoint => endpoint === 'keysManager/quotaRefresh'
      ? { ok: true, value: answered }
      : { ok: true, value: initial })
    setRuntimeContext({ ctx: harness.ctx, store: createStore(harness.ctx) })
    const view = mountView(KeysManagerBody)
    await view.flush()

    // The row itself triggers the read, so the numbers can arrive without a remount.
    expect(harness.calls.filter(call => call.endpoint === 'keysManager/quotaRefresh')).toHaveLength(1)
    const inline = findByClass(view.nodes, 'km-quota-inline')
    expect(inline).toHaveLength(1)
    expect(inline[0]!.text).toContain('W 50%')
    view.unmount()
    setRuntimeContext(null)
  })

  test('a transport account row renders its usage line, and a snapshotless row renders none', async () => {
    const quota: QuotaView = {
      status: 'ok',
      fetchedAt: Date.now(),
      windows: [quotaWindow('week', 0.4, 60 * 60 * 1000)],
    }
    const withQuota = makeState()
    withQuota.providers = [...withQuota.providers, makeTransportProvider()]
    withQuota.transportAccounts = [makeTransportAccount({ quota })]
    const harness = makeContext({ ok: true, value: withQuota })
    setRuntimeContext({ ctx: harness.ctx, store: createStore(harness.ctx) })
    const view = mountView(KeysManagerBody)
    await view.flush()
    openProviderCard(view, 'gitlab-duo')
    view.render()
    await view.flush()
    const inline = findByClass(descendants(view.nodes, providerCard(view.nodes, 'gitlab-duo')), 'km-quota-inline')
    expect(inline).toHaveLength(1)
    expect(inline[0]!.text).toContain('W 40%')
    view.unmount()
    setRuntimeContext(null)

    const withoutQuota = makeState()
    withoutQuota.providers = [...withoutQuota.providers, makeTransportProvider()]
    withoutQuota.transportAccounts = [makeTransportAccount()]
    const bare = makeContext({ ok: true, value: withoutQuota })
    setRuntimeContext({ ctx: bare.ctx, store: createStore(bare.ctx) })
    const bareView = mountView(KeysManagerBody)
    await bareView.flush()
    // Expanding the transport card reads usage, but with no snapshot and a
    // pending answer the row must stay free of a quota line.
    const head = findByClass(bareView.nodes, 'km-provider-head')
      .find(node => descendants(bareView.nodes, node).some(inner => inner.text === 'gitlab-duo'))!
    ;(head.props!.onClick as () => void)()
    bareView.render()
    await bareView.flush()
    expect(findByClass(descendants(bareView.nodes, providerCard(bareView.nodes, 'gitlab-duo')), 'km-quota-inline')).toHaveLength(0)
    bareView.unmount()
    setRuntimeContext(null)
  })

  test('a transport route is a provider card with its account inside and no standalone section', async () => {
    const state = makeState()
    state.providers = [...state.providers, makeTransportProvider()]
    state.transportAccounts = [makeTransportAccount()]
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()

    // Grouped with the managed providers, never offered as an addable one.
    const sections = findByClass(view.nodes, 'km-section')
    const sectionTitled = (title: string): FlatNode | undefined => sections
      .find(section => descendants(view.nodes, section).some(node => node.type === 'h2' && node.text === title))
    const managedSection = sectionTitled('已接管')!
    expect(descendants(view.nodes, managedSection).some(node => node.text === 'gitlab-duo')).toBe(true)
    const availableSection = sectionTitled('可添加 Providers')!
    expect(descendants(view.nodes, availableSection).some(node => node.text === 'gitlab-duo')).toBe(false)

    const card = providerCard(view.nodes, 'gitlab-duo')
    expect(card.text).toContain('插件内置')
    expect(card.text).toContain('传输')
    // The head's state word comes from the account, never from the route's
    // profile (which can never load: a transport route mounts no namespace).
    expect(card.text).toContain('正常')
    expect(card.text).not.toContain('未配置')
    expect(card.text).not.toContain('已配置')
    expect(card.text).not.toContain('暂不支持密钥池')
    expect(card.text).not.toContain('未接管')

    // The account row is the card's body, not a section of its own.
    openProviderCard(view, 'gitlab-duo')
    const inside = descendants(view.nodes, providerCard(view.nodes, 'gitlab-duo'))
    expect(inside.some(node => node.text === 'llm-omp-transports/gitlab-duo')).toBe(true)
    expect(inside.some(node => node.text === 'dev@gitlab.example')).toBe(true)
    const rows = findByClass(inside, 'km-transport-row')
    expect(rows).toHaveLength(1)
    // The row sits in the same framed container every other card uses for its
    // rows, and the card takes the adopted tint so it reads as one component.
    const frames = findByClass(inside, 'km-keys')
    expect(frames).toHaveLength(1)
    expect(descendants(inside, frames[0]!).some(node => node.path === rows[0]!.path)).toBe(true)
    expect(findByClass(view.nodes, 'km-provider-managed')).toContain(providerCard(view.nodes, 'gitlab-duo'))
    expect(findByClass(inside, 'km-status')[0]!.text).toBe('正常')
    expect(inside.some(node => node.text.includes('有效期至'))).toBe(true)
    // No adopt / key-pool toolbar survives on a transport card.
    expect(inside.filter(node => node.type === 'button').some(node => node.text.includes('接管 Provider'))).toBe(false)
    expect(inside.some(node => node.text.includes('添加密钥'))).toBe(false)
    expect(view.nodes.some(node => node.text === '传输账户')).toBe(false)
    view.unmount()
    setRuntimeContext(null)
  })

  // I-000238: a failed catalog read used to render the legitimate all-models
  // state with Save enabled, so one save could clear a narrowed selection.
  test('a failed model-catalog read reports the error, offers a retry and keeps Save off', async () => {
    const state = makeState()
    state.providers = [...state.providers, makeTransportProvider()]
    state.transportAccounts = [makeTransportAccount()]
    const harness = makeContext(endpoint => endpoint === 'keysManager/transportModels'
      ? { ok: false, error: { message: 'Cannot read settings: the settings store is unavailable' } }
      : { ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    openProviderCard(view, 'gitlab-duo')

    const panel = (): FlatNode => findByClass(descendants(view.nodes, providerCard(view.nodes, 'gitlab-duo')), 'km-models')[0]!
    const head = descendants(view.nodes, panel()).find(node => node.type === 'button' && String(node.props?.className ?? '').includes('km-models-head'))!
    ;(head.props!.onClick as () => void)()
    await view.flush()

    const inside = (): FlatNode[] => descendants(view.nodes, panel())
    // The error is the whole body: no loading line claims a request that
    // already finished, and no checkbox grid pretends the read succeeded.
    expect(inside().some(node => node.text.includes('Cannot read settings'))).toBe(true)
    expect(inside().some(node => node.text === '正在加载模型…')).toBe(false)
    expect(findByClass(inside(), 'km-models-grid')).toHaveLength(0)
    // A retry control is offered, and Save cannot fire without a view.
    const retry = findByClass(inside(), 'km-models-failure').flatMap(node => descendants(inside(), node))
      .filter(node => node.type === 'button')
    expect(retry.map(node => node.text)).toEqual(['重试'])
    const save = inside().find(node => node.type === 'button' && node.text === '保存')!
    expect(save.props!.disabled).toBe(true)
    // The collapsed head carries no selection summary, so nothing reads as the
    // all-models state the saved profile may not actually be.
    expect(head.text.trim()).toBe('模型')

    // Retry re-reads: the error clears, the body reports the new request, and
    // the second failure lands in the same branch.
    const reads = (): number => harness.calls.filter(call => call.endpoint === 'keysManager/transportModels').length
    const before = reads()
    ;(retry[0]!.props!.onClick as () => void)()
    expect(inside().some(node => node.text === '正在加载模型…')).toBe(true)
    await view.flush()
    expect(reads()).toBe(before + 1)
    expect(inside().some(node => node.text.includes('Cannot read settings'))).toBe(true)
    view.unmount()
    setRuntimeContext(null)
  })

  test('a loaded model picker preselects the saved allow-list', async () => {
    const state = makeState()
    state.providers = [...state.providers, makeTransportProvider()]
    state.transportAccounts = [makeTransportAccount()]
    const harness = makeContext(endpoint => endpoint === 'keysManager/transportModels'
      ? { ok: true, value: { catalog: [{ id: 'model-a', name: 'Model A' }, { id: 'model-b', name: 'Model B' }], models: ['model-b'] } }
      : { ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    openProviderCard(view, 'gitlab-duo')

    const panel = (): FlatNode => findByClass(descendants(view.nodes, providerCard(view.nodes, 'gitlab-duo')), 'km-models')[0]!
    const head = descendants(view.nodes, panel()).find(node => node.type === 'button' && String(node.props?.className ?? '').includes('km-models-head'))!
    ;(head.props!.onClick as () => void)()
    await view.flush()

    const inside = descendants(view.nodes, panel())
    // A narrowed route reads as {n}/{total}, never as all models.
    expect(panel().text).toContain('已选 1/2')
    const boxes = findByClass(inside, 'km-model-option').map(row => descendants(inside, row)
      .find(node => node.type === 'input')!)
    expect(boxes.map(box => box.props!.checked)).toEqual([false, true])
    expect(inside.find(node => node.type === 'button' && node.text === '保存')!.props!.disabled).toBe(false)
    view.unmount()
    setRuntimeContext(null)
  })

  // I-000274: an empty catalog is also the all-models state, so the picker
  // explains it only when the host reports the missing build (I-000275: a
  // stable marker, because the client owns the localized wording).
  test('an empty model catalog explains itself only when the host reports the missing build', async () => {
    const state = makeState()
    state.providers = [...state.providers, makeTransportProvider()]
    state.transportAccounts = [makeTransportAccount()]
    let payload: Record<string, unknown> = { catalog: [], models: [], missingCatalog: true }
    const harness = makeContext(endpoint => endpoint === 'keysManager/transportModels'
      ? { ok: true, value: payload }
      : { ok: true, value: state })

    const openPicker = async (): Promise<{ inside: FlatNode[]; unmount: () => void }> => {
      const store = createStore(harness.ctx)
      setRuntimeContext({ ctx: harness.ctx, store })
      const view = mountView(KeysManagerBody)
      await view.flush()
      openProviderCard(view, 'gitlab-duo')
      const panel = findByClass(descendants(view.nodes, providerCard(view.nodes, 'gitlab-duo')), 'km-models')[0]!
      const head = descendants(view.nodes, panel).find(node => node.type === 'button' && String(node.props?.className ?? '').includes('km-models-head'))!
      ;(head.props!.onClick as () => void)()
      await view.flush()
      return { inside: descendants(view.nodes, panel), unmount: () => view.unmount() }
    }
    const saveButton = (inside: FlatNode[]): FlatNode =>
      inside.find(node => node.type === 'button' && node.text === '保存')!

    const reported = await openPicker()
    expect(reported.inside.some(node => node.text.includes('已安装的传输构建没有为该路由提供模型目录'))).toBe(true)
    // There is no catalog to save against, so Save is off rather than raising
    // the host's un-localized error on click.
    expect(saveButton(reported.inside).props!.disabled).toBe(true)
    reported.unmount()
    setRuntimeContext(null)

    // The same empty catalog without the host's report is the legitimate
    // all-models state: unexplained, but nothing to save either — the host
    // would reject the write with its un-localized "no model list".
    payload = { catalog: [], models: [] }
    const plain = await openPicker()
    expect(plain.inside.some(node => node.text.includes('已安装的传输构建没有为该路由提供模型目录'))).toBe(false)
    expect(saveButton(plain.inside).props!.disabled).toBe(true)
    plain.unmount()
    setRuntimeContext(null)

    // The marker next to real rows never replaces them: the hint is the
    // empty-grid branch's job, and a catalog that exists stays saveable.
    payload = { catalog: [{ id: 'model-a', name: 'Model A' }], models: [], missingCatalog: true }
    const full = await openPicker()
    expect(findByClass(full.inside, 'km-model-option')).toHaveLength(1)
    expect(full.inside.some(node => node.text.includes('已安装的传输构建没有为该路由提供模型目录'))).toBe(false)
    expect(saveButton(full.inside).props!.disabled).toBe(false)
    full.unmount()
    setRuntimeContext(null)
  })

  test('the 已接管 section head counts the cards its search leaves', async () => {
    const state = makeState()
    // Two managed cards, so a query can select one of several.
    state.providers = state.providers.map(provider => provider.provider === 'deepinfra' ? { ...provider, managed: true } : provider)
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()

    const input = findByClass(view.nodes, 'km-search-input')[0]!
    const search = (value: string): void => {
      ;(input.props!.onChange as (event: { target: { value: string } }) => void)({ target: { value } })
      view.render()
    }
    const managedSection = (): FlatNode => findByClass(view.nodes, 'km-section')[0]!
    const headCount = (): string => findByClass(view.nodes, 'km-section-count')[0]!.text
    const tileCount = (): string => descendants(view.nodes, findByClass(view.nodes, 'km-stat').find(node => node.text.includes('已接管'))!)
      .find(node => node.type === 'strong')!.text

    search('zai')
    expect(findByClass(descendants(view.nodes, managedSection()), 'km-provider')).toHaveLength(1)
    expect(headCount()).toBe('1')
    // The tile keeps the global total while the section shows what it renders.
    expect(tileCount()).toBe('2')

    search('nothing-matches-this')
    expect(findByClass(view.nodes, 'km-provider')).toHaveLength(0)
    expect(headCount()).toBe('0')
    expect(view.nodes.some(node => node.text === '换个关键词试试。')).toBe(true)
    expect(view.nodes.some(node => node.text === '还没有接管的 Provider。从下方选择一个开始。')).toBe(false)
    view.unmount()
    setRuntimeContext(null)
  })

  test('a snapshot without transport accounts renders no transport section', async () => {
    // Additive host field: an older host build keeps rendering exactly as before.
    const harness = makeContext()
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    expect(findByClass(view.nodes, 'km-transport-row')).toHaveLength(0)
    expect(view.nodes.some(node => node.text === '传输账户')).toBe(false)
    view.unmount()
    setRuntimeContext(null)
  })

  test('a transport card with no account row shows the in-card hint instead', async () => {
    const state = makeState()
    state.providers = [...state.providers, makeTransportProvider()]
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    openProviderCard(view, 'gitlab-duo')
    const inside = descendants(view.nodes, providerCard(view.nodes, 'gitlab-duo'))
    expect(inside.some(node => node.text === '该路由由传输插件提供，凭证就在本卡片中管理。')).toBe(true)
    expect(findByClass(inside, 'km-transport-row')).toHaveLength(0)
    // Signed out, not "not configured": a transport route mounts no profile.
    const card = providerCard(view.nodes, 'gitlab-duo')
    expect(card.text).toContain('未登录')
    expect(card.text).not.toContain('未配置')
    view.unmount()
    setRuntimeContext(null)
  })

  test('a transport account whose route has no provider card still renders its row', async () => {
    // The grant is host state of its own: a snapshot that omits the route from
    // the provider list must not hide the only control that can remove it.
    const state = makeState()
    state.providers = []
    state.transportAccounts = [makeTransportAccount()]
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    const rows = findByClass(view.nodes, 'km-transport-row')
    expect(rows).toHaveLength(1)
    expect(descendants(view.nodes, rows[0]!).some(node => node.text === 'llm-omp-transports/gitlab-duo')).toBe(true)
    expect(view.nodes.some(node => node.text === '传输账户')).toBe(false)

    // The row is part of the section it renders in: it counts in the head and
    // keeps the placeholder away.
    const managedSection = findByClass(view.nodes, 'km-section')[0]!
    expect(descendants(view.nodes, managedSection).some(node => node.text === '已接管')).toBe(true)
    expect(findByClass(view.nodes, 'km-section-count')[0]!.text).toBe('1')
    expect(view.nodes.some(node => node.text === '还没有接管的 Provider。从下方选择一个开始。')).toBe(false)

    // One rule for both numbers: with no provider card at all, the tile and the
    // section head agree on the row, and the summary does not claim emptiness.
    const managedStat = findByClass(view.nodes, 'km-stat').find(node => node.text.includes('已接管'))!
    expect(descendants(view.nodes, managedStat).find(node => node.type === 'strong')!.text).toBe('1')
    const summary = mountView(KeysManagerCard, { view: 'summary' })
    await summary.flush()
    expect(summary.nodes.some(node => node.text.includes('尚未接管任何 Provider'))).toBe(false)
    summary.unmount()

    // The same search that filters provider cards filters the row.
    const input = findByClass(view.nodes, 'km-search-input')[0]!
    ;(input.props!.onChange as (event: { target: { value: string } }) => void)({ target: { value: 'nope' } })
    view.render()
    expect(findByClass(view.nodes, 'km-transport-row')).toHaveLength(0)
    ;(input.props!.onChange as (event: { target: { value: string } }) => void)({ target: { value: 'llm-omp-transports' } })
    view.render()
    expect(findByClass(view.nodes, 'km-transport-row')).toHaveLength(1)
    view.unmount()
    setRuntimeContext(null)
  })

  test('a transport-only snapshot counts its card in the 已接管 summary', async () => {
    const state = makeState()
    state.providers = [makeTransportProvider()]
    // The published host field stays managed-only; the client derives the
    // number from the list the 已接管 surface renders.
    state.managedCount = 0
    state.transportAccounts = [makeTransportAccount()]
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    const managedStat = findByClass(view.nodes, 'km-stat').find(node => node.text.includes('已接管'))!
    expect(descendants(view.nodes, managedStat).find(node => node.type === 'strong')!.text).toBe('1')
    expect(findByClass(view.nodes, 'km-section-count')[0]!.text).toBe('1')

    // The collapsed summary card reads the same number, so a transport-only
    // install never claims it manages nothing.
    const summary = mountView(KeysManagerCard, { view: 'summary' })
    await summary.flush()
    expect(summary.nodes.some(node => node.text === '已接管 1 个 Provider，共 1 个密钥 · 单会话固定 + Round Robin')).toBe(true)
    expect(summary.nodes.some(node => node.text.includes('尚未接管任何 Provider'))).toBe(false)
    summary.unmount()
    view.unmount()
    setRuntimeContext(null)
  })

  test('a signed-out transport route starts its own sign-in flow through the shared dialog', async () => {
    const state = makeState()
    state.providers = [...state.providers, makeTransportProvider()]
    state.transportAccounts = [makeTransportAccount({
      status: 'signed-out',
      active: false,
      email: undefined,
      accountId: undefined,
      expiresAt: undefined,
    })]
    let loginPayload: unknown
    const harness = makeContext()
    harness.ctx.connection.rpc.call = async (_channel, endpoint, payload) => {
      if (endpoint === 'keysManager/getState') return { ok: true, value: state }
      if (endpoint === 'keysManager/beginTransportLogin') {
        loginPayload = payload
        return { ok: true, value: makeTransportAttemptView() }
      }
      if (endpoint === 'keysManager/accountAttempt') return { ok: true, value: makeTransportAttemptView() }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    openProviderCard(view, 'gitlab-duo')

    const row = findByClass(view.nodes, 'km-transport-row')[0]!
    const inside = descendants(view.nodes, row)
    expect(inside.some(node => node.text === '未登录')).toBe(true)
    // A signed-out row has no expiry to show: neither a dated cell nor the
    // "never used" copy, but the cell stays in the grid so the actions line up
    // with dated rows.
    expect(inside.some(node => node.text.includes('有效期至') || node.text.includes('从未使用'))).toBe(false)
    const expiryCell = findByClass(inside, 'km-key-last')
    expect(expiryCell).toHaveLength(1)
    expect(expiryCell[0]!.props?.['aria-hidden']).toBe(true)
    const signIn = descendants(view.nodes, row).filter(node => node.type === 'button' && node.text.includes('登录'))
    expect(signIn).toHaveLength(1)
    // No "Set active": the stored grant already is the route's live credential,
    // so an activation control would be a no-effect button.
    expect(descendants(view.nodes, row).filter(node => node.text === '设为当前')).toHaveLength(0)
    ;(signIn[0]!.props!.onClick as () => void)()
    await view.flush()

    // The route is the only argument; the flow key is the host's business.
    expect(loginPayload).toEqual({ args: { provider: 'gitlab-duo' } })
    // The pi-ai dialog is reused: it polls the same attempt record.
    expect(view.nodes.some(node => node.text === '等待授权…')).toBe(true)
    view.unmount()
    setRuntimeContext(null)
  })

  test('a parked transport paste prompt renders masked with the reveal toggle', async () => {
    const state = makeState()
    state.providers = [...state.providers, makeTransportProvider()]
    state.transportAccounts = [makeTransportAccount({
      status: 'signed-out',
      active: false,
      email: undefined,
      accountId: undefined,
      expiresAt: undefined,
    })]
    // The transports package asks for its callback as `manual-code`, so the
    // shared dialog masks the pasted URL/code exactly like the Z.AI step.
    const attempt: AccountAttemptView = {
      ...makeTransportAttemptView(),
      status: 'prompt',
      prompt: { kind: 'manual-code', message: 'Paste the whole address (or just the code) here.' },
    }
    const harness = makeContext()
    harness.ctx.connection.rpc.call = async (_channel, endpoint) => {
      if (endpoint === 'keysManager/getState') return { ok: true, value: state }
      if (endpoint === 'keysManager/beginTransportLogin') return { ok: true, value: attempt }
      if (endpoint === 'keysManager/accountAttempt') return { ok: true, value: attempt }
      return { ok: false, error: { message: `unexpected ${endpoint}` } }
    }
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    openProviderCard(view, 'gitlab-duo')

    const row = findByClass(view.nodes, 'km-transport-row')[0]!
    const signIn = descendants(view.nodes, row).filter(node => node.type === 'button' && node.text.includes('登录'))
    expect(signIn).toHaveLength(1)
    ;(signIn[0]!.props!.onClick as () => void)()
    await view.flush()
    // The dialog's first attempt read resolves after that flush drained.
    await view.flush()

    const form = findByClass(view.nodes, 'km-login-prompt')[0]
    expect(form, 'the transport paste prompt is parked in the shared dialog').toBeDefined()
    const field = descendants(view.nodes, form!).find(node => node.type === 'input' && node.props?.type !== 'checkbox')!
    expect(field.props).toMatchObject({ type: 'password', autoComplete: 'new-password' })
    expect(descendants(view.nodes, form!).some(node => node.type === 'input' && node.props?.type === 'checkbox')).toBe(true)
    view.unmount()
    setRuntimeContext(null)
  })

  test('removing a transport account confirms, then deletes only that route', async () => {
    const state = makeState()
    state.providers = [...state.providers, makeTransportProvider()]
    state.transportAccounts = [makeTransportAccount()]
    const harness = makeContext({ ok: true, value: state })
    let removed: unknown
    harness.ctx.connection.rpc.call = async (_channel, endpoint, payload) => {
      if (endpoint === 'keysManager/removeTransportAccount') {
        removed = payload
        const next = makeState()
        next.providers = [...next.providers, makeTransportProvider()]
        next.transportAccounts = []
        return { ok: true, value: next }
      }
      return { ok: true, value: state }
    }
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    openProviderCard(view, 'gitlab-duo')

    const row = findByClass(view.nodes, 'km-transport-row')[0]!
    const del = descendants(view.nodes, row).filter(node => node.type === 'button' && node.text === '删除')
    expect(del).toHaveLength(1)
    ;(del[0]!.props!.onClick as () => void)()
    view.render()
    const copy = findByClass(view.nodes, 'km-modal-copy')[0]
    expect(copy).toBeDefined()
    expect(copy!.text).toContain('路由自身不会重建它')

    const confirm = findButtons(view.nodes, '确认删除')[0]
    expect(confirm).toBeDefined()
    ;(confirm!.props!.onClick as () => void)()
    await view.flush()
    expect(removed).toEqual({ args: { provider: 'gitlab-duo' } })
    // The refreshed state no longer carries the row.
    expect(findByClass(view.nodes, 'km-transport-row')).toHaveLength(0)
    view.unmount()
    setRuntimeContext(null)
  })
})

describe('provider quick filter', () => {
  type View = ReturnType<typeof mountView>

  /** One row per origin, the host-refused OAuth row, and one unmanaged row. */
  function filterState(): StateView {
    const state = makeState()
    const base = state.providers[0]!
    const row = (provider: string, origin: ProviderView['origin'], oauth: boolean, managed: boolean, accountSupported?: boolean): ProviderView => ({
      ...base,
      provider,
      displayName: provider,
      origin,
      managed,
      nativeAuth: { env: [], oauth },
      ...(accountSupported === undefined ? {} : { accountSupported }),
    })
    state.providers = [
      row('builtin-route', 'dsh', false, true),
      row('plugin-route', 'plugin', true, false, true),
      // A catalog-flagged route the host refuses: not OAuth-capable.
      row('blocked-route', 'plugin', true, true, false),
      row('custom-route', 'custom', false, true),
    ]
    // `#34`: a transport route is a provider card of its own. The card and the
    // orphan account are different routes, so the section renders both.
    state.providers.push({ ...makeTransportProvider(), provider: 'ghost-card', displayName: 'ghost-card' })
    state.transportAccounts = [makeTransportAccount()]
    return state
  }

  function chipNode(view: View, value: string) {
    const node = findByClass(view.nodes, `km-chip-${value}`)[0]
    expect(node, `chip ${value}`).toBeDefined()
    return node!
  }

  function chipCount(view: View, value: string): number {
    const count = findByClass(descendants(view.nodes, chipNode(view, value)), 'km-chip-count')[0]
    expect(count, `count of chip ${value}`).toBeDefined()
    return Number(count!.text)
  }

  function selectChip(view: View, value: string): void {
    ;(chipNode(view, value).props!.onClick as () => void)()
    view.render()
  }

  function providerNames(view: View): string[] {
    return findByClass(view.nodes, 'km-provider').map(card =>
      String(findByClass(descendants(view.nodes, card), 'km-provider-name')[0]?.text ?? ''),
    )
  }

  function sectionTitles(view: View): string[] {
    return findByClass(view.nodes, 'km-section-title').map(node => node.text)
  }

  function section(view: View, title: string) {
    const head = findByClass(view.nodes, 'km-section-title').find(node => node.text === title)
    expect(head, `section ${title}`).toBeDefined()
    const owner = findByClass(view.nodes, 'km-section').find(candidate =>
      descendants(view.nodes, candidate).some(node => node.path === head!.path),
    )
    expect(owner, `owner of ${title}`).toBeDefined()
    return owner!
  }

  function typeQuery(view: View, value: string): void {
    const input = findByClass(view.nodes, 'km-search-input')[0]
    expect(input).toBeDefined()
    ;(input!.props!.onChange as (event: unknown) => void)({ target: { value } })
    view.render()
  }

  async function mountFiltered(): Promise<{ view: View; state: StateView }> {
    const state = filterState()
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    return { view, state }
  }

  test('the chip copy exists in both dictionaries and mirrors locale/*.json', () => {
    expectLocaleParity(['filterAll', 'filterBuiltin', 'filterPlugin', 'filterOauth', 'filterTransport'])
  })

  test('the filtered-empty copy exists in both dictionaries and mirrors locale/*.json', () => {
    expectLocaleParity(['managedFilteredEmpty'])
  })

  test('the chip group label exists in both dictionaries and mirrors locale/*.json', () => {
    expectLocaleParity(['filterGroup'])
  })

  test('no filter selected keeps the whole list and shows one chip per predicate', async () => {
    const { view, state } = await mountFiltered()
    try {
      // The chip set and its order are a product decision, so the row renders
      // exactly one chip per predicate in the fixed order origin → capability
      // → surface.
      expect(findByClass(view.nodes, 'km-chip-label').map(node => node.text))
        .toEqual(['全部', '内置', '插件', '支持 OAuth', '传输'])
      expect(chipNode(view, 'all').props?.['aria-pressed']).toBe(true)

      expect(providerNames(view).sort()).toEqual(state.providers.map(provider => provider.provider).sort())
      // The transport card is a card; the account with no card is a row in the
      // same 已接管 section, and there is no separate transport section.
      expect(findByClass(view.nodes, 'km-transport-row')).toHaveLength(state.transportAccounts!.length)
      expect(sectionTitles(view)).toEqual(['已接管', '可添加 Providers'])
      expect(descendants(view.nodes, section(view, '已接管')).some(node => node.text === 'ghost-card')).toBe(true)

      // Every count is derived from the snapshot through its own predicate —
      // never a literal, never a sum of the other chips.
      const all = chipCount(view, 'all')
      const builtin = chipCount(view, 'builtin')
      const plugin = chipCount(view, 'plugin')
      const oauth = chipCount(view, 'oauth')
      expect(all).toBe(state.providers.length + state.transportAccounts!.length)
      expect(builtin).toBe(state.providers.filter(provider => provider.transport !== true && originOf(provider) === 'dsh').length)
      expect(plugin).toBe(state.providers.filter(provider => provider.transport !== true && originOf(provider) === 'plugin').length)
      expect(oauth).toBe(state.providers.filter(provider => provider.transport !== true && oauthCapable(provider)).length)
      expect(chipCount(view, 'transport'))
        .toBe(state.providers.filter(provider => provider.transport === true).length + state.transportAccounts!.length)
      // Overlapping predicates, not a partition: with a custom-origin route in
      // the snapshot the origin chips are a strict subset of All.
      expect(builtin + plugin).toBeLessThan(all)
      expect(oauth).toBeLessThanOrEqual(all)
      // And `oauthCapable()` is stricter than the catalog flag alone.
      expect(state.providers.filter(provider => provider.nativeAuth?.oauth === true).length).toBeGreaterThan(oauth)
      expect(oauth).toBeGreaterThan(0)
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('Plugin narrows to plugin-origin rows and leaves the transport surface out', async () => {
    const { view, state } = await mountFiltered()
    try {
      selectChip(view, 'plugin')
      // A transport route reports the plugin origin but is its own surface, so
      // the chip leaves it to the Transport chip.
      expect(providerNames(view).sort())
        .toEqual(state.providers
          .filter(provider => provider.transport !== true && originOf(provider) === 'plugin')
          .map(provider => provider.provider)
          .sort())
      expect(chipNode(view, 'plugin').props?.['aria-pressed']).toBe(true)
      expect(chipNode(view, 'all').props?.['aria-pressed']).toBe(false)
      // Neither the transport card nor an orphan row belongs to this chip.
      expect(findByClass(view.nodes, 'km-transport-row')).toHaveLength(0)
      expect(providerNames(view)).not.toContain('ghost-card')
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('OAuth-capable narrows to the rows that can start a sign-in now', async () => {
    const { view, state } = await mountFiltered()
    try {
      selectChip(view, 'oauth')
      expect(providerNames(view).sort())
        .toEqual(state.providers.filter(oauthCapable).map(provider => provider.provider).sort())
      expect(findByClass(view.nodes, 'km-transport-row')).toHaveLength(0)
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('Transport selects the transport cards and the orphan rows, and says so when it has none', async () => {
    const { view, state } = await mountFiltered()
    try {
      selectChip(view, 'transport')
      // Only the routes served by a transport plugin, plus the accounts no card
      // owns: `#34` made a transport route a card, so the chip has real rows.
      expect(providerNames(view)).toEqual(['ghost-card'])
      expect(findByClass(view.nodes, 'km-transport-row')).toHaveLength(state.transportAccounts!.length)
      expect(chipNode(view, 'transport').props?.['aria-pressed']).toBe(true)
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }

    // The same chip with nothing transport-shaped: the section keeps its head
    // and says there are no transport accounts, rather than reusing the
    // search-empty sentence for a search that never ran.
    const emptyState = filterState()
    emptyState.providers = emptyState.providers.filter(provider => provider.transport !== true)
    emptyState.transportAccounts = []
    const harness = makeContext({ ok: true, value: emptyState })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const emptyView = mountView(KeysManagerBody)
    await emptyView.flush()
    try {
      selectChip(emptyView, 'transport')
      const head = section(emptyView, '已接管')
      expect(findByClass(descendants(emptyView.nodes, head), 'km-section-count')[0]?.text).toBe('0')
      expect(findByClass(descendants(emptyView.nodes, head), 'km-empty')[0]?.text).toBe('还没有传输账户。')
    } finally {
      emptyView.unmount()
      setRuntimeContext(null)
    }
  })

  test('a transport account whose route id collides with a plain provider still renders', async () => {
    // The orphan test is "no TRANSPORT card owns me". A route id that happens to
    // equal an ordinary provider's id owns nothing, so hiding the row would
    // drop the only sign-in/remove control for that grant — the standalone
    // section the transport cards replaced used to render it unconditionally.
    const state = filterState()
    state.providers = state.providers.filter(provider => provider.transport !== true)
    state.providers.push({ ...makeTransportProvider(), transport: undefined, provider: 'gitlab-duo', displayName: 'GitLab Duo pool' })
    state.transportAccounts = [makeTransportAccount()]
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    try {
      const rows = findByClass(view.nodes, 'km-transport-row')
      expect(rows).toHaveLength(1)
      expect(descendants(view.nodes, rows[0]!).some(node => node.text === 'llm-omp-transports/gitlab-duo')).toBe(true)
      // The colliding card must not receive another surface's account.
      const poolCard = findByClass(view.nodes, 'km-provider').find(card =>
        descendants(view.nodes, card).some(node => node.text === 'GitLab Duo pool'),
      )!
      expect(descendants(view.nodes, poolCard).some(node => node.path.includes('km-transport'))).toBe(false)
      // The chip gate keeps it: an orphan is a transport account with no card,
      // so All and Transport show it and every other chip hides it.
      for (const chip of ['builtin', 'plugin', 'oauth']) {
        selectChip(view, chip)
        expect(findByClass(view.nodes, 'km-transport-row')).toHaveLength(0)
      }
      selectChip(view, 'transport')
      expect(findByClass(view.nodes, 'km-transport-row')).toHaveLength(1)
      selectChip(view, 'all')
      expect(findByClass(view.nodes, 'km-transport-row')).toHaveLength(1)
      // Counted exactly once: the card that collides with the route id owns no
      // account, so the row contributes the single orphan entry.
      const expected = state.providers.filter(provider => provider.managed || provider.transport === true).length + 1
      expect(findByClass(view.nodes, 'km-stat')[0]?.text).toBe(`${expected}已接管`)
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('the filter composes with the text search and clearing restores the list', async () => {
    const { view, state } = await mountFiltered()
    try {
      selectChip(view, 'plugin')
      typeQuery(view, 'builtin')
      expect(providerNames(view)).toEqual([])

      typeQuery(view, 'plugin')
      expect(providerNames(view)).toEqual(['plugin-route'])

      // Counts follow the same query-narrowed population the section heads
      // render: a no-match query cannot leave a chip advertising hidden rows.
      typeQuery(view, 'no-such-provider')
      expect(providerNames(view)).toEqual([])
      expect(chipCount(view, 'plugin')).toBe(0)
      // The orphan row is a searchable entry too now, so a no-match query
      // leaves no chip advertising it.
      expect(chipCount(view, 'all')).toBe(0)
      expect(chipCount(view, 'transport')).toBe(0)

      typeQuery(view, '')
      selectChip(view, 'all')
      expect(providerNames(view).sort()).toEqual(state.providers.map(provider => provider.provider).sort())
      expect(findByClass(view.nodes, 'km-transport-row')).toHaveLength(state.transportAccounts!.length)
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('the chip row is an announced, labelled group', async () => {
    const { view } = await mountFiltered()
    try {
      const row = findByClass(view.nodes, 'km-filters')[0]
      expect(row).toBeDefined()
      expect(row!.props?.role).toBe('group')
      expect(row!.props?.['aria-label']).toBe('筛选')
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('the builtin and oauth chips exclude transport rows and honour the origin fallback', async () => {
    // Rows that WOULD pass the looser predicates: a transport route reporting
    // the dsh origin (and OAuth-capable), and two legacy rows with no `origin`
    // whose tag falls back to `extra`.
    const state = filterState()
    state.providers.push(
      { ...makeTransportProvider(), provider: 'transport-dsh', displayName: 'transport-dsh', origin: 'dsh' },
      {
        ...makeTransportProvider(),
        provider: 'transport-oauth',
        displayName: 'transport-oauth',
        origin: 'dsh',
        nativeAuth: { env: [], oauth: true },
        accountSupported: true,
      },
      { ...state.providers[0]!, provider: 'legacy-plugin', displayName: 'legacy-plugin', origin: undefined, extra: true },
      { ...state.providers[0]!, provider: 'legacy-dsh', displayName: 'legacy-dsh', origin: undefined, extra: false },
    )
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    try {
      selectChip(view, 'builtin')
      expect(providerNames(view)).toContain('legacy-dsh')
      expect(providerNames(view)).not.toContain('legacy-plugin')
      expect(providerNames(view)).not.toContain('transport-dsh')
      selectChip(view, 'plugin')
      expect(providerNames(view)).toContain('legacy-plugin')
      expect(providerNames(view)).not.toContain('legacy-dsh')
      selectChip(view, 'oauth')
      expect(providerNames(view)).not.toContain('transport-oauth')
      selectChip(view, 'transport')
      expect(providerNames(view)).toEqual(expect.arrayContaining(['transport-dsh', 'transport-oauth']))
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('Built-in narrows to the dsh-origin rows', async () => {
    const { view, state } = await mountFiltered()
    try {
      selectChip(view, 'builtin')
      expect(providerNames(view).sort()).toEqual(
        state.providers.filter(provider => originOf(provider) === 'dsh').map(provider => provider.provider).sort(),
      )
      expect(findByClass(view.nodes, 'km-transport-row')).toHaveLength(0)
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('a custom-origin row stays reachable through All and the text search', async () => {
    const { view, state } = await mountFiltered()
    try {
      const custom = state.providers
        .filter(provider => originOf(provider) === 'custom')
        .map(provider => provider.provider)
      expect(custom.length).toBeGreaterThan(0)
      // No chip covers custom-origin rows (a Custom chip is deferred), so
      // every chip hides them...
      for (const chip of ['builtin', 'plugin', 'oauth', 'transport']) {
        selectChip(view, chip)
        for (const name of custom) expect(providerNames(view)).not.toContain(name)
      }
      // ...but All composed with the text search still reaches them.
      selectChip(view, 'all')
      typeQuery(view, 'custom')
      expect(providerNames(view).sort()).toEqual(custom.sort())
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('an emptied managed list says the chip hides the rows, not that none exist', async () => {
    const { view } = await mountFiltered()
    try {
      // The fixture has managed rows, none of them OAuth-capable.
      selectChip(view, 'oauth')
      const managedSection = section(view, '已接管')
      expect(findByClass(descendants(view.nodes, managedSection), 'km-provider')).toHaveLength(0)
      const empty = findByClass(descendants(view.nodes, managedSection), 'km-empty')[0]
      expect(empty?.text).toBe('当前筛选下没有已接管的 Provider。')
      // The unfiltered managed population is not empty, so this copy would lie.
      expect(empty?.text).not.toBe('还没有接管的 Provider。从下方选择一个开始。')
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('the filter is view state only: remounting starts on All', async () => {
    const first = await mountFiltered()
    try {
      selectChip(first.view, 'transport')
      expect(chipNode(first.view, 'transport').props?.['aria-pressed']).toBe(true)
    } finally {
      first.view.unmount()
      setRuntimeContext(null)
    }
    const second = await mountFiltered()
    try {
      expect(chipNode(second.view, 'all').props?.['aria-pressed']).toBe(true)
      expect(providerNames(second.view).sort())
        .toEqual(second.state.providers.map(provider => provider.provider).sort())
    } finally {
      second.view.unmount()
      setRuntimeContext(null)
    }
  })

  test('a query that empties the managed list says so under All too', async () => {
    const { view, state } = await mountFiltered()
    try {
      // All is the default chip, so this is the untinted page plus a search.
      expect(state.providers.some(provider => provider.managed)).toBe(true)
      typeQuery(view, 'no-such-provider')
      const managedSection = section(view, '已接管')
      expect(findByClass(descendants(view.nodes, managedSection), 'km-provider')).toHaveLength(0)
      const empty = findByClass(descendants(view.nodes, managedSection), 'km-empty')[0]
      // The query hides the rows; "nothing is managed" would be false.
      expect(empty?.text).toBe('换个关键词试试。')
      expect(empty?.text).not.toBe('还没有接管的 Provider。从下方选择一个开始。')
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('a query hiding a chip-matching row takes the query copy, not the chip copy', async () => {
    const { view } = await mountFiltered()
    try {
      selectChip(view, 'plugin')
      // `blocked-route` matches this chip but not the query, so the chip is not
      // what empties the list.
      typeQuery(view, 'no-such-provider')
      const managedSection = section(view, '已接管')
      expect(findByClass(descendants(view.nodes, managedSection), 'km-provider')).toHaveLength(0)
      const empty = findByClass(descendants(view.nodes, managedSection), 'km-empty')[0]
      expect(empty?.text).toBe('换个关键词试试。')
      expect(empty?.text).not.toBe('当前筛选下没有已接管的 Provider。')
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })
})

// I-000120 / D8 / compass `## Acceptance Criteria`: a request served without an
// attributed account shows as a per-provider chip on the provider row, absent
// at zero, with the fixed explanation as both `title` and `aria-label` (a
// `title` alone is invisible to keyboard and screen-reader users).

describe('unattributed request chip', () => {
  // The dictionary is the one source of this copy; the case below asserts the
  // row renders it, so a wording change cannot leave a stale literal behind.
  const hint = '该路由在归属读取尚未落地（或已失败）期间应答的流尝试数；失败转移重试会各计一次，故单个请求可能被计多次。读取完成归属后清零。'

  test('the chip copy exists in both dictionaries and mirrors locale/*.json', () => {
    expectLocaleParity(['unattributed', 'unattributedHint'])
  })

  test('the provider row shows the count only above zero, with the hint as title and the count in its name', async () => {
    const state = makeState()
    state.providers[0]!.unattributedRequests = 3
    const harness = makeContext({ ok: true, value: state })
    const store = createStore(harness.ctx)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    try {
      // One chip, on the only row whose count is above zero.
      const chips = findByClass(view.nodes, 'km-unattributed')
      expect(chips).toHaveLength(state.providers.filter(provider => (provider.unattributedRequests ?? 0) > 0).length)
      const chip = chips[0]!
      expect(chip.text).toBe('3 无归属')
      expect(chip.props?.title).toBe(hint)
      // The visible label is the accessible name, so the count survives it;
      // an `aria-label` carrying only the hint would replace the number.
      expect(chip.props?.['aria-label']).toBeUndefined()

      // A row that carries no count renders exactly as before.
      const zeroRow = findByClass(view.nodes, 'km-provider').find(card =>
        descendants(view.nodes, card).some(node => node.text === 'DeepInfra'),
      )!
      expect(findByClass(descendants(view.nodes, zeroRow), 'km-unattributed')).toHaveLength(0)
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })
})

/**
 * Plan usage on a provider card (issue #22, T1). Usage renders as one muted
 * line under each key row; every rendering here uses a snapshot the host
 * already projected: `getState` never probes, and the card only asks for a
 * refresh when a row is missing or past its TTL.
 */
function quotaWindow(id: QuotaWindowId, usedFraction: number, hoursToReset: number): QuotaWindowView {
  return { id, usedFraction, resetsAt: Date.now() + hoursToReset * 3_600_000 }
}

function quotaState(keyQuota: QuotaView | undefined, patchKey?: (key: KeyView) => void, provider = 0): StateView {
  const state = makeState()
  const row = state.providers[provider]!.keys[0]!
  row.quota = keyQuota
  patchKey?.(row)
  return state
}

/** Every node the quota surface owns; a route with nothing to report has none. */
function quotaNodes(nodes: FlatNode[]): FlatNode[] {
  return hostNodes(nodes).filter(node => String((node.props?.className as string | undefined) ?? '').includes('km-quota'))
}

describe('quota surface', () => {
  beforeAll(() => {
    ;(globalThis as unknown as { document?: unknown }).document = {
      getElementById: () => null,
      createElement: () => ({ remove() {} }),
      addEventListener: () => {},
      removeEventListener: () => {},
      activeElement: null,
      body: {},
      head: { appendChild: () => {} },
    }
    ;(globalThis as unknown as { HTMLElement?: unknown }).HTMLElement = class FakeHTMLElement {}
  })

  async function mountExpanded(
    state: StateView,
    answer?: RpcAnswer,
    decorate?: (harness: Harness) => void,
    storeOptions: { quotaWaitMs?: number } = {},
  ): Promise<{ view: ReturnType<typeof mountView>; harness: Harness; store: ReturnType<typeof createStore> }> {
    const harness = makeContext(answer ?? { ok: true, value: state })
    decorate?.(harness)
    const store = createStore(harness.ctx, storeOptions)
    setRuntimeContext({ ctx: harness.ctx, store })
    const view = mountView(KeysManagerBody)
    await view.flush()
    const head = findByClass(view.nodes, 'km-provider-head')[0]!
    ;(head.props!.onClick as () => void)()
    view.render()
    await view.flush()
    return { view, harness, store }
  }

  function quotaRefreshes(harness: Harness): number {
    return harness.calls.filter(call => call.endpoint === 'keysManager/quotaRefresh').length
  }

  test('no standalone block renders and an ok row carries one inline line plus the pill', async () => {
    const quota: QuotaView = {
      status: 'ok',
      fetchedAt: Date.now(),
      windows: [quotaWindow('session', 0.32, 2), quotaWindow('week', 0.92, 50), quotaWindow('month', 0.99, 480)],
    }
    const { view } = await mountExpanded(quotaState(quota))
    try {
      // The provider-level block is gone, not hidden (D1).
      expect(findByClass(view.nodes, 'km-quota-strip')).toHaveLength(0)
      expect(findByClass(view.nodes, 'km-quota-list')).toHaveLength(0)
      // One muted line on the row: every window that exists, then the reset
      // countdown of the tightest one.
      const lines = findByClass(view.nodes, 'km-quota-inline')
      expect(lines).toHaveLength(1)
      expect(lines[0]!.text).toBe('M 99% · W 92% · 5h 32% · 20 天')
      // The compact pill carries the tightest window only, in one element:
      // the monthly window outranks week and session here.
      const compact = findByClass(view.nodes, 'km-quota-compact')
      expect(compact).toHaveLength(1)
      expect(compact[0]!.text).toBe('M 99%')
      expect(compact[0]!.props!.className).toContain('km-quota-warn')
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('an OAuth account row carries the same inline line', async () => {
    const quota: QuotaView = {
      status: 'ok',
      fetchedAt: Date.now(),
      // 50 h is deliberately off a whole-day boundary: the countdown rounds a
      // partial day up, so an exact multiple could read one day short when the
      // fixture and the render sample the clock a millisecond apart.
      windows: [quotaWindow('week', 0.61, 50)],
    }
    const { view } = await mountExpanded(quotaState(quota, key => {
      key.kind = 'oauth'
      key.oauth = { provider: 'zai-coding-cn', accountId: 'acc_1', expiresAt: Date.now() + 3_600_000 }
    }))
    try {
      const row = findByClass(view.nodes, 'km-account-row')[0]!
      const line = findByClass(descendants(view.nodes, row), 'km-quota-inline')
      expect(line).toHaveLength(1)
      expect(line[0]!.text).toBe('W 61% · 3 天')
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('a window whose reset time passed renders a reset marker, not a zero countdown', async () => {
    // A window can outlive its reset time until the next TTL read lands, so the
    // line says why the numbers look old instead of printing "0 秒".
    const quota: QuotaView = {
      status: 'ok',
      fetchedAt: Date.now(),
      windows: [quotaWindow('week', 0.92, -2)],
    }
    const { view } = await mountExpanded(quotaState(quota))
    try {
      const line = findByClass(view.nodes, 'km-quota-inline')[0]!
      expect(line.text).toBe('W 92% · 已到重置时间')
      expect(line.text).not.toContain('0 秒')
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('a stale snapshot keeps the numbers and appends the muted marker', async () => {
    const quota: QuotaView = {
      status: 'ok',
      fetchedAt: Date.now() - 60_000,
      stale: true,
      windows: [quotaWindow('week', 0.4, 30)],
    }
    const { view } = await mountExpanded(quotaState(quota))
    try {
      const line = findByClass(view.nodes, 'km-quota-inline')[0]!
      expect(line.text).toBe('W 40% · 2 天 · 数据较旧')
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('a probe-reported absent and an error snapshot render no quota surface at all', async () => {
    for (const status of ['absent', 'error'] as const) {
      // The absent fixture carries a probe that ran and reported nothing: that
      // read reached the vendor, so it stays silent (issue #62).
      const quota: QuotaView = {
        status,
        fetchedAt: Date.now(),
        windows: [],
        ...(status === 'absent' ? { absentCause: 'reported-nothing' as const } : {}),
      }
      const { view } = await mountExpanded(quotaState(quota))
      try {
        // No line, no placeholder, no pill: the card looks as it did before
        // the feature (D2). The key row itself still renders.
        expect(quotaNodes(view.nodes)).toHaveLength(0)
        expect(findByClass(view.nodes, 'km-key-row')).toHaveLength(1)
      } finally {
        view.unmount()
        setRuntimeContext(null)
      }
    }
  })

  test('a route with no probe explains itself instead of reading as a failure', async () => {
    const quota: QuotaView = { status: 'absent', fetchedAt: Date.now(), windows: [], absentCause: 'no-probe' }
    const { view } = await mountExpanded(quotaState(quota))
    try {
      // It owns one line, and it is neither the failure copy nor a blank row:
      // the card says it does not show usage for this route (#62). The copy
      // stays about display, because some of these routes DO have an endpoint
      // this window model cannot carry (DeepSeek balance, OpenRouter key limits,
      // Copilot monthly quota).
      const lines = findByClass(view.nodes, 'km-quota-inline')
      expect(lines).toHaveLength(1)
      expect(lines[0]!.text).toBe('该路由暂不显示用量')
      expect(lines[0]!.text).not.toBe('未报告')
      // No windows, so the collapsed pill contributes nothing.
      expect(findByClass(view.nodes, 'km-quota-compact')).toHaveLength(0)
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('a natively-managed snapshot renders its own honest state, never a generic one', async () => {
    const quota: QuotaView = { status: 'natively-managed', fetchedAt: Date.now(), windows: [] }
    const { view } = await mountExpanded(quotaState(quota, key => {
      key.id = 'k_oauth_native'
      key.kind = 'oauth'
      key.oauth = { provider: 'kimi-coding', accountId: 'acc_native', expiresAt: Date.now() + 3_600_000 }
    }))
    try {
      // No windows, no countdown: the text carries the state on its own, and it
      // must not fall back to a generic "not reported" or a sign-in prompt.
      const line = findByClass(view.nodes, 'km-quota-inline')[0]!
      expect(line.text).toBe('由 DSH 原生管理')
      expect(line.text).not.toBe('未报告')
      expect(line.text).not.toBe('请重新登录')
      // The collapsed pill contributes nothing for a state without windows.
      expect(findByClass(view.nodes, 'km-quota-compact')).toHaveLength(0)
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('natively-managed, absent and unauthorized read as distinct states', async () => {
    // Main's intent: `natively-managed` is its own verdict. This branch's
    // intent: `absent` has no surface at all, so only two of the three states
    // print text — and they still never collapse into one another.
    const texts: string[] = []
    for (const status of ['natively-managed', 'absent', 'unauthorized'] as const) {
      const { view } = await mountExpanded(quotaState({ status, fetchedAt: Date.now(), windows: [] }, key => {
        key.id = `k_oauth_${status}`
        key.kind = 'oauth'
        key.oauth = { provider: 'kimi-coding', expiresAt: Date.now() + 3_600_000 }
      }))
      try {
        const line = findByClass(view.nodes, 'km-quota-inline')[0]
        texts.push(line === undefined ? '<none>' : line.text)
      } finally {
        view.unmount()
        setRuntimeContext(null)
      }
    }
    expect(texts).toEqual(['由 DSH 原生管理', '<none>', '请重新登录'])
    expect(new Set(texts).size).toBe(3)
  })

  test('unauthorized renders the sign-in-again note on an OAuth row only', async () => {
    const unauthorized: QuotaView = { status: 'unauthorized', fetchedAt: Date.now(), windows: [] }
    const { view } = await mountExpanded(quotaState(unauthorized, key => {
      key.kind = 'oauth'
      key.oauth = { provider: 'zai-coding-cn', accountId: 'acc_1', expiresAt: Date.now() + 3_600_000 }
    }))
    try {
      // An account has a sign-in to offer, so this state is actionable (D3);
      // nothing feeds the collapsed pill because no window exists.
      expect(findByClass(view.nodes, 'km-quota-inline')[0]!.text).toBe('请重新登录')
      expect(findByClass(view.nodes, 'km-quota-compact')).toHaveLength(0)
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }

    // An API key has no sign-in action, so its row stays silent instead of
    // offering a fix the row cannot perform.
    const apiKey = await mountExpanded(quotaState(unauthorized))
    try {
      expect(quotaNodes(apiKey.view.nodes)).toHaveLength(0)
    } finally {
      apiKey.view.unmount()
      setRuntimeContext(null)
    }
  })

  test('a pending snapshot renders no quota surface but still triggers one refresh', async () => {
    const { view, harness } = await mountExpanded(quotaState(undefined))
    try {
      // Nothing at all while the first answer is in flight (A1): a route that
      // does not report usage must occupy zero space, not show "checking…".
      expect(quotaNodes(view.nodes)).toHaveLength(0)
      // The read still fires in the background.
      const refreshes = harness.calls.filter(call => call.endpoint === 'keysManager/quotaRefresh')
      expect(refreshes).toHaveLength(1)
      expect(refreshes[0]!.payload).toEqual({ args: { provider: 'zai-coding-cn' } })
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('an exhausted window never prints more than 100% and tones the pill as error', async () => {
    const quota: QuotaView = {
      status: 'ok',
      fetchedAt: Date.now(),
      windows: [quotaWindow('session', 1.4, 1)],
    }
    const { view } = await mountExpanded(quotaState(quota))
    try {
      const line = findByClass(view.nodes, 'km-quota-inline')[0]!
      expect(line.text).toContain('5h 100%')
      const compact = findByClass(view.nodes, 'km-quota-compact')[0]!
      expect(compact.props!.className).toContain('km-quota-error')
      expect(hostNodes(view.nodes).map(node => node.text).join('')).not.toContain('140%')
    } finally {
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('refreshQuota coalesces concurrent calls for one provider', async () => {
    const harness = makeContext()
    const store = createStore(harness.ctx)
    const [first, second] = await Promise.all([
      store.refreshQuota('zai-coding-cn'),
      store.refreshQuota('zai-coding-cn'),
    ])
    expect(first.ok).toBe(true)
    expect(second).toBe(first)
    expect(harness.calls.filter(call => call.endpoint === 'keysManager/quotaRefresh')).toHaveLength(1)
    expect(store.getSnapshot().state?.managedCount).toBe(1)
    // A second provider is a separate read, not a shared one.
    await store.refreshQuota('deepinfra')
    expect(harness.calls.filter(call => call.endpoint === 'keysManager/quotaRefresh')).toHaveLength(2)
  })

  test('a non-reporting snapshot never refires quotaRefresh across minute ticks', async () => {
    const base = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(base)
    try {
      // A fresh non-`ok` snapshot waits for the slower retry cadence: three
      // minute ticks are still inside the ten-minute window, so the row is not
      // asked again (review findings F1/FIX-6 + this plan's D2).
      const { view, harness, store } = await mountExpanded(
        quotaState({ status: 'absent', fetchedAt: Date.now(), windows: [] }),
      )
      try {
        expect(quotaRefreshes(harness)).toBe(0)
        for (let minute = 1; minute <= 3; minute += 1) {
          clock.mockReturnValue(base + minute * 60_000)
          store.tick()
          view.render()
          await view.flush()
          await new Promise(resolve => setTimeout(resolve, 0))
        }
        expect(quotaRefreshes(harness)).toBe(0)
        // A non-reporting route keeps no usage surface at all.
        expect(quotaNodes(view.nodes)).toHaveLength(0)
      } finally {
        view.unmount()
      }
    } finally {
      clock.mockRestore()
      setRuntimeContext(null)
    }
  })

  test('a rejecting quota RPC reports "not reported" and retries on the cadence', async () => {
    const base = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(base)
    try {
      const state = quotaState(undefined)
      const { view, harness, store } = await mountExpanded(state, endpoint =>
        endpoint === 'keysManager/quotaRefresh'
          ? { ok: false, error: { message: 'quota endpoint unavailable' } }
          : { ok: true, value: state },
      )
      const tickTo = async (at: number): Promise<void> => {
        clock.mockReturnValue(at)
        store.tick()
        view.render()
        await view.flush()
        await new Promise(resolve => setTimeout(resolve, 0))
      }
      try {
        // One attempt on expand; the row says why it has nothing to show
        // instead of hanging on a pending state (this replaces the old
        // "stops after one attempt, renders nothing" expectation).
        expect(quotaRefreshes(harness)).toBe(1)
        expect(findByClass(view.nodes, 'km-quota-inline')[0]!.text).toBe('未报告')
        // Inside the cadence window nothing is re-issued.
        await tickTo(base + 60_000)
        await tickTo(base + 3 * 60_000)
        expect(quotaRefreshes(harness)).toBe(1)
        expect(findByClass(view.nodes, 'km-quota-inline')[0]!.text).toBe('未报告')
        // One slower cadence later a fresh attempt is made, and its rejection
        // keeps the label rather than blanking the row.
        await tickTo(base + 11 * 60_000)
        expect(quotaRefreshes(harness)).toBe(2)
        expect(findByClass(view.nodes, 'km-quota-inline')[0]!.text).toBe('未报告')
        expect(findByClass(view.nodes, 'km-provider-body')).toHaveLength(1)
      } finally {
        view.unmount()
      }
    } finally {
      clock.mockRestore()
      setRuntimeContext(null)
    }
  })

  test('a remount after a rejection retries immediately', async () => {
    const base = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(base)
    try {
      const state = quotaState(undefined)
      const answer: RpcAnswer = endpoint => endpoint === 'keysManager/quotaRefresh'
        ? { ok: false, error: { message: 'quota endpoint unavailable' } }
        : { ok: true, value: state }
      const first = await mountExpanded(state, answer)
      expect(quotaRefreshes(first.harness)).toBe(1)
      expect(findByClass(first.view.nodes, 'km-quota-inline')[0]!.text).toBe('未报告')
      first.view.unmount()
      setRuntimeContext(null)

      // A fresh mount has fresh bookkeeping: it asks at once.
      const second = await mountExpanded(state, answer)
      try {
        expect(quotaRefreshes(second.harness)).toBe(1)
        expect(findByClass(second.view.nodes, 'km-quota-inline')[0]!.text).toBe('未报告')
      } finally {
        second.view.unmount()
      }
    } finally {
      clock.mockRestore()
      setRuntimeContext(null)
    }
  })

  test('a coalesced minute tick during an in-flight read does not start a second one', async () => {
    const base = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(base)
    let release: () => void = () => {}
    const gate = new Promise<void>(resolve => {
      release = resolve
    })
    const empty = quotaState(undefined)
    const filled = quotaState({
      status: 'ok',
      fetchedAt: base + 60_000,
      windows: [quotaWindow('week', 0.5, 30)],
    })
    // Every answer settles on the filled view once the read is released, so
    // the tick's own state reload cannot race the quota answer.
    let released = false
    const { view, harness, store } = await mountExpanded(empty, undefined, context => {
      const rpc = context.ctx.connection.rpc as { call: ClientContext['connection']['rpc']['call'] }
      rpc.call = async (channel, endpoint, payload) => {
        context.calls.push({ channel, endpoint, payload })
        if (endpoint === 'keysManager/quotaRefresh') {
          await gate
          released = true
          return { ok: true, value: filled }
        }
        return { ok: true, value: released ? filled : empty }
      }
    })
    try {
      // The read is in flight and the row occupies no space while it waits…
      expect(quotaNodes(view.nodes)).toHaveLength(0)
      expect(quotaRefreshes(harness)).toBe(1)
      // …a minute tick re-runs the effect while that read is still pending…
      clock.mockReturnValue(base + 60_000)
      store.tick()
      view.render()
      await view.flush()
      // …and the coalesced read is not issued twice.
      expect(quotaRefreshes(harness)).toBe(1)
      release()
      await new Promise(resolve => setTimeout(resolve, 0))
      await view.flush()
      expect(findByClass(view.nodes, 'km-quota-inline')[0]!.text).toBe('W 50% · 2 天')
      expect(quotaRefreshes(harness)).toBe(1)
    } finally {
      view.unmount()
      clock.mockRestore()
      setRuntimeContext(null)
    }
  })

  test('a successful but still-stale answer is retried once per cadence window', async () => {
    const base = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(base)
    // Test sentinel for a permanently stale `ok` row: `fetchedAt: 0` is far
    // past every TTL, so the client keeps considering it stale (it is not a
    // value the host emits — the cache stamps `fetchedAt: now`).
    const stale = quotaState({ status: 'ok', fetchedAt: 0, windows: [quotaWindow('week', 0.5, 30)] })
    const { view, harness, store } = await mountExpanded(stale, { ok: true, value: stale })
    const tickTo = async (at: number): Promise<void> => {
      clock.mockReturnValue(at)
      store.tick()
      view.render()
      await view.flush()
      await new Promise(resolve => setTimeout(resolve, 0))
    }
    try {
      // Expand issues the first read; its answer leaves the rows unchanged.
      expect(quotaRefreshes(harness)).toBe(1)
      // Inside the cadence window nothing is re-issued, and the stale numbers
      // keep rendering.
      await tickTo(base + 60_000)
      expect(quotaRefreshes(harness)).toBe(1)
      expect(findByClass(view.nodes, 'km-quota-inline')[0]!.text).toBe('W 50% · 2 天')
      // One cadence window later the unchanged row is retried exactly once…
      await tickTo(base + 11 * 60_000)
      expect(quotaRefreshes(harness)).toBe(2)
      // …and a tick inside the next window does not read again.
      await tickTo(base + 12 * 60_000)
      expect(quotaRefreshes(harness)).toBe(2)
      expect(findByClass(view.nodes, 'km-quota-inline')[0]!.text).toBe('W 50% · 2 天')
    } finally {
      view.unmount()
      clock.mockRestore()
      setRuntimeContext(null)
    }
  })

  test('the client TTL matches the server maximum freshness', async () => {
    const fresh = { status: 'ok' as const, fetchedAt: 0, windows: [] }
    expect(quotaNeedsRefresh([fresh], 374_999)).toBe(false)
    expect(quotaNeedsRefresh([fresh], 375_000)).toBe(false)
    expect(quotaNeedsRefresh([fresh], 375_001)).toBe(true)
    // A stale last-good `ok` snapshot is re-checked on the slow cadence, not
    // trusted for the cache's 24 h retention and not served for a day.
    const staleOk = { status: 'ok' as const, fetchedAt: 0, stale: true, windows: [] }
    // Not the fresh TTL: a stale row must not be re-read every 375 s.
    expect(quotaNeedsRefresh([staleOk], QUOTA_TTL_MS + 1)).toBe(false)
    expect(quotaNeedsRefresh([staleOk], QUOTA_RETRY_MS)).toBe(false)
    expect(quotaNeedsRefresh([staleOk], QUOTA_RETRY_MS + 1)).toBe(true)
    // Non-`ok` statuses age on the slower retry cadence, never on the ok TTL.
    const absent = { status: 'absent' as const, fetchedAt: 0, windows: [] }
    expect(quotaNeedsRefresh([absent], QUOTA_RETRY_MS)).toBe(false)
    expect(quotaNeedsRefresh([absent], QUOTA_RETRY_MS + 1)).toBe(true)
    expect(quotaNeedsRefresh([{ status: 'error', fetchedAt: 0, windows: [] }], QUOTA_RETRY_MS + 1)).toBe(true)
    expect(quotaNeedsRefresh([undefined], 0)).toBe(true)
  })

  test('a stale usage reading is replaced when the retry reports another state', async () => {
    const base = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(base)
    // Last-good numbers behind a failed probe: stale, and past the cadence.
    const stale = quotaState({
      status: 'ok',
      fetchedAt: base - 11 * 60_000,
      stale: true,
      windows: [quotaWindow('week', 0.5, 30)],
    })
    const refreshed = quotaState({ status: 'natively-managed', fetchedAt: base, windows: [] })
    let current = stale
    const answer = (endpoint: string): RpcResult => {
      if (endpoint === 'keysManager/quotaRefresh') current = refreshed
      return { ok: true, value: current }
    }
    const { view, harness } = await mountExpanded(stale, answer)
    try {
      expect(quotaRefreshes(harness)).toBe(1)
      // The old numbers are gone: the card now shows the honest state.
      expect(hostNodes(view.nodes).map(node => node.text).join('')).not.toContain('W 50%')
      expect(findByClass(view.nodes, 'km-quota-inline')[0]!.text).toBe('由 DSH 原生管理')
    } finally {
      view.unmount()
      clock.mockRestore()
      setRuntimeContext(null)
    }
  })

  test('a non-ok snapshot older than ten minutes refreshes once per cadence, keeping its label', async () => {
    const base = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(base)
    const staleQuota = (): QuotaView => ({ status: 'natively-managed', fetchedAt: Date.now(), windows: [] })
    const stale = quotaState({ status: 'natively-managed', fetchedAt: base - 11 * 60_000, windows: [] })
    // The host re-stamps `fetchedAt` on every read, so each answer is fresh.
    let current = stale
    const answer = (endpoint: string): RpcResult => {
      if (endpoint === 'keysManager/quotaRefresh') current = quotaState(staleQuota())
      return { ok: true, value: current }
    }
    const { view, harness, store } = await mountExpanded(stale, answer)
    const tickTo = async (at: number): Promise<void> => {
      clock.mockReturnValue(at)
      store.tick()
      view.render()
      await view.flush()
      await new Promise(resolve => setTimeout(resolve, 0))
    }
    try {
      // The stale row is retried as soon as the card opens…
      expect(quotaRefreshes(harness)).toBe(1)
      // …and the last known label stays on screen while/after the retry.
      expect(findByClass(view.nodes, 'km-quota-inline')[0]!.text).toBe('由 DSH 原生管理')

      // One cadence later the last read is stale again: exactly one more read.
      await tickTo(base + 11 * 60_000)
      expect(quotaRefreshes(harness)).toBe(2)

      // A tick inside the window does not read again, and the label survives.
      await tickTo(base + 12 * 60_000)
      expect(quotaRefreshes(harness)).toBe(2)
      expect(findByClass(view.nodes, 'km-quota-inline')[0]!.text).toBe('由 DSH 原生管理')
    } finally {
      view.unmount()
      clock.mockRestore()
      setRuntimeContext(null)
    }
  })

  test('a non-ok snapshot younger than ten minutes is not retried', async () => {
    const base = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(base)
    const young = quotaState({ status: 'natively-managed', fetchedAt: base - 9 * 60_000, windows: [] })
    const { view, harness, store } = await mountExpanded(young, () => ({ ok: true, value: young }))
    try {
      expect(quotaRefreshes(harness)).toBe(0)
      // Nine minutes plus one lands exactly on the cadence: still not older.
      clock.mockReturnValue(base + 60_000)
      store.tick()
      view.render()
      await view.flush()
      await new Promise(resolve => setTimeout(resolve, 0))
      expect(quotaRefreshes(harness)).toBe(0)
      expect(findByClass(view.nodes, 'km-quota-inline')[0]!.text).toBe('由 DSH 原生管理')
    } finally {
      view.unmount()
      clock.mockRestore()
      setRuntimeContext(null)
    }
  })

  test('a never-settling read reaches "not reported" and retries on the cadence', async () => {
    const base = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(base)
    const state = quotaState(undefined)
    const { view, harness, store } = await mountExpanded(
      state,
      endpoint => endpoint === 'keysManager/quotaRefresh'
        ? new Promise<RpcResult>(() => {}) as unknown as RpcResult
        : { ok: true, value: state },
      undefined,
      { quotaWaitMs: 20 },
    )
    const tickTo = async (at: number): Promise<void> => {
      clock.mockReturnValue(at)
      store.tick()
      view.render()
      await view.flush()
      await new Promise(resolve => setTimeout(resolve, 0))
    }
    try {
      expect(quotaRefreshes(harness)).toBe(1)
      // The bounded wait expires: the row reports instead of staying pending.
      await new Promise(resolve => setTimeout(resolve, 40))
      await view.flush()
      expect(findByClass(view.nodes, 'km-quota-inline')[0]!.text).toBe('未报告')
      // Inside the cadence window nothing is re-issued…
      await tickTo(base + 60_000)
      expect(quotaRefreshes(harness)).toBe(1)
      // …and after it, one fresh bounded attempt.
      await tickTo(base + 11 * 60_000)
      expect(quotaRefreshes(harness)).toBe(2)
      expect(findByClass(view.nodes, 'km-quota-inline')[0]!.text).toBe('未报告')
    } finally {
      view.unmount()
      clock.mockRestore()
      setRuntimeContext(null)
    }
  })

  test('an answer that lands after the bound never overwrites a newer read', async () => {
    const first = makeState()
    const second = makeState()
    second.managedCount = 7
    let releaseFirst: () => void = () => {}
    const firstGate = new Promise<void>(resolve => {
      releaseFirst = resolve
    })
    let call = 0
    const harness = makeContext(() => ({ ok: true, value: second }))
    const baseCall = harness.ctx.connection.rpc.call
    ;(harness.ctx.connection.rpc as { call: typeof baseCall }).call = async (channel, endpoint, payload) => {
      harness.calls.push({ channel, endpoint, payload })
      if (endpoint !== 'keysManager/quotaRefresh') return baseCall(channel, endpoint, payload)
      call += 1
      if (call === 1) {
        // The first read answers only after it was given up on.
        await firstGate
        return { ok: true, value: first }
      }
      return { ok: true, value: second }
    }
    const store = createStore(harness.ctx, { quotaWaitMs: 20 })
    await store.load()

    const late = await store.refreshQuota('zai-coding-cn')
    expect(late.ok).toBe(false)
    const fresh = await store.refreshQuota('zai-coding-cn')
    expect(fresh.ok).toBe(true)
    expect(store.getSnapshot().state?.managedCount).toBe(7)

    // The abandoned read finally answers: it must be discarded.
    releaseFirst()
    await new Promise(resolve => setTimeout(resolve, 10))
    expect(store.getSnapshot().state?.managedCount).toBe(7)
  })

  test('a rejection that lands after the bounded wait is not an unhandled rejection', async () => {
    const state = quotaState(undefined)
    const unhandled: unknown[] = []
    const onUnhandled = (reason: unknown): void => {
      unhandled.push(reason)
    }
    process.on('unhandledRejection', onUnhandled)
    let rejectRead: (error: Error) => void = () => {}
    const stubborn = new Promise<RpcResult>((_resolve, reject) => {
      rejectRead = reject
    })
    const { view } = await mountExpanded(
      state,
      endpoint => endpoint === 'keysManager/quotaRefresh'
        ? stubborn as unknown as RpcResult
        : { ok: true, value: state },
      undefined,
      { quotaWaitMs: 20 },
    )
    try {
      // The wait expired; the abandoned read now fails at the transport level.
      await new Promise(resolve => setTimeout(resolve, 40))
      rejectRead(new Error('transport down'))
      await new Promise(resolve => setTimeout(resolve, 20))
      await new Promise(resolve => setTimeout(resolve, 20))
      await view.flush()
      // The abandoned tail must not surface as an unhandled rejection.
      expect(unhandled).toHaveLength(0)
      expect(findByClass(view.nodes, 'km-quota-inline')[0]!.text).toBe('未报告')
    } finally {
      process.off('unhandledRejection', onUnhandled)
      view.unmount()
      setRuntimeContext(null)
    }
  })

  test('the quota key set holds EN+ZH parity in both locale sources', () => {
    expectLocaleParity([
      'quotaNativelyManaged',
      'quotaNoProbe',
      'quotaNotReported',
      'quotaResetDue',
      'quotaSignInAgain',
      'quotaStale',
      'quotaCompactHint',
    ])
  })
})

describe('managed chip placement', () => {
  test('sits right of the name, centred on its row', () => {
    const layout = managedChipLayout({ left: 12, top: 12 }, { right: 200, top: 30, height: 22 })
    expect(layout).toEqual({ left: 196, top: 29, maxWidth: 180 })
  })

  test('clamps its width against the card actions', () => {
    expect(managedChipLayout({ left: 12, top: 12 }, { right: 200, top: 30, height: 22 }, 500).maxWidth).toBe(284)
    expect(managedChipLayout({ left: 12, top: 12 }, { right: 200, top: 30, height: 22 }, 210).maxWidth).toBe(64)
  })

  test('a chip with no room before the actions stays unplaced', () => {
    const name = { right: 200, top: 30, height: 22 }
    expect(managedChipPlaced(managedChipLayout({ left: 12, top: 12 }, name, 210))).toBe(false)
    expect(managedChipPlaced(managedChipLayout({ left: 12, top: 12 }, name, 500))).toBe(true)
    expect(managedChipPlaced(managedChipLayout({ left: 12, top: 12 }, name))).toBe(true)
  })

  test('the managed badge copy is the short chip form', () => {
    const dicts = LOCALE_DICTS
    expect(dicts.zh.modelsBadge).toBe('已接管：{n} Key(s)')
    expect(dicts.en.modelsBadge).toBe('Managed: {n} Key(s)')
  })
})
