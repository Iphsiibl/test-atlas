# TestAtlas 维护指南

## 本地运行

使用 Node.js 22 或更新版本。静态站点的运行和内容测试无需安装依赖。

```sh
npm start
npm test
```

打开 [本地预览](http://127.0.0.1:4173/test-atlas/)。直接双击 HTML 时，部分浏览器会限制模块加载。

浏览器回归测试使用 Python 3、Playwright 与本机 Edge。其他浏览器可通过环境变量 `BROWSER_CHANNEL` 指定已安装的 Chromium 渠道。测试脚本自带临时本地服务器，模拟剪贴板写入以保留原有内容。

```sh
python -m pip install playwright
python tests/browser.py
python tests/browser.py --live
```

## 维护与发布

- 在 `docs/data/` 中按现有字段顺序新增条目，保持英文标识唯一且稳定，让已分享的链接继续有效。
- `docs/catalog.js` 负责分类、搜索和提示词，`docs/scenes.js` 定义场景步骤。
- `docs/data/rules.js` 和 `docs/data/technical.js` 定义场景关键词、三个优先级的方法编号和具体检查动作。关键词用空格分隔，`~` 匹配可选的英文分隔符。
- `docs/recommend.js` 在浏览器中匹配规则、合并重复项、调整优先级并生成提示词。`docs/planner.js` 和 `docs/planner.css` 负责展示与勾选。不要在静态文件或构建产物中放入 API 密钥。
- 修改网站后可运行 `python tools/overview.py` 重新渲染 README 插图和截图。图解源文件为 `tools/overview.html`，仅用于仓库展示。
- `docs/app.js` 负责交互与链接，`docs/style.css` 负责布局与主题。图标和字体均由本站提供。
- 修改图标集合后运行 `npm ci` 和 `npm run icons`，再运行测试并提交生成物。第三方素材许可见 [Lucide](./docs/lucide-LICENSE.txt) 与 [Inter](./docs/inter-LICENSE.txt)。
- GitHub Pages 从 `main` 分支的 `/docs` 发布。无需后端服务、密钥或构建步骤。
