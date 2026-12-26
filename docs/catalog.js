import { functional, api, design } from './data/core.js'
import { ui, compatibility } from './data/client.js'
import { speed, reliability } from './data/runtime.js'
import { data, security } from './data/storage.js'
import { code, delivery, ai } from './data/engineering.js'

export const levels = ['全部难度', '入门', '进阶', '高级']
const groups = [
  [functional, '功能测试', 'box', '先写清用户想达成的结果，再准备一个正常例子和一个容易出错的例子。'],
  [api, '接口与服务', 'unplug', '用测试账号和可清理的数据，提前约定输入、响应和实际产生的记录。'],
  [
    ui,
    '界面与体验',
    'panels-top-left',
    '固定浏览器、数据和视口，保留操作前后的截图。涉及体验时还要请人实际操作。',
  ],
  [
    speed,
    '性能测试',
    'gauge',
    '只在有授权的独立测试环境验证。先记录基线，明确负载上限、通过标准和中止条件。',
  ],
  [
    security,
    '安全与隐私',
    'shield-check',
    '限于自己的隔离测试项目，使用虚拟身份和合成数据，不在报告中记录真实凭据。',
  ],
  [
    compatibility,
    '兼容性测试',
    'monitor-smartphone',
    '列出真实用户常用的设备和系统，先测最常见与最低支持的两组，关键路径再上真机。',
  ],
  [
    reliability,
    '稳定与恢复',
    'activity',
    '在可恢复的隔离副本中演练，提前规定停止条件和恢复步骤，记录故障前后的状态。',
  ],
  [
    data,
    '数据与存储',
    'database',
    '只用可重建的脱敏样本，保留原始数据和独立计算的预期值，结束后清理测试记录。',
  ],
  [
    design,
    '用例设计',
    'workflow',
    '从一条明确的业务规则出发，列出输入限制、合法结果与失败时不应发生的事。',
  ],
  [
    code,
    '代码质量',
    'code-xml',
    '先看需求和本次代码差异。在临时分支验证，故意做的改动不要带入交付版本。',
  ],
  [
    delivery,
    '发布与运维',
    'rocket',
    '记录版本、环境和预期行为。默认只在预发布环境演练，不自动发布或联系真实用户。',
  ],
  [
    ai,
    'AI 与大模型',
    'brain-circuit',
    '固定模型、配置和脱敏样本，先写评分准则。重复运行，保留失败样本并人工复核。',
  ],
]
const symbols = {
  unit: 'box',
  integration: 'blocks',
  e2e: 'workflow',
  regression: 'history',
  smoke: 'flame',
  api: 'cable',
  visual: 'scan-eye',
  boundary: 'between-vertical-start',
  codegen: 'bot',
  prompt: 'message-square-code',
  accessibility: 'accessibility',
  contract: 'file-check-2',
  auth: 'fingerprint',
  browser: 'globe',
  load: 'users',
  property: 'shuffle',
  tdd: 'repeat-2',
  mutation: 'dna',
  component: 'component',
  form: 'list-checks',
  responsive: 'monitor-smartphone',
  recovery: 'refresh-cw',
  link: 'link',
  backup: 'archive-restore',
  stress: 'zap',
  memory: 'memory-stick',
  spike: 'chart-no-axes-combined',
  battery: 'battery-charging',
  uat: 'user-check',
  system: 'cpu',
  exploratory: 'compass',
  network: 'wifi-low',
  offline: 'wifi-off',
  concurrency: 'git-fork',
  review: 'file-search',
  cache: 'layers',
  static: 'file-code',
  performance: 'gauge',
}
export const categories = groups.map(([rows, name, icon, tip], i) => ({
  key: icon,
  name,
  icon,
  tip,
  entries: rows
    .trim()
    .split('\n')
    .map((line, j) => {
      const [id, title, en, level, desc, example, pass, tools, alias] = line.trim().split('|')
      return {
        id,
        title,
        en,
        level: Number(level),
        desc,
        example,
        pass,
        tools,
        alias,
        category: name,
        key: icon,
        icon: symbols[id] || icon,
        tone: (i + j) % 6,
      }
    }),
}))
const first =
  'unit integration e2e regression performance api smoke visual security boundary browser codegen component load contract responsive auth prompt accessibility concurrency tdd database recovery deploy exploratory negative mutation'.split(
    ' ',
  )
export const methods = categories
  .flatMap((c) => c.entries)
  .sort((a, b) => (first.indexOf(a.id) + 1 || 999) - (first.indexOf(b.id) + 1 || 999))
methods.slice(0, 12).forEach((m, i) => (m.tone = [0, 1, 2, 3, 4, 5, 3, 2, 0, 5, 1, 4][i]))
export const byId = Object.fromEntries(methods.map((m) => [m.id, m]))
const norm = (s) => s.toLowerCase().replace(/[\s.\-_/]/g, '')
const indexed = new Map(
  methods.map((m) => {
    const fields = [m.title, m.en, m.alias, m.category, m.desc, m.tools, m.example, m.pass]
    return [
      m,
      {
        fields: fields.map(norm),
        words: new Set(
          fields
            .join(' ')
            .toLowerCase()
            .match(/[a-z0-9]+/g),
        ),
      },
    ]
  }),
)
const concepts = {
  注册: 'form auth integration e2e email',
  白屏: 'smoke startup empty deploy',
  重复扣款: 'idempotency concurrency reconcile',
  登录: 'auth session mfa reset e2e',
  支付: 'idempotency webhook transaction e2e reconcile',
  上线: 'smoke deploy build rollback link',
  页面慢: 'vitals startup performance network',
  加载慢: 'vitals startup performance bundle',
  卡顿: 'render memory performance',
  ai: 'prompt grounding codegen agent answer assertion',
  vibecoding: 'codegen assertion review regression',
  ui: 'gui visual component responsive keyboard form accessibility e2e',
  接口: 'api contract schema version idempotency mock timeout pagination',
  自动化: 'automation unit integration e2e regression smoke',
  性能: 'performance load stress spike soak vitals benchmark render memory startup capacity',
  前端: 'gui component visual responsive form e2e vitals accessibility browser',
  后端: 'api integration database transaction concurrency queue',
  安全: 'security auth access session tenant mask secrets sca transport',
  手机: 'responsive device touch network',
  改代码: 'regression review unit integration',
  按钮没反应: 'component e2e loading form',
  数据丢失: 'recovery backup migration offline',
  压测: 'stress load spike soak',
  测试覆盖率: 'coverage branch mutation',
}
export function search(query) {
  const raw = norm(query.trim())
  if (!raw) return methods
  const q = raw
    .replace(/[?？]$/, '')
    .replace(/^(怎么测试|如何测试|怎么测)/, '')
    .replace(/(应该怎么测|该怎么测|怎么测|怎么测试|测试方法|测试|怎么办)$/, '')
  if (!q) return methods
  const key =
    Object.keys(concepts).find((k) => k === q) ||
    (!methods.some((m) => norm(m.title) === raw) &&
      Object.keys(concepts)
        .filter((k) => /[\u4e00-\u9fff]/.test(k) && q.includes(k))
        .sort((a, b) => b.length - a.length)[0])
  const preferred = key ? concepts[key].split(' ') : []
  const tokens = query
    .trim()
    .split(/\s+/)
    .map(norm)
    .filter((t) => t && t !== '测试')
  return methods
    .map((m) => {
      const { fields, words } = indexed.get(m),
        p = preferred.indexOf(m.id)
      if (fields[0] === raw || fields[1] === raw) return [m, 250]
      if (p >= 0) return [m, 200 - p]
      if (fields[0] === q + '测试' || m.id === q) return [m, 160]
      if (m.alias.toLowerCase().split(' ').includes(q)) return [m, 130]
      const score = (t) => {
        if (/^[a-z]{2,3}$/.test(t) && !words.has(t)) return 0
        return [108, 104, 92, 82, 78, 70, 60, 55][fields.findIndex((f) => f.includes(t))] || 0
      }
      return [m, score(raw) || score(q) || (tokens.length > 1 ? Math.min(...tokens.map(score)) : 0)]
    })
    .filter(([, s]) => s)
    .sort((a, b) => b[1] - a[1])
    .map(([m]) => m)
}
export function methodPrompt(m, scope = '') {
  return [
    '请为' + (scope.trim() || '当前项目本次变更涉及的功能') + '设计并执行「' + m.title + '」。',
    '目标是' + m.desc + '先阅读相关需求、实现和已有测试，说明要验证的行为与假设。',
    categories.find((c) => c.key === m.key).tip,
    '参考示例（按项目实际业务替换）\n操作：' + m.example + '\n预期：' + m.pass,
    '优先沿用项目已有工具。列出准备条件、步骤和明确的通过标准，能自动化的补最小测试，需人工确认的列出操作清单。',
    '只在本地隔离环境、已有权限和预算内执行，不修改业务代码，不接触生产数据或产生费用。报告实际命令、结果、失败证据和未验证项。无法执行时说明原因，不要把未运行的测试标为通过。',
  ].join('\n\n')
}
