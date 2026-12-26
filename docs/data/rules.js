// 名称 | 关键词（空格分隔，~ 表示可选分隔符）| 优先 | 建议 | 可选 | 前两项的具体任务
export const product = `
阅读与收藏|读书 阅读器 书籍 书架 电子书 小说 书签 阅读进度 播放记录 稍后阅读 ebook reader|functional recovery|localstorage sync|offline|选中一条内容，执行标记、取消和重新打开，核对显示记录与选择一致。|中途退出并重新进入，检查最近位置与已保存内容。
图片处理|压缩图片 图片压缩 图片转换 抠图 图片裁剪 缩略图 图片编辑 水印 图片处理 拼图 批量改图 image~processing|functional boundary|visual performance|memory|准备已知尺寸、方向和透明通道的图片，核对处理后的尺寸、方向、格式和可打开性。|检查最小图、刚好到尺寸上限、超限和空文件，失败不能覆盖原图。
文本工具|字数统计 文本处理 文本比较 格式化工具 正则表达式 转换器 翻译工具 text~editor formatter|unit boundary|i18n negative|property|分别用中英文、换行、表情和重复空格核对输出，原始输入应可恢复。
计时与提醒|计时器 番茄钟 秒表 计时 打卡提醒 timer pomodoro|time state|interrupt localstorage|battery|用模拟时钟验证暂停、恢复与归零，后台停留后核对剩余时间。|连续操作开始、暂停和重置，确认不会出现两个计时任务。
生成与分享|海报 海报生成 名片生成 分享卡片 生成图片 截图工具 证书生成 海报设计|visual functional|responsive i18n|platform|使用长姓名、比例不同的图片和特殊字符验证模板边界，检查导出与预览一致。
数据管理|增删改查 管理平台 客户管理 商品管理 用户管理 后台页面 管理面板 管理后台 做了后台 admin~panel|functional integrity|access form|pagination|新增、编辑、查询、删除同一条模拟记录，核对关联值和删除后的列表统计。
棋类与小游戏|五子棋 象棋 围棋 井字棋 贪吃蛇 俄罗斯方块 数独 消消乐 扫雷 纸牌 2048 chess sudoku|state decision|boundary unit|random|检查开局、轮次、无效操作、胜负和重新开局，结束后不能继续计分。|独立列出允许、禁止和胜负判定规则，用已知局面逐一核对。
投票与抽奖|投票 抽奖 转盘 摇号 抽签 问卷投票 vote lottery|idempotency boundary|concurrency decision|audit|重复提交同一票或抽取动作，核对用户次数和记录不多计。|覆盖截止前后、最后一个名额、空选项和已用完次数。
订阅阅读|订阅源 阅读列表 新闻聚合 信息流 rss atom~feed|fresh pagination|cache sync|offline|同步一批含重复、更新和删除的内容，再次同步后核对只保留正确版本。
无后端工具|纯前端 纯静态 纯本地 无后端 本地工具 静态工具 本地处理 纯浏览器 客户端计算|functional browser|privacy responsive|offline|使用公开样本在页面上完整操作，检查输出和清空行为，核对本地数据不会意外上传。
电商商城|电商 商城 网店 商店 购物网站 微店 购物平台 商品交易 电商平台 ecommerce e~commerce webshop shopify|e2e|state precision concurrency|load search|用测试商品走完选购到确认的已实现步骤，逐步核对商品、数量和最终合计。
购物车|购物车 加购 购物袋 cart checkout 结算页|e2e boundary|sync concurrency state|empty session|加购、改数量、删除后重新进入结算，逐一核对数量和金额。|检查数量为零、刚好达到库存和超过库存时的限制。
支付收款|支付 付款 付费 收款 扣款 收银 转账 充值 钱包 微信付 支付宝 财付通 微信商户 结账 payment pay stripe paypal alipay wechatpay|idempotency webhook e2e|reconcile transaction precision timeout|mock audit|在沙盒双击付款，模拟超时后重试同一笔交易，核对订单和流水都只生效一次。|在本地模拟成功、重复及乱序通知，已确认的状态不能倒退，也不能重复发放权益。
退款与售后|退款 退货 售后 退费 撤销付款 退单 refund|reconcile idempotency state|transaction webhook|audit|核对整笔退款、分次退款与沙盒流水，累计金额不能超过实付。|重复处理同一次退款，余额和退款流水只变化一次。
优惠与定价|优惠券 折扣 优惠码 打折 促销 满减 满赠 满额 优惠活动 运费 包邮 积分抵扣 coupon discount promo|boundary decision precision|unit time e2e|combinatorial|在门槛差一分、刚好达到和多一分时结算，核对是否享受优惠。|列出会员、折扣和叠加限制的组合，核对顺序及优惠上限。
库存与抢购|库存 超卖 抢购 秒杀 抢票 余量 抢单 抢红包 限量 余票 inventory flash~sale|concurrency transaction|idempotency load integrity|spike|在隔离环境让两人同时抢最后一份，核对只有一方成功，库存不为负。|让占库存后的下一步失败，核对库存能正确释放。
订单履约|订单 物流 发货 收货 运单 外卖 配送 快递 订餐 点餐 orders order|state e2e|idempotency sync|integration audit|逐步核对订单状态，尝试跳步、取消和重复操作，确认不能出现矛盾状态。|用模拟订单从创建走到完成，核对各角色看到的明细一致。
订阅与权益|订阅 自动续费 会员 权益 套餐 试用期 包月 subscription billing|time access|state idempotency|webhook|在试用或订阅到期前后检查权益边界，续期后再复核。|用不同套餐的测试身份逐项检查付费与免费能力。
预约与名额|预约 预订 排班 订座 挂号 选座 订票 报名 预定 酒店 民宿 会议室 booking reservation|concurrency state time|timezone idempotency e2e|boundary|同时预约最后一个空位，确认最多一个成功，失败方能重新选择。|核对改期、取消、重新预约后名额被占用或释放的时机。
账号登录|登录 登陆 注册 身份认证 鉴权 用户认证 单点登录 扫码登录 授权登录 登录态 账号系统 账户系统 login sign~in sign~up auth oauth jwt sso passkey firebase~auth|auth session|access negative e2e|form mask|在测试账号上分别试有效、错误、过期和取消验证，只有完成验证才可进入。|退出、过期和切换账号后刷新旧页面，确认不会继续显示受保护内容。
密码找回|忘记密码 修改密码 密码找回 重置密码 找回密码 改密 password~reset|reset session|email auth|mask|在测试邮箱完成重置，复查旧密码、失效链接和已用链接的状态。
验证码与多因素|验证码 二次验证 两步验证 短信验证 多因素 双因素 mfa otp 2fa totp|auth time|ratelimit mfa|session|用模拟验证器检查正确、错误、已用和过期验证码，只有有效的一次能通过。|在有效期前后验证同一个测试码，重发后检查旧码处理规则。
角色与权限|权限 角色 管理员 分级 授权 只读 访问控制 越权 共享链接 成员管理 rbac acl permission permissions roles|access audit|session security|tenant|列出角色与可执行动作，用隔离身份同时验证界面和服务端，只读角色不能改变数据。|追踪一次授予和撤销操作，核对操作者、结果与生效时间。
多租户|租户 多组织 多企业 多团队 团队空间 工作空间 工作区 saas workspace multitenant multi~tenant|tenant access|audit cache|isolation|用两个演示组织创建同名数据，轮流查询、切换空间和导出，确认内容不串用。|成员移出组织后立即复核可见数据与编辑权限。
隐私数据|隐私 个人信息 敏感数据 脱敏 手机号 身份证 地址簿 病历 医疗 医院 患者 通讯录 私密 pii privacy gdpr|mask access|privacy audit|retention|用虚构信息检查页面、导出和错误日志，敏感字段仅按规定范围展示。
注销删除|注销账号 注销账户 销号 数据删除 删除账号 删除账户 删除用户 清除数据 彻底删除 清空数据 批量删除 erasure|retention integrity|access backup|audit|用合成账号演练删除，检查活动库、缓存、索引和保留记录是否遵守约定。
数据安全|安全测试 安全性 安全检查 数据安全 信息安全 security|security access|mask secrets sca|transport audit|在隔离环境逐项核对重要数据的读取、修改与导出范围。
密钥与配置|密钥 凭据 api~key apikey token 环境变量 秘钥 secrets secret .env|secrets config|mask build|transport|只用无效标记检查提交文件、日志和浏览器产物，不打印凭据内容。
后台管理|管理后台 管理系统 后台系统 后台管理 管理端 中后台 后台页面 admin cms erp crm|access functional|audit pagination form|mask|用两种角色核对菜单、记录范围和修改权限。|新建、修改、检索一条示例记录，刷新后核对列表和详情。
内容站点|博客 内容站 文档站 文档网站 文章网站 个人网站 个人主页 官网 静态站 静态页面 作品集 展示页 落地页 公司网站 导航站 品牌站 简历 blog landing~page portfolio|link responsive|browser navigation seo|vitals accessibility|检查所有站内链接、图片、目录锚点和不存在页面的返回入口。|在窄屏、大屏及长标题下检查正文、目录和图片是否可读。
社区内容|论坛 社交 社区 评论 点赞 动态 发帖 回复 朋友圈 私信 社交媒体 forum social comment|functional access|output pagination sync|ratelimit|发布、修改、撤回一条测试内容，核对列表、详情和计数同步。|分别用作者和其他成员核对可见范围与编辑权限。
审批与流程|审批 工单 流程引擎 工作流 请假 报销 审核 任务流 workflow approval|state access|audit idempotency|model|检查提交、驳回、补交、撤回和完成的允许顺序，每一步只生效一次。|申请人、审批人和旁观者只能执行各自的动作。
任务与笔记|待办 任务管理 清单应用 清单工具 记事本 笔记 备忘录 习惯打卡 打卡 任务列表 看板 todo to~do kanban notes|functional state|recovery empty|sync|逐项新增、编辑、完成和删除，离开后重进，核对内容与计数。|来回切换状态，检查筛选、撤销和已完成数同步。
财务与计算|财务 记账 账本 金额 余额 计价 计费 汇率 计算器 理财 账单 预算 计算公式 税率 金融 银行 发票 calculator finance|precision unit|boundary reconcile|property|逐项核对零值、负值、小数舍入和累计误差，结果与独立手算一致。|为每种计算规则准备独立答案，包含取消与空输入。
教育测验|考试 试卷 测验 答题 题库 在线教育 在线学习 背单词 刷题 学习平台 quiz exam|decision state|time recovery|access|核对正确、错误、漏答和多选组合的评分，逐题得分与总分一致。|检查保存进度、交卷及重复提交后的最终状态。
游戏交互|游戏 关卡 棋盘 排行榜 计分 game unity godot|state boundary|render random|memory device|走过开始、暂停、失败、重来和通关，状态切换不能沿用错误分数。|检查零分、最高分、最后一关和连续操作时的规则。
音视频|视频 音频 音乐 播放器 直播 播放 剪辑 录音 流媒体 video audio webrtc|state network|device interrupt|memory battery|检查暂停、拖动、继续及自然结束，时间进度与实际播放保持一致。|模拟弱网和恢复，检查缓冲提示、续播及音画同步。
出行与地图|地图 定位 导航路线 路线规划 打车 经纬度 gps location mapbox|permissions functional|network device|battery|在拒绝、允许和收回定位权限后检查可用入口与提示。|用固定坐标对照位置和距离，无可用结果时应明确提示。
设备与物联网|物联网 智能家居 传感器 蓝牙 硬件 设备控制 mqtt iot bluetooth 嵌入式|recovery timeout|retry idempotency|soak|在设备模拟器断开再连接，核对状态同步且不会重复执行之前的指令。|用模拟设备延迟回复，界面不能提前显示执行成功。
`

export const interfaceRules = `
网页应用|网页 网站 前端 页面 web webapp web端 h5 html javascript css javascript react vue angular svelte nuxt next.js nextjs vite astro|responsive browser|gui accessibility|vitals|在手机、平板、桌面逐一完成核心操作，检查遮挡、换行和横向溢出。|在目标浏览器分别走完主路径，核对交互和数据保存。
界面改版|改版 页面样式 换肤 主题 深色模式 暗黑模式 暗色模式 颜色 样式 布局 设计稿 视觉 界面 css ui tailwind dark~mode|visual responsive|contrast component|zoom|固定数据和字体，比较改动前后各主题截图，确认只有预期区域变化。|重点检查布局断点两侧、最窄屏和长文案时的遮挡。
交互组件|按钮 组件 弹窗 对话框 抽屉 菜单 下拉 导航栏 选项卡 切换开关 modal component dialog|component keyboard|gui accessibility|snapshot|单独验证控件初始、禁用、触发和关闭状态，事件不重复触发。|只用键盘操作，确认焦点可见、顺序正确且关闭后可返回。
表单输入|表单 输入框 填写 问卷 校验 联系我们 留言反馈 提交表单 form validation|form boundary|negative errorui|partition|漏填、改错、重新提交和连点提交，核对错误定位与输入保留。|逐个检查限制的前一位、临界值和后一位，核对空白字符处理。
列表与筛选|列表 分页 翻页 筛选 过滤 排序 目录 无限滚动 下拉加载 pagination filter sorting|pagination empty|functional race|volume|准备跨页的同名数据，切换筛选排序再翻到底，核对无重复和遗漏。|区分初次无数据和筛选无匹配，两者都能继续操作。
搜索查询|搜索 搜尋 检索 搜索框 模糊查找 联想词 自动补全 搜商品 站内搜 搜索引擎 search autocomplete elasticsearch|search race|empty pagination|performance|用准确名称、别名和无匹配关键词核对结果顺序，清空后恢复列表。|连续输入两个词并让第一次请求最后返回，界面只能显示最新结果。
文件上传|上传 附件 头像 网盘 文件管理 文件分享 传文件 拖拽导入 upload|upload boundary|network access errorui|resource|试正常、超限、不支持格式和中断重试，只有合规文件能保存且不重复。|按产品限制检查文件大小、数量和名称长度的临界点。
导入导出|导入 导出 下载报表 csv excel xlsx 表格上传 import~data export~data|csv quality|volume batch|mask|用中文、换行、前导零和空单元格样本对照输入输出，核对列顺序和条数。|混入空编号、重复行和错误类型，核对逐行提示和成功数量。
下载与文档|下载 文件生成 生成文档 pdf 打印 打包下载 download|functional integrity|network platform|volume|检查文件名、扩展名、实际内容与请求一致，空数据和失败时不能生成假成功文件。
编辑器与草稿|编辑器 写作 富文本 草稿 自动保存 编辑文档 markdown editor autosave|recovery output|race focusorder|roundtrip|中途刷新、重开、异常退出后检查已存内容和未保存提示。|输入普通引号、尖括号和表情，重开文档核对文字和格式。
本地保存|本地保存 本地存储 本地缓存 本地数据 浏览器存储 收藏 localstorage indexeddb local~storage|localstorage|recovery focusorder|resource|刷新并重开浏览器，再清除测试站点数据，核对保存和重置行为。
协作与实时同步|协作 共享编辑 多人编辑 多端同步 实时同步 同时编辑 多标签 协同 collaborative crdt|concurrency sync|focusorder recovery|offline|两端同时修改同一条记录，核对合并或冲突提示，不能静默覆盖。
实时通信|聊天 即时通讯 即时通信 实时消息 群聊 聊天室 长连接 websocket socket.io chat messenger|socket network|sync concurrency|backpressure|用两个模拟客户端发消息，断线重连后核对顺序、重复与遗漏。若非长连接则用当前通信协议验证。
邮件与邀请|邮件 邮箱 邀请链接 邀请码 smtp email mail|email link|time retry|mask|向测试收件箱发送一封模拟邮件，核对收件人、内容和跳转目标，禁止外发。
推送与通知|推送 通知提醒 消息通知 站内信 消息提醒 通知系统 push~notification apns fcm|push permissions|idempotency navigation|interrupt|用模拟接收器验证通知内容、去重和点击去向，站内通知同步核对未读数。
日期与时区|日期 时间选择 日期选择 日历 会议 闹钟 日程 时区 夏令时 倒计时 到期 过期时间 timezone calendar datepicker|time timezone|boundary|parameter|冻结时间跨月末、闰日和到期点，检查边界前后的行为。
国际化|多语言 翻译 多语种 国际化 本地化 海外 出海 中英文 语言切换 i18n l10n rtl|i18n l10n|visual timezone|pairwise|切换到长文本或不同书写方向，检查漏译、截断与占位符。
无障碍|无障碍 读屏 键盘导航 色盲 可访问性 wcag a11y accessibility|accessibility keyboard reader|contrast zoom|usability|用键盘和读屏软件走一遍关键流程，确认字段、提示和错误可以理解。
路由与分享|路由 跳转 分享链接 深链 二维码 短链接 短网址 重定向 深度链接 router redirect deep~link|navigation link|browser session|empty|从新窗口打开分享地址，按刷新、前进、后退依次验证页面和状态恢复。
移动端|手机 移动端 移动应用 移动端应用 安卓 苹果端 小程序 真机 原生应用 app ios android ipad flutter react~native uniapp uni~app taro mobile swift kotlin|device touch|interrupt network|rotation resource|用目标真机验证主任务和系统控件返回后的状态。|检查点按、横滑与上下滚动不会误触相邻操作。
应用安装|安装包 客户端安装 安卓安装 app更新 热更新 ipa apk installer|install upgrade|device resource|startup|在干净测试设备依次安装、首次启动、卸载和重新安装。
相机与权限|相机 摄像头 拍照 相册 麦克风 通讯录 录屏 扫码 camera microphone|permissions device|interrupt|privacy|分别拒绝、授权、再撤销系统权限，确认无权限有清晰替代路径。
断网离线|离线 断网 无网络 无网 弱网 飞行模式 offline pwa service~worker|offline network|sync recovery|localstorage|断网执行受支持的读写，重启再联网，核对缓存与待同步内容不丢不重。
桌面客户端|桌面软件 桌面端 桌面应用 客户端 跨平台 windows macos electron tauri qt|platform install|upgrade startup|memory|在承诺支持的系统上用中文和空格路径打开、保存和重启，核对内容不变。
浏览器扩展|浏览器扩展 浏览器插件 谷歌插件 油猴 chrome~extension webextension|browser permissions|localstorage upgrade|privacy|在目标浏览器安装扩展，检查开关、刷新标签页和禁用后的行为。
数据可视化|仪表盘 看板图表 可视化 图表 报表 大屏 dashboard echarts charts|quality functional|empty responsive|render|用已知数据手算合计，切换筛选和时间范围，核对图表、明细与合计一致。
动画与手势|动画 动效 滚动卡顿 轮播 拖拽 手势 animation carousel|motion render|touch accessibility|memory|反复开始、打断、切换页面，确认结束状态正确并尊重减少动效设置。
`
