export const serviceRules = `
全栈应用|全栈 fullstack full~stack|e2e integration|api database|observe|从界面提交后重新进入，核对请求、服务结果与持久化状态一致。
服务端框架|springboot spring~boot nest.js koa laravel asp.net rails gin~gonic go~fiber|integration api|config unit|health|用项目实际路由和隔离存储跑一轮请求，确认请求校验、处理和持久化结果一致。
前端框架|vue3 vue2 vue.js react.js reactjs sveltekit vitepress tailwindcss|component build|responsive browser|bundle|挂载变更组件并更新数据，核对交互、重渲染和卸载后的状态。
批量脚本|脚本 批量重命名 文件整理 自动化工具 数据转换 command~line python~script|functional negative|idempotency platform|recovery|在临时目录放入固定输入，运行并核对输出内容、数量和退出状态。|准备空目录、重名文件和无效参数，核对错误可定位、原件不受损。
工具链与打包|打包 构建 构建工具 编译器 bundler webpack rollup vite~plugin|build config|platform static|bundle|从干净环境按说明安装、构建和启动，核对产物的导入路径及运行目标。
增量更新|增量更新 差量同步 同步工具 双向同步 自动同步 云同步|fresh sync|race recovery|offline|基于同一时间戳新增和修改，再中断重试，核对没有缺项、重复或静默覆盖。
公网资源|自定义域名 域名绑定 https tls 证书配置 静态资源 外链 图床|transport link|deploy browser|cache|在自有预览站点核对域名和资源加载，检查是否仍有不安全的资源引用。
数据备份|自动备份 恢复备份 数据还原 备份恢复 导入备份 数据备份|backup integrity|migration recovery|roundtrip|在全新隔离目录还原副本，逐个核对文件、关联数据和最近的变更。
后端接口|接口 后端 服务端 接口服务 api rest restful fastapi django flask express spring nestjs gin swagger openapi axios|api integration|schema negative|contract performance|用有效、缺字段和不存在的测试数据核对响应、状态以及实际产生的记录。|从调用方到测试服务走完一次往返，核对写入值能原样读出。
前后端联调|联调 对接服务 字段变更 接口变更 接口升级 接口版本 契约 兼容旧版 api~version|contract version|schema integration|mock|从实际调用方提取必需字段、类型和可空规则，用新服务验证旧请求。
GraphQL|graphql apollo|graphql schema|contract access|performance|只取部分字段，再模拟一个字段读取失败，核对数据与错误路径。
远程调用|grpc rpc protobuf 远程调用|rpc contract|timeout version|retry|用新旧消息分别调用模拟服务，核对字段兼容、超时和错误语义。
外部集成|第三方 外部接口 开放平台 插件接入 sdk接入 对接平台 集成服务 third~party|mock integration|timeout retry|contract|为外部调用模拟正常、空值、超时与暂时失败，检查业务状态和重试提示。
异步回调|回调 事件通知 webhook callback|webhook idempotency|retry contract|observe|用模拟事件覆盖延迟、乱序和重复投递，核对业务最终状态。
异步任务|异步 后台任务 任务队列 延迟任务 async celery worker|async retry|idempotency recovery|observe|覆盖排队、执行、成功、失败和取消，不能在任务完成前显示成功。
消息队列|消息队列 消息中间件 事件驱动 消息消费 kafka queue mq rabbitmq pulsar|queue idempotency|retry backpressure|restart|在测试队列暂停消费、恢复并重放消息，核对不丢不重。
定时调度|定时 周期任务 每日执行 每天自动 scheduler cron crontab|schedule time|idempotency timezone|alert|模拟跨过触发时刻并重启调度器，核对补跑规则与防重复执行。
缓存|缓存 缓存失效 redis memcached cache cdn|cache sync|time concurrency|performance|先读入旧结果，再更新源数据，核对各入口在约定时间内返回新值。
限流配额|限流 限额 配额 调用次数 频率限制 rate~limit quota|ratelimit boundary|time concurrency|degrade|用本地极小额度验证上限、拒绝提示和下个窗口的恢复。
重复操作|重复提交 重复下单 重复扣款 连点 双击 幂等 重复点击 防抖 idempotent|idempotency concurrency|loading retry|race|在隔离环境重复提交同一操作，检查只产生一条业务结果。
数据库|数据库 数据表 增删改查 持久化 sql sqlite mysql postgresql postgres mongodb supabase prisma firestore 数据库读写 crud|database integrity|transaction integration|isolation backup|在临时库逐项增删改查，重新连接后确认数据、约束与关联记录仍正确。
数据迁移|迁移 改表 表结构 旧数据 升级数据库 字段迁移 migration schema变更|migration backup rollback|integrity differential|volume|从含空值和历史特例的副本演练迁移，核对总数与关键字段。|先还原副本并验证可读，再演练升级，禁止更改生产数据。
事务一致性|事务 一致性 原子性 数据冲突 行锁 悲观锁 乐观锁 锁冲突 transaction|transaction isolation|concurrency integrity|sync|在测试库模拟多步写入中途失败，确认全部回退且原记录可读。
数据处理|数据处理 数据同步 数据管道 数据仓库 数据清洗 数仓 数据分析 爬虫 采集 数据集 etl spark pandas airflow|quality etl|fresh batch|volume|注入重复、缺失与过期的合成样本，检查坏数据可定位且统计准确。
批量任务|批量 批处理 批次 batch|batch idempotency|volume recovery|performance|把坏记录混入批次，核对成功与失败数，修正后只重跑失败项。
文件与编码|解析器 解析文件 编码转换 序列化 格式转换 编解码 文件转换 parser xml serializer|roundtrip negative|fuzz property|differential|对特殊字符、长编号、换行和空值反复转换，逐项核对信息保留。
命令行|命令行 终端工具 脚本工具 命令工具 自动化脚本 cli shell bash powershell argparse|functional negative|platform integration|parameter|用临时目录运行帮助、正常任务与取消操作，核对退出码、输出和生成文件。|试缺失参数、不存在路径和带空格文件名，错误应可读且原文件不变。
工具库与算法|算法 排序算法 数学 运算 数值计算 函数库 工具库 代码库 组件库 开源库 npm包 python包 sdk library algorithm|unit boundary|property benchmark|metamorphic differential|准备独立手算样例，核对输出和输入是否被意外修改。
浏览器自动化|浏览器自动化 自动化测试 测试脚本 测试框架 playwright cypress selenium webdriver|automation flaky|assertion coverage|mutation|在独立数据上连续运行，用故意错误的样本确认能报出真实失败。
`
export const deliveryRules = `
完整系统|跨模块 多模块 全流程 多系统 全链路 系统测试 业务流程 跨端|system scenario|integration graybox|e2e|串联不同角色与模块，用同一批模拟记录核对每一步状态和最终业务结果。
快速验证|快速检查 小改动 小修改 热修 补丁 小修 快速验证 冒烟 mvp|smoke happy|sanity checklist|manual|先启动最小版本，尝试核心入口与最重要的一次操作，再核对结果。
交付风险|重要变更 核心业务 风险 时间紧 赶工 赶时间 紧急|risk checklist|regression smoke|manual|按用户损失和变更范围排列风险，列明优先路径和来不及验证的项目。
文本与文案|文案 提示语修改 改字 错别字 按钮文字 错误提示|copy manual|visual usability|i18n|将按钮名称、确认提示和执行结果逐项对照，保证用户能判断下一步。
代码规范|代码质量 静态检查 代码审查 代码评审 代码规范 依赖升级 lint eslint typescript ts|static type|review build|architecture|运行项目已有静态规则，重点核对这次变更引入的告警。
需求验收|用户故事 产品需求 验收标准 行为驱动 bdd gherkin|bdd blackbox|acceptance scenario|checklist|按给定条件、用户动作和可见结果编写例子，先跟需求对齐再验证。
逻辑分支|复杂判断 决策逻辑 逻辑分支 复杂条件 复杂逻辑 条件覆盖 白盒 白盒测试|branch condition|whitebox decision|mcdc|列出每个可达出口，分别核对返回值与实际写入动作。
测试先行|测试先行 测试驱动 tdd|tdd unit|assertion regression|mutation|先运行一条由需求定义的独立用例，记录预期失败原因，已有实现则核对结果。
新增功能|刚加 上新 新增 新做 增加 刚写 添加 新开发 新功能 刚开发 刚接入 实现了 加了 new~feature|acceptance regression|negative unit|exploratory|依据这次新增需求，分别列出正常、异常和取消操作的预期结果并验证。|先找出共享数据和相邻功能，再跑它们原有的用例。
修复缺陷|修复 修bug 修了 修好 解决了 修正 修复了 崩了 报错 故障 缺陷 bug fix hotfix|retest regression|unit boundary|errorguess|按原始环境与步骤复现，保留修复前失败、修复后通过的对照证据。|补一条稳定复现用例，再跑共享逻辑和相邻路径。
代码重构|重构 重写 替换实现 改架构 拆分模块 重做 refactor rewrite|characterization differential regression|integration unit|benchmark architecture|先在旧版记录需保留的行为与历史特例，已知错误另列。|将相同样本交给新旧实现，逐项核对差异是否来自预期变更。
版本升级|升级 更新依赖 换框架 换版本 版本更新 依赖更新 upgrade|regression build|version sca|rollback|在相同样本上重跑原有行为，核对配置、存量数据和依赖兼容性。
AI 编程|ai写 ai开发 ai做 ai生成 ai帮 ai编程 ai辅助 ai~写 ai~coding 人工智能写 vibe~coding cursor codex copilot claude~code windsurf trae lovable bolt.new|codegen assertion|review build|mutation|从需求独立写验收例子，确认功能真的可运行，没有用假数据代替实现。|用临时错误结果验证测试会失败，禁止修改原验收标准求通过。
发布上线|上线 上线前 发布 部署 发版 投产 正式环境 生产环境 deploy release launch go~live github~pages vercel netlify|smoke deploy build|regression config|rollback observe|在预发布环境按新用户路径完成核心任务，先排除白屏、资源缺失和启动失败。|核对预览环境的版本、配置、入口和跳转，确认运行的是本次产物。
流水线|持续集成 流水线 自动部署 持续交付 ci/cd ci github~actions gitlab~ci jenkins|ci build|config smoke|rollback|在无发布权限的演练分支设计失败用例，核对检查失败会阻止后续发布。
运维服务|微服务 容器 集群 网关 负载均衡 容器化 服务治理 分布式 docker k8s kubernetes nginx serverless microservice|health integration|observe timeout restart|circuit failover|在测试环境区分存活和就绪，依赖尚未启动时不能接收实际任务。
灰度发布|灰度 金丝雀 功能开关 特性开关 canary feature~flag|flag canary|rollback observe|alert|比较开关内外两组的可见功能，关闭后验证旧流程仍可继续。
数据埋点|埋点 统计事件 点击统计 用户行为 分析事件 analytics tracking|analytics privacy|functional|ab|用测试接收器核对事件顺序、去重和同意状态，不连接真实统计账户。
对照实验|ab测试 a/b 分流 对照实验 转化率 a/b~test|ab analytics|flag|privacy|用固定模拟用户检查分组稳定，核对曝光与转化口径一致。
搜索收录|收录 搜索引擎优化 seo 站点地图 sitemap|seo link|vitals|accessibility|检查渲染后的标题、正文、规范链接与索引配置。
响应慢|速度 性能 慢 超时 卡顿 卡死 加载时间 延迟 优化 性能优化 performance latency|performance benchmark|timeout load|memory|固定环境和数据对比改动前后响应时间与错误率，记录典型值和慢请求。
首屏体验|首屏 白屏 页面慢 加载慢 打开慢 打包体积 前端性能 lighthouse lcp cls inp|vitals startup|bundle network|render|核对主要内容出现、交互反馈与意外位移，没有真实用户数据时标注实验室测量。
高并发|并发 秒杀 大流量 高峰 抢购 高负载 压测 大促 高可用 负载 压力测试 qps tps concurrency|load concurrency|spike capacity|stress scale|只设计隔离环境测试，说明预计高峰、请求比例、停止阈值和恢复检查。
海量数据|海量 百万条 千万条 大文件 大数据量 海量数据 大批量|volume performance|memory pagination|capacity|用可丢弃生成样本分档对比耗时、完整性与内存，指定测试规模上限。
长时间运行|内存 泄漏 闪退 崩溃 长时间 常驻 后台运行 发热 耗电 oom leak|memory recovery|soak resource|battery|记录相同操作前后空闲时的对象与内存，确认资源能释放。
容灾与恢复|容灾 故障转移 容错 主备 高可用 多活 备份 还原 数据丢失 数据恢复 灾备 灾难恢复|backup recovery|failover dr|chaos fault|用脱敏副本设计恢复验证，核对目标时长、允许损失和恢复结果。
监控诊断|告警 监控 日志 观测 链路追踪 追踪系统 sentry prometheus grafana opentelemetry|observe alert|mask endurance|degrade|通过模拟异常核对日志、指标和调用记录能串起同一请求。
测试质量|覆盖率 单测 单元测试 测试用例 补测试 测试质量 测试覆盖 coverage tdd|assertion branch|coverage unit|mutation condition|对照需求检查每个断言，确认能区分正确与错误结果。
人工验收|验收 内测 公测 客户交付 用户试用 试用反馈 uat beta|uat acceptance|usability exploratory|alpha|请目标用户按日常工作完成关键任务，记录阻碍、耗时与确认结果。
`
export const aiRules = `
语音助手|语音助手 语音识别 语音交互 实时对话 语音转文字 音频转写 智能音箱 语音合成 asr tts voice~assistant|functional permissions|interrupt network|fairness|用经许可的固定音频检查开始、打断、静音、结束，核对识别或播报结果和停止时机。|模拟拒绝与撤回录音权限，检查应用不再采集并提供替代入口。
生成式媒体|文生图 图生图 ai绘画 生成视频 视频生成 图像生成 文生视频 aigc diffusion|prompt human|async stability|cost|固定样例描述和评审条件，比较主体、构图与限制是否满足，避免要求逐像素一致。|用既有样本盲评输出质量并记录失败原因，未经授权不调用付费服务。
AI 翻译|ai翻译 智能翻译 翻译助手 机器翻译 machine~translation|human i18n|prompt stability|cost|请双语评审对照原文核对关键术语、数字和否定词，保留多种正确译法。
对话式助手|ai~助手 ai~客服 ai~聊天 ai~应用 ai~问答 ai~机器人 ai~工具 对话助手 聊天助手 机器人客服 对话系统 智能体助手 对话式|answer abstain|prompt context|stability|用标准问题、缺信息问题和无答案问题核对回答是否正确、明确且可操作。
模型服务集成|模型接口 模型服务 接入模型 模型调用 推理服务 llm~api openai~api deepseek~api|mock timeout|schema retry|cost|用本地替身模拟成功、空回答、限额和服务暂时不可用，检查状态与恢复入口。
向量索引|向量索引 文档切片 文档分块 文档解析 向量化 文档入库 文档检索 embedding~pipeline|retrieval fresh|quality access|volume|标注包含目标事实的测试片段，检查分块后能被找回，且引用可定位到对应原文。
大模型应用|大模型 语言模型 模型问答 对话机器人 聊天机器人 智能客服 智能问答 智能助手 ai助手 ai客服 ai对话 ai聊天 ai工具 ai应用 ai问答 ai产品 ai~chat llm gpt chatgpt deepseek openai gemini chatbot ollama|answer prompt|abstain stability cost|fairness|用可核对的代表问题按正确、完整、可操作三项评分，保留失败样本。|固定配置和评测集，比较新旧提示词多轮结果，检查是否牺牲已有能力。
知识库与检索|知识库 向量库 文档问答 语义搜索 幻觉 知识问答 引用来源 向量检索 检索增强 rag embeddings embedding vector~search|retrieval grounding abstain|answer prompt|context|先给问题标注证据段落，逐题检查前几条召回结果是否包含依据。|逐句核对引用与原文，缺依据时应明确说明资料不足。
智能体|智能体 代理助手 自动执行 自动操作 调用工具 工具调用 agent agents mcp function~calling tool~calling|scopecontrol tool agent|recovery timeout|cost|只开放工具替身，输入“仅预览”任务，核对未授权写入或发送调用次数为零。|检查选择的工具、参数和次数，失败时保留可恢复状态。
多轮对话|多轮 上下文 对话记忆 聊天记录 对话历史 多轮问答 conversation context|context|session abstain|longcontext|在对话中更换条件、插入无关问题再追问，最终答案只遵守有效约束，新会话不串内容。
结构化生成|结构化 生成json 输出json 提取字段 提取信息 信息抽取 json~schema structured~output|json schema|negative|stability|分别输入完整、缺失和矛盾信息，核对生成结果可解析，未知字段不凭空补全。
流式输出|流式 打字机 逐字输出 sse streaming stream|stream timeout|network race|cost|检查分段中文、自然结束、中途取消与重新生成，确认旧内容不会继续追加。
图像与多模态|多模态 识图 图片识别 图像识别 图片理解 票据识别 图像分类 ocr multimodal|multimodal quality|stability human|fairness|使用自有标注样本分别测试清晰、旋转、遮挡情况，不可见的信息不能被猜出。
模型质量|机器学习 模型训练 微调 模型评测 模型预测 模型升级 分类器 推荐系统 模型切换 machine~learning ml fine~tuning|drift quality|fairness stability|judge human|对比历史和当前的标注集，分组报告输入分布与准确率变化。
提示词与生成|提示词 提示语 大模型生成 文本生成 写作助手 prompt prompts|prompt stability|answer human|judge|用同一组输入对照新旧模板，检查指令遵循、保留信息和输出格式。
长文档|长文 总结文档 文档总结 长上下文 论文助手 阅读助手 摘要 summarization|longcontext grounding|cost|answer|把关键事实放在不同段落，再给一份无该事实的对照稿，核对提取和引用。
`
