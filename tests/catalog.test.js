import { test } from 'node:test'
import assert from 'node:assert/strict'
import { categories, methods, byId, search, methodPrompt } from '../docs/catalog.js'
import { scenes, plan } from '../docs/scenes.js'
import paths from '../docs/icons.js'

test('方法标识和名称唯一，分类、解释、例子、预期、工具与图标齐全', () => {
  assert.ok(methods.length >= 200)
  assert.equal(categories.length, 12)
  assert.equal(new Set(methods.map((m) => m.title)).size, methods.length)
  assert.equal(Object.keys(byId).length, methods.length)
  for (const m of methods) {
    assert.match(m.id, /^[a-z][a-z0-9-]*$/)
    assert.ok([1, 2, 3].includes(m.level))
    assert.ok(paths[m.icon], m.icon)
    for (const key of ['desc', 'example', 'pass', 'en', 'tools', 'alias']) {
      assert.ok(m[key]?.trim(), m.id + ': ' + key)
      assert.doesNotMatch(m[key], /[<>]/)
    }
    assert.ok(categories.some((c) => c.key === m.key))
  }
})
test('搜每个完整中文名、英文名都能直接找到该方法', () => {
  for (const m of methods)
    for (const name of [m.title, m.en]) {
      assert.equal(search(name)[0]?.id, m.id, name)
    }
})
test('常见缩写、场景描述与空结果', () => {
  for (const [q, id] of Object.entries({
    E2E: 'e2e',
    'ai 测试': 'prompt',
    白屏: 'smoke',
    登录怎么测: 'auth',
    API: 'api',
    支付: 'idempotency',
    接口测试: 'api',
    UAT: 'uat',
    压力测试: 'stress',
    UI: 'gui',
    自动化: 'automation',
    'vibe coding': 'codegen',
    '  单元测试 ': 'unit',
    怎么测注册: 'form',
  })) {
    assert.equal(search(q)[0]?.id, id, q)
  }
  assert.equal(search('  ').length, methods.length)
  for (const q of ['constructor', 'zzz-no-result', '<h1>']) assert.deepEqual(search(q), [])
  assert.ok(!search('AI 测试').includes(byId.email))
  assert.ok(!search('UI').includes(byId.circuit))
})
test('每条提示词包含该方法的实例、判断标准及用户范围', () => {
  for (const m of methods) {
    const prompt = methodPrompt(m, '个人主页')
    for (const value of ['个人主页', m.title, m.example, m.pass, '未验证'])
      assert.ok(prompt.includes(value))
  }
})
test('场景中的每一步都有对应方法与可复制的任务', () => {
  assert.ok(scenes.length >= 12)
  assert.equal(new Set(scenes.map((s) => s.id)).size, scenes.length)
  for (const s of scenes) {
    assert.ok(paths[s.icon])
    assert.ok(s.steps.length >= 4)
    const text = plan(s.steps, s.title)
    for (const { method, task } of s.steps) {
      assert.ok(text.includes(method.title))
      assert.ok(text.includes(task))
    }
  }
})
