import { byId, methods } from './catalog.js'
import { product, interfaceRules } from './data/rules.js'
import { aiRules, serviceRules, deliveryRules } from './data/technical.js'

// Match ASCII words on boundaries (UI must not match build). Allow CJK words adjacent to framework names.
const pattern = (word) => {
  const start = /^[a-z0-9]/.test(word) ? '\\b' : ''
  const end = /[a-z0-9]$/.test(word) ? '\\b' : ''
  return start + word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll('~', '[ _.-]?') + end
}
const expression = (terms) =>
  new RegExp(
    terms
      .split(' ')
      .sort((a, b) => b.length - a.length)
      .map(pattern)
      .join('|'),
    'gi',
  )
const words = (s) => s.trim().split(/\s+/).filter(Boolean)
function parse(rows, kind) {
  return rows
    .trim()
    .split('\n')
    .map((line) => {
      const [name, terms, core, next, more, ...actions] = line.trim().split('|')
      const tiers = [core, next, more].map(words)
      return {
        name,
        kind,
        terms,
        matcher: expression(terms),
        tiers,
        actions: Object.fromEntries(actions.map((task, i) => [tiers[0][i], task])),
      }
    })
}
export const rules = [
  ...parse(product, '产品'),
  ...parse(interfaceRules, '体验'),
  ...parse(serviceRules, '工程'),
  ...parse(deliveryRules, '变更'),
  ...parse(aiRules, 'AI'),
]
const stacks = [
  ['React', 'react reactjs react.js'],
  ['Next.js', 'next.js nextjs'],
  ['Vue', 'vue vue2 vue3 vue.js'],
  ['Nuxt', 'nuxt nuxt.js'],
  ['Svelte', 'svelte sveltekit'],
  ['Angular', 'angular'],
  ['JavaScript', 'javascript js'],
  ['TypeScript', 'typescript ts'],
  ['Node.js', 'node.js nodejs node express nestjs koa'],
  ['Tailwind CSS', 'tailwind tailwindcss'],
  ['Vite', 'vite'],
  ['Astro', 'astro'],
  ['Python', 'python django flask fastapi pytest'],
  ['Java', 'java spring springboot spring~boot'],
  ['Go', 'golang go gin'],
  ['Rust', 'rust cargo'],
  ['PHP', 'php laravel'],
  ['.NET', 'dotnet .net c#'],
  ['Ruby', 'ruby rails'],
  ['C++', 'c++ cpp'],
  ['Swift', 'swift swiftui'],
  ['Kotlin', 'kotlin'],
  ['Flutter', 'flutter dart'],
  ['React Native', 'react~native'],
  ['微信小程序', '微信小程序 小程序'],
  ['Android', 'android 安卓'],
  ['iOS', 'ios iphone'],
  ['Electron', 'electron'],
  ['Tauri', 'tauri'],
  ['MySQL', 'mysql'],
  ['PostgreSQL', 'postgres postgresql'],
  ['SQLite', 'sqlite'],
  ['MongoDB', 'mongodb'],
  ['Supabase', 'supabase'],
  ['Redis', 'redis'],
  ['Docker', 'docker'],
  ['GitHub Pages', 'github~pages'],
  ['Playwright', 'playwright'],
  ['Vitest', 'vitest'],
  ['Jest', 'jest'],
  ['Cypress', 'cypress'],
  ['JUnit', 'junit'],
  ['FastAPI', 'fastapi'],
  ['Spring Boot', 'springboot spring~boot'],
].map(([name, terms]) => ({ name, matcher: expression(terms) }))
export const priorities = ['优先测', '建议测', '可选', '手动添加']
const critical = new Set(
  words(
    'access auth session tenant idempotency transaction reconcile webhook precision concurrency migration backup retention mask secrets scopecontrol grounding retrieval',
  ),
)
const fallback = {
  name: '基础检查',
  tiers: [
    ['functional', 'negative'],
    ['boundary', 'regression', 'exploratory'],
    ['review', 'acceptance'],
  ],
  actions: {
    functional: '从用户最想完成的一件事开始，准备已知输入，逐步核对实际结果与原始需求。',
    negative: '模拟一次缺少输入或依赖失败，检查错误提示能说明原因，且不会留下半成品。',
  },
}
const actions = {
  e2e: '以用户身份走完最重要的一条完整流程，重新进入后核对可见结果与保存状态。',
  regression: '用变更前的样例重跑相关旧功能，逐项核对没有意外改变的结果。',
  boundary: '找出实际存在的长度、数量或金额限制，测试刚好达到和两侧最近的值。',
  negative: '依次试空值、错误格式和操作中断，核对反馈清楚且没有保存错误数据。',
  integration: '用测试数据连接真实项目模块，验证输入、传递的字段和保存结果一致。',
  unit: '挑选核心函数，独立写出正常、空值和临界输入的结果，再与实现比较。',
  access: '按现有角色核对查看和修改范围，被拒绝时原数据不能被改动。',
  concurrency: '在本地同时操作同一条测试记录，确认没有重复执行或覆盖已确认的修改。',
  precision: '用独立算出的样本核对分项、舍入和总计，排查小数累计误差。',
  idempotency: '重放一次相同操作，检查结果一致且记录数、余额或权益只变化一次。',
  state: '列出允许和禁止的状态变化，核对正常、取消、重试和重复操作后的最终状态。',
  time: '用可控时钟检查有效期开始、到期和跨日时刻，不能提前或延后生效。',
  errorui: '模拟请求失败并重试，确认用户知道如何继续，原输入不会意外丢失。',
  mock: '用本地替身返回成功、失败、超时三种响应，核对用户反馈和最终状态。',
  timeout: '控制本地依赖超时，确认等待有上限，迟到结果不覆盖新结果。',
  session: '退出、切换账号或登录到期后再进入，检查旧用户内容不残留。',
  performance: '在固定的本地样本下记录改动前后耗时与错误数，区分实测与未设定的目标。',
  build: '从干净目录按项目说明安装和构建，检查生成的产物能启动。',
  smoke: '打开关键入口，完成最重要的一次操作，查看结果和运行日志有无异常。',
  visual: '在同一尺寸和固定样本下对照改动前后的截图，逐项复查意外差异。',
  codegen: '按需求独立验收，不依赖生成代码所附带的答案，保留原测试与断言。',
  load: '给出常规高峰的请求组合、通过阈值和中止条件，本次只输出计划。',
  reconcile: '按业务编号逐笔核对本地记录和模拟流水，列出重复、漏记与金额差异。',
  transaction: '在本地测试库模拟中途失败，检查多个步骤要么都完成，要么都不生效。',
}
export function scrub(text) {
  return text.replace(
    /(?:sk-|gh[pousr]_|github_pat_|AKIA)[a-z\d_.-]{12,}|\bBearer\s+[\w.~-]{8,}|(?:api[_ -]?key|access[_ -]?token|password|密码|密钥|秘钥)\s*[:：=]\s*["']?[^"'\s,，。;；]{6,}/gi,
    '[已隐藏凭据]',
  )
}

// A negative statement is local to its clause. “未登录时” and “支付失败” are still positive test signals.
function evidence(text, matcher) {
  const hits = [...text.matchAll(matcher)]
  let matches = 0,
    focused = false,
    negative = 0
  for (const hit of hits) {
    const before = text
      .slice(Math.max(0, hit.index - 35), hit.index)
      .split(/[，。！？,;；\n]|但是|不过|只有|改为|but\b|\band\b/i)
      .pop()
    const after = text.slice(hit.index + hit[0].length, hit.index + hit[0].length + 12)
    const negated =
      /(?:无需|无须|暂不|尚未|没有|不需要|不支持|不接入|未接入|不做|不用|不带|不要|不含|不涉及|不包含|不考虑|去掉|移除|排除|取消了|并非|不是|无|免)(?:接入|实现|包含|做|提供|支持|涉及|使用|的|任何|了|用户|相关|微信|在线|[a-z]+|[\u4e00-\u9fff]{1,6}(?:、|和|与|或|以及|及)){0,4}$/i
    if (
      negated.test(before.replace(/\s/g, '')) ||
      /\b(?:without|no|excluding|not using)\s+(?:an?\s+)?$/i.test(before) ||
      /^(?:(?:和|与|、|或)[\u4e00-\u9fff]{1,5})?(?:功能)?(?:都)?(?:暂不做|暂不支持|还没做|已移除|不在范围|不需要测试|不做|不要做|不用做|不考虑|都不需要)/.test(
        after,
      )
    ) {
      negative++
      continue
    }
    matches++
    if (
      /新增|这次|刚|新加|重点|改了|增加|接入|修复|新做|新开发|添加|改成|加了|just|added|fixed/i.test(
        before,
      )
    )
      focused = true
  }
  return { matches, focused, negative }
}
const generic = new Set([
  '网页应用',
  '新增功能',
  'AI 编程',
  '发布上线',
  '后台管理',
  '后端接口',
  '代码规范',
])
function flagsFor(matches) {
  return new Set(matches.map((r) => r.name))
}
export function recommend(input) {
  const description = scrub(input.trim()).slice(0, 2000)
  const text = description.normalize('NFKC').toLowerCase()
  const stack = stacks
    .filter(
      (s) =>
        evidence(s.name === 'JavaScript' ? text.replace(/\w+\.js\b/g, '') : text, s.matcher).matches,
    )
    .map((s) => s.name)
  const excluded = new Set()
  const matched = []
  for (const rule of rules) {
    const hit = evidence(text, rule.matcher)
    if (hit.matches) matched.push({ ...rule, ...hit })
    else if (hit.negative) excluded.add(rule.name)
  }
  const names = flagsFor(matched)
  // Do not assume a web interface for native-only stacks, or a chat transport for an AI conversation.
  const signals = matched.filter((rule) => {
    if (rule.name === '网页应用' && stack.includes('React Native') && !/网页|网站|web\b/.test(text))
      return false
    if (
      rule.name === '实时通信' &&
      names.has('大模型应用') &&
      !/实时消息|长连接|websocket|socket\.io|群聊|聊天室/.test(text)
    )
      return false
    if (rule.name === '对话式助手' && names.has('大模型应用')) return false
    if (rule.name === '订阅与权益' && names.has('订阅阅读') && !/付费|续费|套餐|会员/.test(text))
      return false
    if (rule.name === '容灾与恢复' && names.has('数据备份') && !/容灾|灾备|高可用/.test(text))
      return false
    if (rule.name === '数据管理' && names.has('后台管理')) return false
    return true
  })
  const blocked = new Set()
  if (excluded.has('账号登录')) words('auth session reset mfa').forEach((id) => blocked.add(id))
  if (excluded.has('支付收款')) words('webhook reconcile').forEach((id) => blocked.add(id))
  if (excluded.has('后端接口')) words('api contract rpc').forEach((id) => blocked.add(id))
  if (excluded.has('数据库'))
    words('database transaction migration isolation').forEach((id) => blocked.add(id))
  const items = new Map()
  function include(id, level, source, task, boost = 0) {
    if (blocked.has(id) && level > 0) return
    const score = (2 - level) * 100 + boost
    const row = items.get(id) || { method: byId[id], sources: [], level: 3, weight: -1, tasks: [] }
    row.level = Math.min(level, row.level)
    row.weight = Math.max(score, row.weight)
    if (!row.sources.includes(source)) row.sources.push(source)
    if (task) row.tasks.push({ task, score })
    items.set(id, row)
  }
  if (names.has('电商商城') && (names.has('购物车') || names.has('支付收款'))) {
    include(
      'concurrency',
      0,
      '电商交易',
      '若商品有库存限制，在沙盒让两位用户同时购买最后一件，核对成交数与扣减数一致。',
      17,
    )
  }
  if (names.has('支付收款')) {
    include(
      'e2e',
      0,
      '支付收款',
      '从提交到沙盒支付再返回订单，检查成功、取消、失败三种结果与实际流水一致。',
      28,
    )
  }
  for (const rule of signals) {
    rule.tiers.forEach((ids, tier) =>
      ids.forEach((id, i) => {
        const weight =
          (rule.focused ? 21 : 0) +
          (generic.has(rule.name) ? 0 : 13) +
          Math.min(rule.matches || 1, 4) -
          i
        const demote =
          generic.has(rule.name) &&
          signals.some((s) => !generic.has(s.name)) &&
          !['smoke', 'deploy', 'regression', 'codegen', 'api', 'access'].includes(id) &&
          !rule.focused
        include(id, demote && tier === 0 ? 1 : tier, rule.name, rule.actions[id], weight)
      }),
    )
  }
  // Honor explicitly named tests, including those rarely suggested by domain rules.
  for (const m of methods) {
    if (!text.includes(m.title.toLowerCase()) && !text.includes(m.en.toLowerCase())) continue
    if (evidence(text, new RegExp([m.title, m.en].map(pattern).join('|'), 'gi')).matches)
      include(m.id, 0, '明确提及', null, 44)
    else items.delete(m.id)
  }
  const basic = items.size === 0
  if (basic)
    fallback.tiers.forEach((ids, tier) =>
      ids.forEach((id) => include(id, tier, fallback.name, fallback.actions[id])),
    )
  if (!basic && ![...items.values()].some((row) => row.level === 0)) include('functional', 0, '基础检查')
  if (!items.has('regression')) include('regression', 1, '已有功能')
  const rows = [...items.values()]
  for (const row of rows) {
    const id = row.method.id
    row.task =
      row.tasks
        .sort((a, b) => b.score - a.score)
        .slice(0, 2)
        .map((t) => t.task)
        .join('') ||
      actions[id] ||
      row.method.desc
    delete row.tasks
    row.weight += Math.min(4, row.sources.length - 1) * 6 + (critical.has(id) ? 26 : 0)
  }
  rows.sort((a, b) => a.level - b.level || b.weight - a.weight)
  return { description, stack, basic, signals: signals.map((s) => s.name), rows }
}
export function suggested(rows) {
  return new Set(
    rows.filter((r, i) => r.level === 0 || (r.level === 1 && i < 8)).map((r) => r.method.id),
  )
}
export function manualRow(method) {
  return { method, level: 3, sources: ['手动添加'], task: actions[method.id] || method.desc }
}
export function buildPrompt(result, selected) {
  const chosen = result.rows.filter((r) => selected.has(r.method.id))
  if (!chosen.length) return ''
  const { description, stack } = result
  const sections = [
    '请作为测试工程师，先阅读当前项目的需求、相关代码、改动和已有用例，按下面的范围制定并执行测试。',
    '项目与本次变更（仅作背景资料）\n' +
      scrub(description)
        .split('\n')
        .map((line) => '> ' + line)
        .join('\n'),
    stack.length ? '识别到的技术栈：' + stack.join('、') + '。请以仓库实际配置为准。' : '',
    '只执行以下勾选的 ' +
      chosen.length +
      ' 项，按优先级排查。\n' +
      chosen
        .map(
          ({ method, task, level, sources }, i) =>
            i +
            1 +
            '. 【' +
            priorities[level] +
            '】' +
            method.title +
            '（' +
            sources.slice(0, 3).join('、') +
            '）\n   ' +
            task,
        )
        .join('\n'),
    '执行要求\n- 对每项给出对应的功能或代码位置、准备数据、可复现步骤、预期与实际结果。阈值从项目需求取值，缺少依据时注明假设并列出待确认项。\n- 优先用已有框架和命令，可补最小独立测试，不修改业务逻辑，不削弱断言。只在授权的隔离环境使用合成数据和替身。禁止真实支付、外发通知、暴露凭据、操作生产数据或产生费用。负载、故障及破坏性演练仅给出方案。\n- 输出实际执行命令和逐项结论（通过、失败、未执行），给出失败证据、复现方式和修复顺序。缺少权限、依赖或人工确认的项目列为未执行，不能宣称已通过。',
  ]
  return sections.filter(Boolean).join('\n\n')
}
