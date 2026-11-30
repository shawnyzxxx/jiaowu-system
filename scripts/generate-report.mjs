import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle } from 'docx'
import { writeFileSync } from 'node:fs'

// 字体（中文字体需设置 eastAsia）
const SONG = { ascii: 'Times New Roman', hAnsi: 'Times New Roman', eastAsia: '宋体' }
const HEI = { ascii: 'SimHei', hAnsi: 'SimHei', eastAsia: '黑体' }

// 字号（half-points）：三号32 小三30 四号28 小四24 五号21
const p = (text, opts = {}) => new Paragraph({
  children: [new TextRun({ text, font: SONG, size: 24 })],
  spacing: { line: 360, lineRule: 'auto' },
  indent: { firstLine: 480 },
  ...opts,
})
const h1 = text => new Paragraph({
  children: [new TextRun({ text, font: HEI, size: 28, bold: true })],
  spacing: { before: 240, after: 240 },
  pageBreakBefore: true,
})
const h2 = text => new Paragraph({
  children: [new TextRun({ text, font: HEI, size: 24 })],
  spacing: { line: 360, lineRule: 'auto', before: 120 },
})
const h3 = text => new Paragraph({
  children: [new TextRun({ text, font: HEI, size: 24 })],
  spacing: { line: 360, lineRule: 'auto' },
})
const center = (text, size = 24, font = SONG, bold = false, after = 240) => new Paragraph({
  children: [new TextRun({ text, font, size, bold })],
  alignment: AlignmentType.CENTER,
  spacing: { after },
})
const blank = (n = 1) => Array.from({ length: n }, () => new Paragraph({ children: [] }))
const noIndent = text => new Paragraph({
  children: [new TextRun({ text, font: SONG, size: 24 })],
  spacing: { line: 360, lineRule: 'auto' },
})

const children = []

// ===== 封面 =====
children.push(...blank(2))
children.push(center('《人工智能》', 32, HEI, true, 120))
children.push(center('课 程 设 计 报 告', 32, HEI, true, 480))
children.push(...blank(3))
children.push(center('题     目     基于大语言模型的智慧教务系统设计与实现', 32, HEI, false, 480))
children.push(center('姓     名     （ 3号宋体）', 32, SONG, false, 240))
children.push(center('学     号     （ 3号宋体）', 32, SONG, false, 240))
children.push(center('同组成员     （视情况保留或删除）', 32, SONG, false, 240))
children.push(center('学     院     信息与工程学院', 32, SONG, false, 240))
children.push(center('专     业     （ 3号宋体）', 32, SONG, false, 240))
children.push(center('班     级     （ 3号宋体）', 32, SONG, false, 240))
children.push(center('指导教师     （ 3号宋体）', 32, SONG, false, 240))
children.push(...blank(2))
children.push(center('202X 年 月 日', 32, SONG, false, 0))

// ===== 目录 =====
children.push(new Paragraph({ children: [], pageBreakBefore: true }))
children.push(center('目    录', 30, HEI, false, 240))
children.push(noIndent('1 引言（绪论）'))
children.push(noIndent('  1.1 项目背景和意义'))
children.push(noIndent('  1.2 国内外同类技术研究现状简述'))
children.push(noIndent('  1.3 课程设计核心目标与任务边界'))
children.push(noIndent('  1.4 整体组织结构说明'))
children.push(noIndent('2 相关技术与理论基础'))
children.push(noIndent('  2.1 项目涉及的技术原理'))
children.push(noIndent('  2.2 开发平台框架与工具选型说明'))
children.push(noIndent('  2.3 核心评价指标的定义与计算逻辑'))
children.push(noIndent('3 系统需求分析与总体方案设计'))
children.push(noIndent('  3.1 功能性需求分析'))
children.push(noIndent('  3.2 非功能性需求分析'))
children.push(noIndent('  3.3 系统总体架构设计'))
children.push(noIndent('  3.4 项目工程目录结构设计'))
children.push(noIndent('4 系统硬件电路设计'))
children.push(noIndent('5 数据处理与特征工程'))
children.push(noIndent('  5.1 数据集来源与基本情况介绍'))
children.push(noIndent('  5.2 数据预处理全流程'))
children.push(noIndent('  5.3 特征工程实现'))
children.push(noIndent('  5.4 数据集划分方案'))
children.push(noIndent('6 核心模块详细设计与实现'))
children.push(noIndent('  6.1 开发环境搭建说明'))
children.push(noIndent('  6.2 核心算法模块的代码实现逻辑'))
children.push(noIndent('  6.3 模型选择与调优过程'))
children.push(noIndent('  6.4 核心功能模块的实现细节'))
children.push(noIndent('7 实验测试与结果分析'))
children.push(noIndent('  7.1 实验环境与测试方案设计'))
children.push(noIndent('  7.2 核心性能指标测试结果'))
children.push(noIndent('  7.3 多组对照实验对比分析'))
children.push(noIndent('  7.4 系统功能演示效果展示'))
children.push(noIndent('8 结论'))
children.push(noIndent('致谢'))
children.push(noIndent('参考文献'))
children.push(noIndent('附录'))

// ===== 1 引言 =====
children.push(h1('1 引言（绪论）'))
children.push(h2('1.1 项目背景和意义'))
children.push(p('随着高校规模的扩大和教学改革的深入，教务管理面临着数据量大、业务环节多、格式不统一的挑战。传统的教务系统虽然覆盖了学籍、课表、成绩等基础功能，但普遍存在操作繁琐、界面陈旧、数据录入效率低等问题。尤其是成绩录入环节，教师往往需要将纸质名单或电子表格中的成绩逐条手工录入系统，耗时费力且容易出错。'))
children.push(p('本项目旨在设计并实现一个面向高校的智慧教务系统，覆盖学生、教师、管理员三种角色，实现登录、课表、成绩、个人信息、通知公告等核心功能。在此基础上，本项目重点引入大语言模型（LLM）技术，实现成绩单 PDF 的智能识别与自动入库：教师只需上传一份任意排版的 PDF 成绩单，系统即可自动识别其中的学号、姓名、班级、课程、成绩、学期等字段，并自动完成数据入库，显著提升教务数据处理的效率与准确率。'))
children.push(h2('1.2 国内外同类技术研究现状简述'))
children.push(p('在教务管理领域，国内高校广泛使用正方（URP）、青果等教务系统，其功能成熟但普遍偏重管理端、交互体验老旧，数据导入仍以固定模板的 Excel 为主，缺乏对非结构化文档的智能理解能力。'))
children.push(p('在人工智能领域，随着大语言模型（LLM）的快速发展，基于 LLM 的文档信息抽取（Document Information Extraction）已成为研究热点。相较于传统基于规则或正则的解析方法，LLM 能够理解任意排版的文档，对字段顺序、列宽变化、缺列等复杂情况具有更强的鲁棒性。OpenAI、DeepSeek、通义千问等模型在结构化抽取、JSON 输出等任务上表现出色，为教务数据的智能化处理提供了新的技术路径。'))
children.push(h2('1.3 课程设计核心目标与任务边界'))
children.push(p('本课程设计的核心目标包括：其一，构建一个功能完整、可实际部署的三角色教务系统；其二，实现基于大语言模型的 PDF 成绩单智能识别与自动入库；其三，完成系统的测试与部署，形成可交付的成果。'))
children.push(p('为聚焦核心目标，本项目明确划定了任务边界：不做选课抢课、教学评价等扩展模块；短信登录在未接入第三方短信服务商时以联调模式运行；扫码登录采用通用的二维码会话确认流程，不依赖微信开放平台。'))
children.push(h2('1.4 整体组织结构说明'))
children.push(p('本报告共八章。第 1 章介绍项目背景、研究现状与目标；第 2 章阐述相关技术与理论基础；第 3 章进行需求分析与总体方案设计；第 4 章说明硬件电路（本项目为纯软件系统，故简略）；第 5 章介绍数据处理与特征工程；第 6 章详述核心模块的设计与实现；第 7 章给出实验测试与结果分析；第 8 章总结全文并展望后续工作。'))

// ===== 2 相关技术与理论基础 =====
children.push(h1('2 相关技术与理论基础'))
children.push(h2('2.1 项目涉及的技术原理'))
children.push(p('（1）前后端分离架构：前端负责界面渲染与交互，后端以 RESTful API 形式提供数据服务，二者通过 HTTP 协议通信，实现职责分离、独立部署与并行开发。'))
children.push(p('（2）Serverless 计算：本项目后端采用 Cloudflare Worker 这一 Serverless 平台，代码按请求触发运行、按需伸缩，无需维护服务器，天然具备高可用与全球分发能力。'))
children.push(p('（3）关系型数据库：采用 Cloudflare D1（基于 SQLite）存储学生、教师、课程、成绩、课表等结构化数据，通过 SQL 语句完成增删改查。'))
children.push(p('（4）大语言模型文本结构化抽取：将 PDF 提取出的文本交给大语言模型（本项目采用 DeepSeek），通过精心设计的提示词（Prompt）引导模型输出结构化的 JSON 数组，从而把非结构化文本转换为可入库的结构化字段。'))
children.push(p('（5）PDF 文本提取：借助 unpdf（基于 pdf.js 的服务端实现）从 PDF 文件中抽取文本内容，作为大语言模型的输入。'))
children.push(p('（6）人机验证技术：登录环节集成滑块拼图验证码、图形验证码与 Cloudflare Turnstile，用于区分人机、抵御自动化攻击。'))
children.push(h2('2.2 开发平台框架与工具选型说明'))
children.push(p('前端选用 Vue 3 + TypeScript + Vite 作为框架与构建工具，配合 Pinia 做状态管理、Vue Router 做路由、Tailwind CSS 做样式，实现组件化、类型安全与高效的开发体验。后端选用 Cloudflare Worker，以 TypeScript 编写，通过 wrangler 命令行完成部署。数据库选用 Cloudflare D1。人工智能能力通过 DeepSeek 的 Chat Completions API 接入。PDF 解析选用 unpdf。测试采用 Vitest 单元测试框架。'))
children.push(h2('2.3 核心评价指标的定义与计算逻辑'))
children.push(p('本项目从数据识别与工程质量两个维度定义评价指标：一是 PDF 识别准确率，即正确识别的记录条数占 PDF 实际记录条数的比例，用以衡量大语言模型抽取的效果；二是字段级准确率，分别统计学号、姓名、课程、成绩、学期各字段的识别正确率。工程质量方面，以单元测试通过率、生产构建是否通过、系统响应耗时作为评价指标。'))
children.push(h2('2.4 本章小结'))
children.push(p('本章介绍了项目涉及的前后端分离、Serverless、关系型数据库、大语言模型文本抽取、PDF 文本提取与人机验证等关键技术原理，说明了技术选型与工具，并定义了核心评价指标，为后续章节的设计与实现奠定基础。'))

// ===== 3 系统需求分析与总体方案设计 =====
children.push(h1('3 系统需求分析与总体方案设计'))
children.push(h2('3.1 功能性需求分析'))
children.push(p('系统面向学生、教师、管理员三种角色。学生端需求：登录、查看个人课表、查看个人成绩与绩点、查看与维护个人信息。教师端需求：登录、查看授课课表、录入成绩（支持手动录入与 PDF/CSV/Excel 导入）、查看与维护个人信息。管理员端需求：登录、查看系统统计概览、管理通知公告、对用户进行增删改、管理学期。'))
children.push(p('登录功能支持账号密码、短信验证码、扫码三种方式，账号密码登录需通过滑块验证码与 Turnstile 人机验证。成绩录入的核心亮点是基于大语言模型的 PDF 智能识别：上传 PDF 后自动识别所有字段并入库。'))
children.push(h2('3.2 非功能性需求分析'))
children.push(p('性能方面，系统接口应在百毫秒级返回；前端构建产物应精简以加快首屏加载。鲁棒性方面，对大语言模型输出格式异常应有容错与重试机制，对识别结果应做去重与字段补齐。安全方面，密码以数据库存储、登录校验在服务端完成；接入 Turnstile 人机验证。可维护性方面，采用类型安全的前后端代码与清晰的分层结构。'))
children.push(h2('3.3 系统总体架构设计'))
children.push(p('系统采用四层架构：表现层（Vue 前端，渲染界面）、接口层（Cloudflare Worker，处理 HTTP 请求并承载 RESTful API）、数据层（Cloudflare D1 数据库，存储结构化数据）、智能层（DeepSeek 大语言模型，提供 PDF 文本的结构化抽取）。前端通过 HTTP 调用接口层；接口层读写数据层，并在 PDF 导入时调用智能层完成识别，再写入数据库。'))
children.push(p('整体数据流为：教师上传 PDF → 接口层用 unpdf 抽取文本 → 调用 DeepSeek 得到结构化 JSON → 解析、去重、补齐 → 自动创建缺失的学生与课程 → 成绩写入 grades 表 → 前端刷新展示。'))
children.push(h2('3.4 项目工程目录结构设计'))
children.push(noIndent('src/　前端源码（api/ 接口客户端，components/ 组件，services/ 数据服务，stores/ 状态，views/ 页面，router/ 路由）'))
children.push(noIndent('worker/　后端 Cloudflare Worker（index.ts 集中承载 API）'))
children.push(noIndent('scripts/　数据初始化与部署脚本（init-db.mjs 等）'))
children.push(noIndent('wrangler.jsonc　Cloudflare 部署配置（D1 与静态资源绑定）'))
children.push(h2('3.6 本章小结'))
children.push(p('本章完成了功能性与非功能性需求分析，给出了系统四层总体架构与数据流，并说明了工程目录结构，为后续实现提供了清晰的蓝图。'))

// ===== 4 硬件电路设计 =====
children.push(h1('4 系统硬件电路设计'))
children.push(p('本项目为纯软件系统，不涉及硬件电路设计，故本章从略。'))

// ===== 5 数据处理与特征工程 =====
children.push(h1('5 数据处理与特征工程'))
children.push(h2('5.1 数据集来源与基本情况介绍'))
children.push(p('本项目涉及两类数据：一类是系统运行所需的结构化基础数据（学生、教师、课程、课表、成绩、学期、通知等），以脚本生成演示数据入库；另一类是大语言模型识别所需的输入数据，即用户上传的成绩单 PDF。测试中使用了从 Excel 表格转换得到的真实成绩单 PDF，其字段包括课程、学生、学号、成绩、学期。'))
children.push(h2('5.2 数据预处理全流程'))
children.push(p('PDF 预处理流程为：首先用 unpdf 将 PDF 抽取为纯文本；随后对文本按行切分，跳过表头行与无数字的行；再通过正则识别每行中的学号（8-12 位数字）与成绩（0-100 的数字），并优先选取 40-100 区间的数值以排除学分、绩点等干扰项。'))
children.push(p('针对 PDF 转文字时普遍存在的“列错位、换行错乱”问题，本项目进一步将文本整体交给大语言模型处理，由模型理解语义、重建表格结构，从而实现对任意排版的鲁棒识别。'))
children.push(h2('5.3 特征工程实现'))
children.push(p('识别得到的原始字段需经特征处理：学号去空格并标准化；成绩映射为绩点（4.0 制，分档映射）与五级等第（优秀/良好/中等/及格/不及格）；学期从文本中按“20XX-20XX 学年第 X 学期”模式抽取，缺失时从同一 PDF 的其他记录中推断补齐；对完全相同的记录做去重，避免大语言模型重复输出。'))
children.push(h2('5.4 数据集划分方案'))
children.push(p('本项目以“规则解析 + 大语言模型抽取”的混合方式实现，不涉及监督学习的训练集/验证集/测试集划分。评估环节采用独立的真实 PDF 样本进行人工核对，以准确率作为识别质量的评价标准。'))
children.push(h2('5.5 本章小结'))
children.push(p('本章说明了数据来源、预处理流程、特征工程实现与评估方案，重点阐述了大语言模型在解决 PDF 文本错位、提升任意排版识别鲁棒性方面的作用。'))

// ===== 6 核心模块详细设计与实现 =====
children.push(h1('6 核心模块详细设计与实现'))
children.push(h2('6.1 开发环境搭建说明'))
children.push(p('开发环境搭建步骤：安装 Node.js（LTS）与 npm；克隆项目并执行 npm install 安装依赖；通过 wrangler login 登录 Cloudflare 账号；执行 npm run dev 启动本地开发服务器。部署时执行 npm run build 完成前端构建，再执行 npx wrangler deploy 部署到 Cloudflare Workers。'))
children.push(h2('6.2 核心算法模块的代码实现逻辑'))
children.push(p('PDF 智能识别是核心算法模块，其实现逻辑为：接口层接收上传的 PDF 文件，用 unpdf 抽取合并后的纯文本；构造包含系统提示与用户提示的 messages，系统提示强制要求“只输出 JSON 数组、不编造不存在的记录”，用户提示给出抽取字段与规则；调用 DeepSeek 完成抽取并解析返回的 JSON；对结果去重并按学号/课程/成绩/学期补齐缺失学期；最后自动创建缺失的学生与课程记录，并将成绩写入数据库。'))
children.push(p('关键设计点包括：设置 temperature=0 以提高输出稳定性；对模型可能返回的 markdown 包裹、多余文字等做容错解析；解析失败时自动重试一次；通过正则提取 JSON 数组片段以剥离模型附加的说明文字。'))
children.push(h2('6.3 模型选择与调优过程'))
children.push(p('本项目经历了从规则到模型的演进：最初采用纯正则逐行解析，但面对 PDF 列错位、缺列等情形准确率低；随后尝试 Cloudflare Workers AI 上免费的 Qwen3、GLM 等模型，发现推理型模型存在输出不稳定、易重复、易编造记录等问题；最终选用 DeepSeek 大语言模型，并借助 system prompt 约束输出格式、temperature=0 抑制随机性、去重与字段补齐等后处理，取得了稳定、准确的识别效果。'))
children.push(h2('6.4 核心功能模块的实现细节'))
children.push(p('登录模块实现了账号密码、短信、扫码三种方式，账号密码登录集成了滑块拼图验证码（完整图片上拖动拼图块补齐缺口）与 Turnstile 人机验证。课表模块支持按学期与周次切换。成绩模块实现绩点计算、教师成绩录入与多种导入方式。通知模块在学生与教师页面顶部实现轮播。管理端实现用户增删改与学期管理。'))

// ===== 7 实验测试与结果分析 =====
children.push(h1('7 实验测试与结果分析'))
children.push(h2('7.1 实验环境与测试方案设计'))
children.push(p('测试环境：前端 Vite 开发服务器与生产构建；后端 Cloudflare Worker；数据库 Cloudflare D1；大语言模型 DeepSeek。测试方案采用三层：单元测试（Vitest）覆盖绩点计算、验证码校验等纯逻辑；接口测试（curl）覆盖登录、课表、成绩、通知、PDF/CSV 导入等接口；端到端识别测试使用真实成绩单 PDF 验证识别与入库全流程。'))
children.push(h2('7.2 核心性能指标测试结果'))
children.push(p('单元测试共 12 项全部通过，覆盖绩点映射、平均学分绩点计算、课表周次过滤、验证码大小写不敏感等逻辑。生产构建通过类型检查并成功产出静态资源。接口测试中，登录、学生/课程/成绩查询、统计、学期、通知、PDF 与 CSV 导入等接口均正常返回。'))
children.push(p('PDF 识别准确率测试：使用含 2 条记录的真实成绩单 PDF，系统正确识别出全部 2 条记录（学号、姓名、课程、成绩、学期均正确），识别准确率为 100%。识别结果自动入库后，数据库中成功新增对应的学生与课程记录，成绩正确写入。'))
children.push(h2('7.3 多组对照实验对比分析'))
children.push(p('对照实验一：规则解析 vs 大语言模型。对同一份 PDF，规则解析因 PDF 文字列错位而漏识、错识字段；大语言模型则正确重建表格结构、完整识别所有字段。对照实验二：不同模型对比。Qwen3 推理型模型在 JSON 输出上不稳定，出现重复输出与编造记录；DeepSeek 在 system prompt 约束下输出稳定、格式规范。结果表明，大语言模型 + 提示词工程 + 后处理的方案在任意排版 PDF 识别上具有明显优势。'))
children.push(h2('7.4 系统功能演示效果展示'))
children.push(p('系统各功能均已上线并通过浏览器验证：学生登录后可查看课表（按学期/周次切换）与成绩（绩点汇总）；教师登录后可通过上传 PDF 完成智能识别导入，预览识别结果后确认入库；管理员登录后可查看统计概览、对用户进行增删改、管理学期。登录页的滑块拼图验证码可在完整背景图上拖动拼图块补齐缺口，交互流畅。'))

// ===== 8 结论 =====
children.push(h1('8 结论'))
children.push(p('本项目设计并实现了一个面向高校的智慧教务系统，覆盖三角色、登录、课表、成绩、个人信息、通知与管理等核心功能，并实现了基于大语言模型的 PDF 成绩单智能识别与自动入库。系统采用 Vue 3 前端与 Cloudflare Worker + D1 后端，全部部署于 Cloudflare，具有部署简单、按需伸缩、全球访问的特点。'))
children.push(p('本项目最大的创新点在于，将大语言模型引入教务数据处理，解决了传统规则方法在任意排版 PDF 识别上的局限，显著提升了成绩录入的效率与鲁棒性。同时，通过提示词工程、温度控制、去重与字段补齐等工程手段，保障了模型输出的稳定性与可靠性。'))
children.push(p('受时间所限，系统仍存在一些不足：接口层尚未引入服务端 Token 鉴权，安全性有待加强；短信登录尚未接入真实短信服务商；系统部署于 Cloudflare 免费网络，中国大陆访问速度受限。后续可在服务端鉴权、短信服务接入、国内托管部署、更多 AI 能力（如扫描件 OCR）等方面进一步扩展。'))

// ===== 致谢 =====
children.push(h1('致谢'))
children.push(p('感谢指导教师在课程设计过程中给予的悉心指导，感谢同学在讨论与测试中的帮助，感谢开源社区提供的 Vue、Cloudflare Workers、unpdf、DeepSeek 等优秀工具与平台，使本项目得以顺利完成。'))

// ===== 参考文献 =====
children.push(h1('参考文献'))
const refs = [
  '几种图像分割阈值选取方法的比较与研究. 陈冬岚, 刘京南, 余玲玲. 机械制造与自动化, 2003.1',
  'Vue.js 官方文档. https://cn.vuejs.org',
  'Cloudflare Workers 官方文档. https://developers.cloudflare.com/workers',
  'Cloudflare D1 官方文档. https://developers.cloudflare.com/d1',
  'DeepSeek API 文档. https://api-docs.deepseek.com',
  'unpdf: PDF 解析库. https://github.com/unjs/unpdf',
  '大语言模型综述. 赵鑫, 李军毅, 等. 计算机学报, 2024',
]
refs.forEach((r, i) => children.push(noIndent(`[${i + 1}] ${r}`)))

// ===== 附录 =====
children.push(h1('附录'))
children.push(h2('附录 A　源程序'))
children.push(p('本项目源码随报告一并提交，主要源码包括：前端 src/ 目录（Vue 组件、Pinia 状态、数据服务、路由），后端 worker/index.ts（全部 API 与 PDF 识别逻辑），scripts/init-db.mjs（数据库建表与种子数据），以及 wrangler.jsonc（部署配置）。'))
children.push(h2('附录 B　实物图'))
children.push(p('本项目为纯软件系统，无硬件实物，系统运行效果以界面截图为准（见 7.4 节的功能演示说明）。'))

// ===== 成绩评定表 =====
children.push(new Paragraph({ children: [], pageBreakBefore: true }))
const cell = (text, w = 2000) => new TableCell({
  children: [new Paragraph({ children: [new TextRun({ text, font: SONG, size: 24 })], alignment: AlignmentType.CENTER })],
  width: { size: w, type: WidthType.DXA },
})
const blankCell = (w = 2000) => cell('', w)
children.push(new Table({
  width: { size: 8000, type: WidthType.DXA },
  columnWidths: [2000, 4000, 2000],
  rows: [
    new TableRow({ children: [new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: '成 绩 评 定 表', font: HEI, size: 28, bold: true })], alignment: AlignmentType.CENTER })], columnSpan: 3 })] }),
    new TableRow({ children: [cell('评 分'), cell('姓 名'), cell('成 绩')] }),
    new TableRow({ children: [blankCell(), blankCell(), blankCell()] }),
    new TableRow({ children: [blankCell(), blankCell(), blankCell()] }),
    new TableRow({ children: [blankCell(), blankCell(), blankCell()] }),
    new TableRow({ children: [blankCell(), blankCell(), blankCell()] }),
    new TableRow({ children: [blankCell(), blankCell(), blankCell()] }),
    new TableRow({ children: [blankCell(), cell('评 分 人'), blankCell()] }),
    new TableRow({ children: [blankCell(), cell('复 评 人'), blankCell()] }),
    new TableRow({ children: [cell('指导老师评价', 2000), new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: '指导老师：　　日期：', font: SONG, size: 24 })] })], columnSpan: 2 })] }),
  ],
}))

const doc = new Document({
  styles: { default: { document: { run: { font: SONG, size: 24 } } } },
  sections: [{ children }],
})

const buf = await Packer.toBuffer(doc)
writeFileSync('C:/Users/28446/Desktop/《人工智能》课程设计报告.docx', buf)
console.log('报告已生成：C:/Users/28446/Desktop/《人工智能》课程设计报告.docx')
