import paths from './icons.js'
import { categories, levels, methods, byId, methodPrompt, search } from './catalog.js'
import { scenes, plan } from './scenes.js'
import { initPlanner } from './planner.js'
import { scrub } from './recommend.js'

const $ = (s) => document.querySelector(s)
const all = (s) => [...document.querySelectorAll(s)]
const icon = (name, size = 18) =>
  `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const get = (k, f) => {
  try {
    return JSON.parse(localStorage.getItem('atlas:' + k)) ?? f
  } catch {
    return f
  }
}
function save(k, v) {
  try {
    localStorage.setItem('atlas:' + k, JSON.stringify(v))
  } catch {
    notify('浏览器禁止存储，本次修改仅在当前页面有效')
  }
}
const root = document.documentElement
const query = $('#query'),
  dialog = $('#details'),
  filter = $('#filter'),
  options = $('#options')
let page = '',
  category = '',
  level = 0,
  current = 1,
  view = get('view', 'grid') === 'list' ? 'list' : 'grid'
let saved = new Set([get('saved', [])].flat().filter((id) => Object.hasOwn(byId, id)))
let copyText = '',
  toastTimer,
  returnFocus,
  activeScene
const intro = {
  recommend: ['智能测试', '推荐', '描述你的项目或新功能，获取测试清单和可直接使用的 AI 提示词。'],
  library: [
    '测试方法',
    '图鉴',
    `收录 <b>${methods.length}</b> 种测试方法，提供通俗解释、实战示例与 AI 提示词。`,
  ],
  guides: ['场景', '指南', '从你正在做的事出发，按建议顺序逐项检查，或复制整份测试计划。'],
  favorites: ['我的', '收藏', '把常用的测试方法整理成清单，随时复制给 AI。收藏保存在当前浏览器。'],
}
all('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon)))
function themeIcon() {
  const light = root.dataset.theme === 'light'
  const btn = $('#theme')
  btn.innerHTML = icon(light ? 'moon' : 'sun', 20)
  btn.title = '切换到' + (light ? '深色' : '浅色') + '模式'
  btn.setAttribute('aria-label', btn.title)
}
themeIcon()
$('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'
  try {
    localStorage.setItem('atlas:theme', root.dataset.theme)
  } catch {}
  themeIcon()
}
function notify(msg) {
  clearTimeout(toastTimer)
  const t = $('#toast')
  if (dialog.open) dialog.append(t)
  else document.body.append(t)
  t.textContent = msg
  t.classList.add('show')
  toastTimer = setTimeout(() => {
    t.classList.remove('show')
  }, 2300)
}
async function copy(value, success = '已复制 AI 提示词') {
  value = scrub(value)
  try {
    await navigator.clipboard.writeText(value)
  } catch {
    const el = document.createElement('textarea')
    el.className = 'clipboard'
    el.value = value
    ;(dialog.open ? dialog : document.body).append(el)
    el.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {}
    if (!ok) {
      el.className = 'manual-copy'
      el.onblur = () => el.remove()
      el.focus()
      el.select()
      notify('复制受限，已选中文字，请手动复制')
      return
    }
    el.remove()
  }
  notify(success)
}
function counts() {
  $('#saved-count').textContent = saved.size || ''
  if (page === 'favorites')
    $('#hero-actions').innerHTML = saved.size
      ? `<button class="primary" data-plan>${icon('copy', 16)}复制测试清单</button>`
      : `<a class="primary" href="#library">浏览方法库${icon('arrow-right', 16)}</a>`
}
function bookmark(m) {
  const on = saved.has(m.id),
    label = (on ? '取消收藏' : '收藏') + m.title
  return `<button class="icon-button bookmark" data-save="${m.id}" title="${label}" aria-label="${label}" aria-pressed="${on}">${icon('bookmark', 19)}</button>`
}
function changeSaved(id) {
  const m = byId[id]
  if (saved.has(id)) saved.delete(id)
  else saved.add(id)
  counts()
  all('[data-save="' + id + '"]').forEach((el) => {
    const focused = el === document.activeElement
    const parent = el.parentElement
    el.outerHTML = bookmark(m)
    if (focused) parent.querySelector('[data-save]').focus({ preventScroll: true })
  })
  if (page === 'favorites') render()
  notify(saved.has(id) ? '已加入我的收藏' : '已取消收藏')
  save('saved', [...saved])
}
function badge(m) {
  return `<span class="badge tone-${m.tone}">${icon(m.icon, 24)}</span>`
}
function tags(m) {
  return `<div class="tags"><span class="tag">${m.category}</span><span class="level l${m.level}"><i><b></b><b></b><b></b></i>${levels[m.level]}</span></div>`
}
const url = (id) => '#' + page + '/' + id
function card(m) {
  return `<article class="card tone-${m.tone}">
    <div class="card-title">${badge(m)}<div><h3><a href="${url(m.id)}">${m.title}</a></h3><span class="en">${m.en}</span></div></div>
    ${bookmark(m)}
    <p>${m.desc}</p>
    <div class="card-end">${tags(m)}${icon('arrow-right', 18)}</div>
  </article>`
}
function guide(s) {
  return `<article class="card guide tone-${s.tone}">
    <div class="card-title">${badge(s)}<h3><a href="#guides/${s.id}">${s.title}</a></h3></div><p>${s.desc}</p>
    <div class="card-end"><span class="guide-count">${icon('list-checks', 17)}${s.steps.length} 项检查</span>${icon('arrow-right')}</div>
  </article>`
}
function showOptions(on) {
  filter.setAttribute('aria-expanded', String(on))
  options.hidden = !on
}
function buttons(q) {
  const available = search(q)
  $('#categories').innerHTML = [{ key: '', name: '全部方法', icon: 'layout-grid' }, ...categories]
    .map((c) => {
      const count = available.filter(
        (m) => (!c.key || c.key === m.key) && (!level || m.level === level),
      ).length
      return `<button data-cat="${c.key}" aria-pressed="${category === c.key}">${icon(c.icon)}${c.name}<small>${count}</small></button>`
    })
    .join('')
  filter.innerHTML = icon('sliders-horizontal', 16) + levels[level] + icon('chevron-down', 14)
  filter.classList.toggle('filtered', !!level)
  options.innerHTML = levels
    .map(
      (name, i) =>
        `<button data-level="${i}" aria-pressed="${i === level}">${name}${i === level ? icon('check', 16) : ''}</button>`,
    )
    .join('')
  $('#clear').hidden = !q
  $('kbd').hidden = !!q
  return available
}
function render() {
  if (page === 'recommend') return
  const perPage = page === 'library' ? 8 : 12
  const q = query.value.trim()
  const lib = page === 'library',
    guides = page === 'guides'
  const entries = lib
    ? buttons(q).filter((m) => (!category || m.key === category) && (!level || m.level === level))
    : guides
      ? scenes
      : [...saved].reverse().map((id) => byId[id])
  const name = lib
    ? q
      ? '搜索结果'
      : categories.find((c) => c.key === category)?.name || '全部方法'
    : guides
      ? '开发场景'
      : '已收藏方法'
  $('#results-title').innerHTML = `${name}<span>${entries.length}</span>`
  const max = Math.max(1, Math.ceil(entries.length / perPage))
  current = Math.min(current, max)
  all('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)))
  $('#results').className = view
  $('#results').innerHTML =
    entries
      .slice((current - 1) * perPage, current * perPage)
      .map(guides ? guide : card)
      .join('') ||
    `<div class="empty">${icon(lib ? 'search' : 'bookmark', 32)}
     <h3>${lib ? '没有匹配的方法' : '还没有收藏的方法'}</h3>
     <p>${lib ? '试试更短的关键词，或清除分类和难度筛选。' : '点击方法卡片右上角的书签，就能在这里找到它。'}</p>
     ${lib ? '<button data-reset>清除搜索与筛选</button>' : '<a href="#library">去方法库看看</a>'}</div>`
  const numbers = Array.from({ length: max }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === max || Math.abs(current - n) <= 1,
  )
  const turn = (n, txt, label, extra = '') =>
    `<button data-turn="${n}" aria-label="${label}" ${extra}>${txt}</button>`
  $('#pager').innerHTML =
    max <= 1
      ? ''
      : turn(current - 1, icon('chevron-left'), '上一页', current === 1 ? 'disabled' : '') +
        numbers
          .map(
            (n, i) =>
              (i && n - numbers[i - 1] > 1 ? '<span>…</span>' : '') +
              turn(n, n, '第 ' + n + ' 页', n === current ? 'aria-current="page"' : ''),
          )
          .join('') +
        turn(current + 1, icon('chevron-right'), '下一页', current === max ? 'disabled' : '')
}
function reset() {
  category = ''
  level = 0
  current = 1
  query.value = ''
}
function setPage(next) {
  page = next
  reset()
  document.body.dataset.page = page
  $('.skip').href = page === 'recommend' ? '#project' : '#catalog'
  all('[data-page]')
    .filter((el) => el.tagName === 'A')
    .forEach((a) => {
      if (a.dataset.page === page) a.setAttribute('aria-current', 'page')
      else a.removeAttribute('aria-current')
    })
  const [start, end, description] = intro[page]
  $('#title').innerHTML = start + '<span>' + end + '</span>'
  $('#intro').innerHTML = description
  $('#hero-actions').innerHTML =
    page === 'guides'
      ? '<a class="subtle" href="#library">' + icon('book-open') + '浏览全部测试方法</a>'
      : ''
  counts()
  showOptions(false)
  render()
  window.scrollTo(0, 0)
}
query.oninput = () => {
  current = 1
  category = ''
  render()
}
query.onkeydown = (e) => {
  if (e.key === 'Enter') {
    query.blur()
    toCatalog()
  }
  if (e.key === 'Escape' && !query.value) query.blur()
}
$('#clear').onclick = () => {
  query.value = ''
  query.oninput()
  query.focus()
}
filter.onclick = () => showOptions(options.hidden)
function toCatalog() {
  $('#catalog').focus({ preventScroll: true })
  $('#catalog').scrollIntoView({ block: 'start' })
}
function refs() {
  const sources = [
    [
      'ISTQB · 测试基础与用例设计',
      'https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/',
    ],
    ['Playwright · 浏览器测试实践', 'https://playwright.dev/docs/best-practices'],
    ['Pact · 接口契约', 'https://docs.pact.io/'],
    ['Grafana k6 · 负载测试类型', 'https://grafana.com/docs/k6/latest/testing-guides/test-types/'],
    ['W3C WAI · 无障碍评估', 'https://www.w3.org/WAI/test-evaluate/'],
    ['W3C WCAG · 文本对比度', 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html'],
    ['web.dev · 网页核心指标', 'https://web.dev/articles/vitals'],
    [
      'OWASP ASVS · 应用安全验证',
      'https://owasp.org/www-project-application-security-verification-standard/',
    ],
    ['Google SRE · 可靠性测试', 'https://sre.google/sre-book/testing-reliability/'],
    ['OpenAI · 模型评测实践', 'https://developers.openai.com/api/docs/guides/evaluation-best-practices'],
  ]
  return `<h2 id="dialog-title">资料与说明</h2><p>TestAtlas 面向软件开发和 Vibe Coding，按主要用途收录测试层级、方法、检查项和工程实践。分类与难度用于导航，同一方法也可能适合多个场景。</p>
  <p>智能推荐在浏览器中按关键词和场景规则匹配，可能漏掉隐含需求，勾选前请核对项目范围。示例阈值请按项目需求调整。本站不会上传项目描述、执行测试或发送提示词给 AI。请勿填写密码或密钥。收藏与偏好仅存于当前浏览器。</p><h3>延伸阅读</h3>
  ${sources.map(([label, href]) => `<a class="source" href="${href}" target="_blank" rel="noopener noreferrer">${label}${icon('arrow-up-right', 16)}</a>`).join('')}
  <p>图标 <a href="./lucide-LICENSE.txt">Lucide</a> · 西文字体 <a href="./inter-LICENSE.txt">Inter</a></p>`
}
function methodDetails(m) {
  copyText = methodPrompt(m)
  const tip = categories.find((c) => c.key === m.key).tip
  return `<div class="detail-title">${badge(m)}<div><h2 id="dialog-title">${m.title}</h2><span class="en">${m.en}</span></div></div>
    ${tags(m)}<p class="description">${m.desc}</p>
    <h3>实战示例</h3>
    <div class="example"><div><strong>${icon('mouse-pointer-click', 16)}怎么测</strong><p>${m.example}</p></div>
    <div><strong>${icon('circle-check', 16)}怎样算通过</strong><p>${m.pass}</p></div></div>
    <p class="tip">${icon('lightbulb', 17)}${tip}</p>
    <div class="tools"><strong>常用工具</strong>${m.tools
      .split('、')
      .map((t) => '<span>' + esc(t) + '</span>')
      .join('')}</div>
    <h3>${icon('sparkles', 19)}AI 提示词</h3>
    <input id="scope" placeholder="想测什么功能？例如购物车满减（选填）" aria-label="自定义测试范围" maxlength="160">
    <details><summary>预览完整提示词</summary><p id="preview">${esc(copyText)}</p></details>`
}
function sceneDetails(s) {
  copyText = plan(s.steps, s.title)
  return `<div class="detail-title">${badge(s)}<h2 id="dialog-title">${s.title}</h2></div><p class="description">${s.desc}</p><h3>建议测试顺序</h3>
  ${s.steps.map(({ method: m, task }, i) => `<a class="step" href="#guides/${s.id}/${m.id}"><span>0${i + 1}</span><div><strong>${m.title}</strong><p>${task}</p></div>${icon('chevron-right')}</a>`).join('')}`
}
function closeDialog() {
  if (dialog.open) {
    dialog.close()
    if (dialog.contains($('#toast'))) document.body.append($('#toast'))
    dialog.replaceChildren()
    copyText = ''
  }
  root.classList.remove('locked')
  if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true })
}
function showDialog(body, m, scene, back = false) {
  if (!dialog.open) returnFocus = document.activeElement
  if (dialog.contains($('#toast'))) document.body.append($('#toast'))
  dialog.innerHTML = `<div class="dialog-bar">
    ${back ? `<a class="back" href="#guides/${activeScene.id}">${icon('arrow-left', 16)}场景指南</a>` : `<span>${m ? '测试方法' : scene ? '场景指南' : 'TestAtlas'}</span>`}
    <button class="icon-button" data-close title="关闭" aria-label="关闭" autofocus>${icon('x', 21)}</button>
    </div><div class="dialog-content">${body}</div>
    ${
      m || scene
        ? `<div class="dialog-foot">
      ${m ? bookmark(m) : ''}<button aria-label="复制链接" title="复制链接" class="icon-button" data-link>${icon('link-2', 20)}</button>
      <button class="primary" data-copy>${icon('copy', 17)}${m ? '复制 AI 提示词' : '复制测试计划'}</button>
    </div>`
        : ''
    }`
  if (m)
    $('#scope').oninput = (e) => {
      copyText = methodPrompt(m, e.target.value)
      $('#preview').textContent = copyText
    }
  root.classList.add('locked')
  if (!dialog.open) dialog.showModal()
  dialog.querySelector('[data-close]').focus({ preventScroll: true })
}
function router() {
  let [next, id, sub] = location.hash.slice(1).split('/')
  if (!Object.hasOwn(intro, next)) next = 'recommend'
  if (next !== page) setPage(next)
  document.title = intro[next].slice(0, 2).join('') + ' · TestAtlas'
  activeScene = next === 'guides' && scenes.find((s) => s.id === id)
  const key = activeScene ? sub : id
  const m = Object.hasOwn(byId, key) && byId[key]
  if (m) {
    document.title = m.title + ' · TestAtlas'
    showDialog(methodDetails(m), m, false, !!activeScene)
  } else if (activeScene) {
    document.title = activeScene.title + ' · TestAtlas'
    showDialog(sceneDetails(activeScene), null, true)
  } else if (id === 'about') showDialog(refs())
  else closeDialog()
}
function dismiss() {
  if (history.state?.atlasDepth) history.go(-history.state.atlasDepth)
  else {
    history.replaceState(null, '', '#' + page)
    router()
  }
}
function navigate(hash) {
  const depth = hash.includes('/') ? (history.state?.atlasDepth || 0) + 1 : 0
  history.pushState({ atlasDepth: depth }, '', hash)
  router()
}
dialog.oncancel = (e) => {
  e.preventDefault()
  dismiss()
}
dialog.onclick = (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss()
  }
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('.filter')) showOptions(false)
  const el = e.target.closest('button,a')
  if (!el) return
  const d = el.dataset
  const hash = el.getAttribute('href')
  if (el.classList.contains('skip')) {
    e.preventDefault()
    $(hash).focus()
    return
  }
  if (hash?.startsWith('#') && hash !== '#catalog' && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
    e.preventDefault()
    if (el.classList.contains('back') && history.state?.atlasDepth > 1) {
      history.back()
      return
    }
    if (hash === '#' + page && !dialog.open) {
      setPage(page)
      return
    }
    navigate(hash)
  } else if (el.closest('.hot')) {
    reset()
    query.value = el.textContent
    render()
    query.focus({ preventScroll: true })
  } else if ('cat' in d) {
    category = d.cat
    current = 1
    render()
    const active = $('[data-cat="' + category + '"]')
    active.focus({ preventScroll: true })
    if (matchMedia('(max-width: 960px)').matches)
      active.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    if ($('.toolbar').getBoundingClientRect().top < 0) toCatalog()
  } else if ('level' in d) {
    level = Number(d.level)
    current = 1
    showOptions(false)
    render()
    filter.focus()
  } else if (d.view) {
    view = d.view
    save('view', view)
    render()
  } else if (d.turn) {
    current = Number(d.turn)
    render()
    toCatalog()
  } else if (d.save) changeSaved(d.save)
  else if ('plan' in d)
    copy(
      plan(
        [...saved].reverse().map((id) => ({ method: byId[id] })),
        '我的收藏',
      ),
      '已复制测试清单',
    )
  else if ('link' in d) copy(location.href, '已复制链接')
  else if ('copy' in d) copy(copyText, $('#scope') ? '已复制 AI 提示词' : '已复制测试计划')
  else if ('reset' in d) {
    reset()
    render()
    query.focus()
  } else if ('close' in d) dismiss()
  else if (el.id === 'references') navigate(url('about'))
})
document.addEventListener('keydown', (e) => {
  if (dialog.open) return
  if (e.key === 'Escape' && !options.hidden) {
    showOptions(false)
    filter.focus()
  }
  if (
    e.key === '/' &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !e.target.closest('input,textarea,[contenteditable]')
  ) {
    e.preventDefault()
    if (page !== 'library') navigate('#library')
    query.focus()
    query.select()
  }
})
$('#top').onclick = () => window.scrollTo(0, 0)
window.addEventListener(
  'scroll',
  () => {
    $('#top').hidden = window.scrollY < 600
  },
  { passive: true },
)
window.addEventListener('popstate', router)
window.addEventListener('storage', (e) => {
  if (e.key === 'atlas:saved') {
    saved = new Set([get('saved', [])].flat().filter((id) => Object.hasOwn(byId, id)))
    counts()
    render()
    if (dialog.open) router()
  }
})
initPlanner({ icon, copy, notify })
router()
