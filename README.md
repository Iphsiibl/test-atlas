# TestAtlas · 测试方法图鉴

[打开网站](https://iphsiibl.github.io/test-atlas/) · [按场景选测试](https://iphsiibl.github.io/test-atlas/#guides) · [反馈建议](https://github.com/Iphsiibl/test-atlas/issues)

TestAtlas 是面向软件开发与 Vibe Coding 的中文测试参考站。收录 **12 类、200 条测试方法与工程检查项**，以及 **12 份场景指南**。每条都有通俗解释、具体操作、通过条件、可选工具和可复制的 AI 提示词。

[![TestAtlas 首页预览](./preview.png)](https://iphsiibl.github.io/test-atlas/)

## 从手头的问题开始

- [AI 刚写完一个功能](https://iphsiibl.github.io/test-atlas/#guides/vibe)　先核对改动，再验证能否从干净环境启动，最后确认测试真的能拦住错误。
- [支付按钮点了两次](https://iphsiibl.github.io/test-atlas/#library/idempotency)　检查同一笔交易是否只记一次账。
- [第一次发布网站](https://iphsiibl.github.io/test-atlas/#guides/release)　检查构建、路径、链接和主要操作。
- [上线 AI 知识库助手](https://iphsiibl.github.io/test-atlas/#guides/chat)　检查证据召回、回答依据、信息不足时的处理与多轮上下文。

按 `/` 聚焦搜索。可输入中文名称、英文名、常用缩写、工具或场景关键词。用卡片右上角的书签收藏方法，在「我的收藏」复制整份测试清单。详情里可填入项目功能名，再复制定制的提示词。

搜索、提示词生成、收藏和偏好设置都在浏览器内完成。清除站点数据会移除收藏。本站不调用模型或自动执行测试。实际运行前请核对项目要求、工具权限和测试环境。

## 内容范围

功能测试、接口与服务、界面与体验、性能测试、安全与隐私、兼容性测试、稳定与恢复、数据与存储、用例设计、代码质量、发布与运维、AI 与大模型。

分类按主要用途组织，涉及测试层级、技术、检查项和相关工程实践。示例中的业务数字与测试门槛应按项目需求调整。[资料与说明](https://iphsiibl.github.io/test-atlas/#library/about) 包含 ISTQB、W3C、Playwright、Grafana k6、Google SRE 等参考资料。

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
- `docs/app.js` 负责交互与链接，`docs/style.css` 负责布局与主题。图标和字体均由本站提供。
- 修改图标集合后运行 `npm ci` 和 `npm run icons`，再运行测试并提交生成物。第三方素材许可见 [Lucide](./docs/lucide-LICENSE.txt) 与 [Inter](./docs/inter-LICENSE.txt)。
- GitHub Pages 从 `main` 分支的 `/docs` 发布。无需后端服务、密钥或构建步骤。
