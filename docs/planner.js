import { byId, search } from './catalog.js'
import { recommend, priorities, buildPrompt, suggested, manualRow, scrub } from './recommend.js'

const examples = [
  ['shopping-cart', '商城支付', '我用 Next.js 做了一个商城，新增了微信支付、购物车和优惠券，准备上线。'],
  ['fingerprint', '账号登录', '我给微信小程序加了手机号和验证码登录，支持退出后切换账号。'],
  ['brain-circuit', 'AI 知识库', '我做了一个 RAG 知识库助手，支持多轮问答、引用来源和流式输出。'],
]
const $ = (s) => document.querySelector(s)
export function initPlanner({ icon, copy, notify }) {
  const field = $('#project'),
    help = $('#input-help'),
    panel = $('#suggestions'),
    samples = $('#samples')
  let result = null,
    selected = new Set()
  samples.innerHTML = `<div class="sample-heading"><h2>试试这些场景</h2><a href="#guides">更多场景指南 ${icon('arrow-right', 16)}</a></div>
    <div class="sample-grid">${examples
      .map(
        ([symbol, title, text], i) => `
      <button class="sample tone-${i}" data-sample="${i}">
        <span class="sample-name"><span class="badge">${icon(symbol, 22)}</span>${title}${icon('arrow-up-right', 18)}</span>
        <span>${text}</span>
      </button>`,
      )
      .join('')}</div>`
  function clearResults() {
    result = null
    selected.clear()
    samples.hidden = false
    panel.hidden = true
    panel.replaceChildren()
    document.body.classList.remove('has-recommendations')
  }
  function edit() {
    const cleaned = scrub(field.value)
    const sensitive = cleaned !== field.value
    if (sensitive) field.value = cleaned
    $('#erase').hidden = !field.value
    help.textContent = sensitive
      ? '已隐藏疑似凭据，请勿填写真实密钥或密码。'
      : field.value.length > 1800
        ? field.value.length + ' / 2000 字'
        : ''
    if (result && result.description !== field.value.trim()) clearResults()
  }
  field.addEventListener('input', edit)
  field.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.isComposing) {
      e.preventDefault()
      generate()
    }
  })
  $('#erase').onclick = () => {
    field.value = ''
    edit()
    field.focus()
  }
  $('#generate').onclick = generate
  samples.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sample]')
    if (btn) {
      field.value = examples[btn.dataset.sample][2]
      edit()
      generate()
    }
  })

  function testRow(row) {
    const { method: m, sources, task } = row
    return `<div class="test-row">
      <label><input type="checkbox" data-test="${m.id}" aria-label="${m.title}" ${selected.has(m.id) ? 'checked' : ''}>
        <span class="row-text"><span class="row-head"><strong>${m.title}</strong><small>${sources.slice(0, 2).join(' · ')}</small></span>
        <span>${task}</span></span></label>
      <a href="#recommend/${m.id}" title="了解${m.title}" aria-label="了解${m.title}">${icon('book-open', 18)}</a>
      </div>`
  }
  function drawRows() {
    $('#checklist').innerHTML = priorities
      .map((title, i) => {
        const rows = result.rows.filter((r) => r.level === i)
        if (!rows.length) return ''
        const expanded = i !== 2
        return `<section class="tier tier-${i}"><h3>
        <button data-fold="${i}" aria-controls="group-${i}" aria-expanded="${expanded}">${title}<small>${rows.length}</small>${icon('chevron-down', 16)}</button>
        <button data-group="${i}"></button></h3>
        <div id="group-${i}" ${expanded ? '' : 'hidden'}>${rows.map(testRow).join('')}</div></section>`
      })
      .join('')
  }
  function update() {
    for (const input of panel.querySelectorAll('[data-test]'))
      input.checked = selected.has(input.dataset.test)
    for (const btn of panel.querySelectorAll('[data-group]')) {
      const tier = result.rows.filter((r) => r.level === Number(btn.dataset.group))
      btn.textContent = tier.every((r) => selected.has(r.method.id)) ? '取消本组' : '全选本组'
    }
    $('#picked').textContent = selected.size
    $('#total').textContent = result.rows.length
    $('#copy-plan').disabled = $('#preview-plan').disabled = !selected.size
    $('#prompt-ready').textContent = selected.size
      ? '将项目描述与所选测试整理成一份提示词。'
      : '请至少勾选一项测试。'
    $('#matched-count').textContent = result.rows.filter((r) => r.level !== 3).length
  }
  function manualSearch() {
    const q = $('#extra-query').value.trim()
    const available = search(q).filter((m) => !result.rows.some((r) => r.method === m))
    $('#more-methods').innerHTML =
      available
        .slice(0, 5)
        .map((m) => `<button data-add="${m.id}">${m.title}${icon('check', 15)}</button>`)
        .join('') || '<p>没有可添加的匹配项，请换一个关键词或查看现有清单。</p>'
  }
  function generate() {
    edit()
    if (!field.value.trim() || !field.value.replaceAll('[已隐藏凭据]', '').trim()) {
      help.textContent = '请描述一下项目或刚改的功能，例如“帮博客加了评论”。'
      field.focus()
      return
    }
    if (!result) {
      result = recommend(field.value)
      selected = suggested(result.rows)
      panel.innerHTML = `
      <div class="rec-intro">
        <div><h2 tabindex="-1" id="rec-title">推荐测试清单 <span id="matched-count"></span></h2>
        <button data-edit>${icon('arrow-up', 16)}修改描述</button></div>
        <p>${
          result.basic
            ? '暂未匹配到具体场景，先列出通用检查。补充实际操作或技术栈可缩小范围。'
            : '根据' +
              (result.signals.length
                ? result.signals.slice(0, 5).join('、') + (result.signals.length > 5 ? '等场景' : '')
                : '指定的方法') +
              '推荐，可按实际情况调整。'
        }</p>
        ${result.stack.length ? `<div class="stack-tags">${result.stack.map((n) => '<span>' + n + '</span>').join('')}</div>` : ''}
      </div>
      <div class="rec-layout"><div>
        <div class="pick-actions">
          <button data-pick="suggested">默认推荐</button>
          <button data-pick="first">仅优先项</button>
          <button data-pick="all">全选</button>
          <button data-extras class="mobile-extra">补充</button>
          <button data-pick="none">清空选择</button>
        </div>
        <div id="checklist"></div>
        <details id="add-more">
          <summary>${icon('search', 17)}从方法库补充测试 ${icon('chevron-down', 16)}</summary>
          <input type="search" autocomplete="off" id="extra-query" placeholder="搜索其他方法，如跨浏览器测试" aria-label="添加测试方法">
          <div id="more-methods"></div>
        </details>
      </div>
      <div class="copy-aside">
        <h3>${icon('sparkles')}AI 测试提示词</h3>
        <div class="picked-total" aria-live="polite">已选 <b id="picked"></b> / <span id="total"></span> 项</div>
        <p id="prompt-ready"></p>
        <button class="primary" id="copy-plan">${icon('copy', 17)}生成并复制 AI 提示词</button>
        <button id="preview-plan">预览提示词</button>
        <button data-extras>补充其他测试</button>
      </div></div>
      <dialog id="prompt-panel" aria-labelledby="prompt-heading">
        <div class="dialog-bar"><h2 id="prompt-heading">AI 测试提示词</h2><button class="icon-button" aria-label="关闭预览" data-hide>${icon('x')}</button></div>
        <pre tabindex="0"></pre>
        <div class="dialog-foot"><button class="primary" id="copy-preview">${icon('copy', 16)}复制 AI 提示词</button></div>
      </dialog>`
      panel.hidden = false
      samples.hidden = true
      document.body.classList.add('has-recommendations')
      $('#extra-query').oninput = manualSearch
      $('#add-more').ontoggle = () => {
        if ($('#add-more')?.open) manualSearch()
      }
      $('#prompt-panel').onclose = () => document.documentElement.classList.remove('locked')
      drawRows()
      update()
    }
    $('#rec-title').focus({ preventScroll: true })
    panel.scrollIntoView({ block: 'start' })
  }
  panel.addEventListener('change', (e) => {
    const id = e.target.dataset.test
    if (!id) return
    if (e.target.checked) selected.add(id)
    else selected.delete(id)
    update()
  })
  panel.addEventListener('click', (e) => {
    const btn = e.target.closest('button')
    if (!btn) return
    const d = btn.dataset
    if ('edit' in d) {
      field.focus()
      field.scrollIntoView({ block: 'center' })
    } else if (d.pick) {
      selected =
        d.pick === 'suggested'
          ? suggested(result.rows)
          : new Set(
              result.rows
                .filter((r) => d.pick === 'all' || (d.pick === 'first' && r.level === 0))
                .map((r) => r.method.id),
            )
      update()
    } else if ('fold' in d) {
      const group = $('#group-' + d.fold)
      group.hidden = !group.hidden
      btn.setAttribute('aria-expanded', String(!group.hidden))
    } else if ('group' in d) {
      const rows = result.rows.filter((r) => r.level === Number(d.group))
      const toggle = rows.every((r) => selected.has(r.method.id)) ? 'delete' : 'add'
      for (const r of rows) selected[toggle](r.method.id)
      update()
    } else if ('extras' in d) {
      $('#add-more').open = true
      $('#extra-query').focus()
      $('#add-more').scrollIntoView({ block: 'center' })
    } else if (d.add) {
      result.rows.push(manualRow(byId[d.add]))
      selected.add(d.add)
      drawRows()
      update()
      manualSearch()
      notify('已勾选' + byId[d.add].title)
      $('#extra-query').focus({ preventScroll: true })
    } else if (btn.id === 'preview-plan') {
      $('#prompt-panel pre').textContent = buildPrompt(result, selected)
      document.documentElement.classList.add('locked')
      $('#prompt-panel').showModal()
      $('#prompt-panel pre').scrollTop = 0
    } else if ('hide' in d) $('#prompt-panel').close()
    else if (btn.id === 'copy-plan' || btn.id === 'copy-preview') {
      if ($('#prompt-panel').open) $('#prompt-panel').close()
      copy(buildPrompt(result, selected), '已复制 ' + selected.size + ' 项测试的 AI 提示词')
    }
  })
}
