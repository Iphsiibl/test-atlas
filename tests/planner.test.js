import { test } from 'node:test'
import assert from 'node:assert/strict'
import { methods, byId } from '../docs/catalog.js'
import { recommend, rules, suggested, buildPrompt, manualRow, scrub } from '../docs/recommend.js'

test('规则名称、任务和方法引用有效，全部 200 个方法可由规则推荐', () => {
  assert.ok(rules.length >= 140)
  assert.equal(new Set(rules.map((r) => r.name)).size, rules.length)
  const ids = new Set()
  for (const rule of rules) {
    const members = rule.tiers.flat()
    assert.equal(new Set(members).size, members.length, rule.name)
    for (const id of members) {
      assert.ok(byId[id], id)
      ids.add(id)
    }
    for (const [id, task] of Object.entries(rule.actions)) {
      assert.ok(rule.tiers[0].includes(id), rule.name)
      assert.ok(task.length > 10)
    }
    const sample = rule.terms.split(' ')[0].replaceAll('~', ' ')
    const result = recommend(sample)
    assert.ok(result.signals.includes(rule.name), rule.name)
    assert.ok(suggested(result.rows).size > 0)
    assert.ok(result.rows.every((r) => r.task && r.method))
    assert.equal(new Set(result.rows.map((r) => r.method.id)).size, result.rows.length)
  }
  assert.deepEqual(ids, new Set(methods.map((m) => m.id)))
})
const cases = [
  [
    '我用 Next.js 做了一个电商网站，新增了微信支付、购物车和优惠券，准备上线。',
    'idempotency webhook concurrency precision boundary decision e2e smoke deploy',
  ],
  ['微信小程序，手机号登录和验证码', 'device auth session time mask'],
  ['我把博客的主题改成深色了', 'visual responsive link'],
  ['移动端酒店预约，支持取消和改期', 'concurrency state time touch'],
  ['RAG 知识库问答，多轮对话，流式输出', 'retrieval grounding context abstain stream'],
  ['在 SaaS 管理后台新加了按角色导出 Excel 报表', 'tenant access csv quality'],
  ['我用 AI 写了一个 Python CLI 工具', 'codegen functional negative'],
  ['Rust 命令行批量处理文件', 'negative functional batch'],
  ['刚修复重复下单的 bug', 'retest regression idempotency'],
  ['重构 MySQL 数据库，改表迁移旧数据', 'migration backup rollback differential characterization'],
  ['Agent 能够调用工具', 'scopecontrol tool agent'],
  ['React Native 离线记账', 'device offline precision'],
  ['自动化脚本通过 WebSocket 和消息队列转发消息', 'socket queue idempotency'],
  ['API 限流和定时任务', 'ratelimit boundary schedule'],
  ['刚做了个登录表单', 'form auth'],
  ['新增搜索和筛选、分页功能', 'search pagination race'],
  ['做了一个本地图片压缩工具', 'functional boundary'],
  ['我在用 Vue3 写全栈系统，Spring Boot 后端', 'e2e integration component api'],
  ['独立游戏五子棋', 'state decision'],
  ['一个简单的项目', 'functional negative'],
]
for (const [input, expected] of cases)
  test(input, () => {
    const result = recommend(input)
    const chosen = suggested(result.rows)
    for (const id of expected.split(' ')) assert.ok(chosen.has(id), id + ' / ' + [...chosen])
  })
test('否定、中文列表、缩写边界、失败情况和回退逻辑', () => {
  for (const s of [
    '无需登录和支付的个人网站',
    '没有登录、注册、支付，只有博客',
    '登录和支付都不要做',
    '不接入支付，不需要登录',
    '无需登录，也没有微信支付',
    'without login, no payment',
  ]) {
    const r = recommend(s)
    assert.ok(!r.signals.includes('支付收款') && !r.signals.includes('账号登录'), s)
  }
  assert.ok(recommend('未登录用户看到登录界面，但支付失败').signals.includes('支付收款'))
  assert.ok(recommend('刚做了一个工具').basic)
  assert.ok(!recommend('GitHub Pages build').signals.includes('界面改版'))
  assert.ok(!recommend('我用AI写了个博客').signals.includes('大模型应用'))
  assert.ok(!recommend('react native app').signals.includes('网页应用'))
  assert.ok(!recommend('AI聊天机器人').signals.includes('实时通信'))
})
test('只生成选中项、同一方法合并业务要求、手动追加及本地脱敏', () => {
  const input = '我在 Next.js 商城里增加了购物车和优惠券'
  const r = recommend(input)
  assert.deepEqual(r.stack, ['Next.js'])
  assert.equal(buildPrompt(r, new Set()), '')
  r.rows.push(manualRow(byId.drift))
  const prompt = buildPrompt(r, new Set(['boundary', 'drift']))
  assert.ok(prompt.includes(input))
  assert.ok(prompt.includes('模型漂移测试'))
  assert.ok(prompt.includes('差一分') && prompt.includes('库存'))
  assert.equal(prompt.split('边界值测试').length, 2)
  assert.ok(!prompt.includes('端到端测试'))
  const fake = ['sk', 'x'.repeat(22)].join('-')
  for (const value of [fake, 'Bearer ' + fake, 'api_key=' + fake, '密码：' + fake]) {
    assert.ok(!scrub(value).includes(fake))
    const result = recommend('测试一下 ' + value)
    assert.ok(!JSON.stringify(result).includes(fake))
    assert.ok(!buildPrompt(result, suggested(result.rows)).includes(fake))
  }
})
