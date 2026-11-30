# 智慧教务系统

一个面向中国高校的教务管理系统，支持**多种登录验证方式**（账号密码 / 短信验证码 / 图形验证码 / 滑块验证码 / 扫码登录 / Turnstile 人机验证），包含学生、教师、管理员三种角色，以及课表、成绩、个人信息、通知、AI 成绩识别等功能。

> 前端 Vue 3 单页应用 + Cloudflare Workers 后端 + D1 数据库，全栈部署在 Cloudflare 上。

## 📸 界面预览

![登录页](docs/screenshots/login.png)

---

## ✨ 功能特性

### 多验证方式登录

| 登录方式 | 说明 |
|---|---|
| 账号密码 | 学生 / 教师 / 管理员三类账号 |
| 短信验证码 | 阿里云号码认证（未配置则降级为联调模式） |
| 图形验证码 | 图片字符验证码 |
| 滑块验证码 | 真实拼图滑块（服务端校验） |
| 扫码登录 | 二维码 + 手机端确认 |
| Turnstile | Cloudflare 人机验证 |

### 三种角色

- **学生**：查看课表、成绩、绩点、个人信息，接收通知
- **教师**：查看课表、录入成绩（支持 CSV / PDF 智能导入）
- **管理员**：数据概览、用户管理、学期管理、通知发布

### 核心模块

- **课表**：多学期 / 周课表，学期切换
- **成绩**：成绩查询、GPA 汇总、CSV 导入、PDF 智能识别导入
- **个人信息**：资料查看与编辑、修改密码
- **通知**：轮播通知栏
- **AI 成绩识别**：上传成绩单 PDF，由 DeepSeek 自动提取学号、姓名、成绩并入库

---

## 🛠 技术栈

| 层 | 技术 |
|---|---|
| 前端框架 | Vue 3 + TypeScript + Vite |
| 状态管理 | Pinia |
| 路由 | Vue Router |
| 样式 | Tailwind CSS 4 |
| 后端 | Cloudflare Workers |
| 数据库 | Cloudflare D1 (SQLite) |
| AI | DeepSeek API（PDF 成绩识别） |
| PDF 解析 | unpdf |
| 测试 | Vitest |
| 部署 | Wrangler（Cloudflare） |

---

## 🚀 快速开始

### 本地开发

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量（可选）
cp .dev.vars.example .dev.vars
# 编辑 .dev.vars，填入你的 DeepSeek API Key 等

# 3. 启动开发服务器
npm run dev
```

### 常用命令

```bash
npm run dev       # 本地开发
npm run build     # 生产构建
npm test          # 运行单元测试
npx wrangler deploy  # 部署到 Cloudflare
```

---

## ☁️ 部署到 Cloudflare

### 一键部署

双击运行 **`一键部署.bat`**，脚本会自动完成：

1. 检查 Node.js
2. 安装依赖
3. 检查 Cloudflare 登录
4. 初始化 D1 数据库（建表 + 演示数据）
5. 构建前端
6. 部署到 Cloudflare Workers

### 手动部署

```bash
# 1. 登录
npx wrangler login

# 2. 初始化数据库
node scripts/init-db.mjs

# 3. 配置密钥（生产环境，推荐用 secret，不写入代码/仓库）
npx wrangler secret put DEEPSEEK_API_KEY

# 4. 构建 + 部署
npm run build
npx wrangler deploy
```

---

## 🔑 环境变量配置

| 变量 | 用途 | 必填 | 配置方式 |
|---|---|---|---|
| `DEEPSEEK_API_KEY` | PDF 成绩智能识别 | 否（不配置则 AI 识别不可用） | 本地填 `.dev.vars`；生产用 `npx wrangler secret put DEEPSEEK_API_KEY` |
| `SMS_ACCESS_KEY_ID` | 阿里云短信 AccessKeyId | 否 | 同上 |
| `SMS_ACCESS_KEY_SECRET` | 阿里云短信 AccessKeySecret | 否 | 同上 |
| `SMS_SIGN_NAME` | 阿里云短信签名 | 否 | 同上 |
| `SMS_TEMPLATE_CODE` | 阿里云短信模板 | 否 | 同上 |

> **重要**：密钥一律通过环境变量 / Cloudflare Secret 注入，**不要硬编码进源码或提交到 Git 仓库**。参考 `.dev.vars.example`。

---

## 📂 项目结构

```
├── src/                    # 前端源码
│   ├── api/                # API 类型与客户端
│   ├── components/         # 组件（admin/grades/layout/login/notification/profile/schedule/ui）
│   ├── lib/                # 工具函数（captcha/gpa/schedule）
│   ├── mock/               # 演示数据
│   ├── router/             # 路由
│   ├── services/           # 服务层（auth/grades/notifications/schedule/semester/user）
│   ├── stores/             # Pinia 状态
│   ├── views/              # 页面（登录/课表/成绩/个人信息/管理员）
│   └── config.ts           # 前端配置（Turnstile 站点密钥）
├── worker/                 # Cloudflare Workers 后端
│   └── index.ts            # 全部后端逻辑（登录/AI 识别/短信/成绩/课表）
├── scripts/                # 部署与数据脚本（init-db/seed/migrate 等）
├── wrangler.jsonc          # Cloudflare 配置（D1 绑定、AI 绑定）
├── .dev.vars.example       # 环境变量示例
└── 一键部署.bat            # 一键部署脚本
```

---

## 👤 演示账号

| 角色 | 账号 | 密码 |
|---|---|---|
| 学生 | `2024010101` | `123456` |
| 教师 | `T2021001` | `123456` |
| 管理员 | `admin` | `admin123` |

---

## 📄 License

MIT
