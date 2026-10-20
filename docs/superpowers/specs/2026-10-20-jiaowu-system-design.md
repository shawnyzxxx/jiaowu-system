# 智慧教务系统 — 设计规格说明

- 日期：2026-10-20
- 状态：待评审
- 技术栈：Vue 3 + TypeScript + Vite + Vue Router + Pinia + Tailwind CSS（纯前端 SPA + 内置 mock 服务层）

## 1. 定位与目标

### 1.1 定位

面向中国高校的「教务系统」前端单页应用（SPA）。参照正方教务系统 SDK（`new-school-sdk` / `school-sdk`）的登录方式，提供多种登录验证方式，覆盖学生、教师、管理员三种角色的核心教务功能。

### 1.2 目标

- 登录页支持**账号密码、滑块验证码、图形验证码、扫码、短信**五种登录/验证方式（覆盖并增强 SDK 的「账号密码 / 滑块 / 图形 / cookie(扫码)」四种）。
- 学生 / 教师 / 管理员三角色，聚焦「课表、成绩、个人信息」三大基础模块。
- 视觉风格：**现代极简**（白底大留白、细描边、克制主蓝）。
- 数据全量 mock，纯前端可运行；登录会话与数据改动使用 localStorage 持久化。

### 1.3 非目标（Out of scope）

- 不接真实正方教务系统后端（school-sdk 仅作登录方式与接口参考，不实际集成）。
- 不做选课/抢课、考试安排、教学评价、培养方案等进阶模块。
- 不做真实短信下发、微信/QQ 扫码（全部前端模拟）。
- 不做移动端 / 小程序（桌面 Web 优先，但保证窄屏下不破版）。

## 2. 角色与权限

| 角色 | 标识 | 可见模块 | 权限说明 |
|---|---|---|---|
| 学生 | `student` | 我的课表、我的成绩、个人信息 | 查看自己的排课与成绩、编辑个人联系方式 |
| 教师 | `teacher` | 授课课表、成绩录入、个人信息 | 查看授课安排；录入/发布所授课程成绩 |
| 管理员 | `admin` | 概览、用户管理、学期管理、个人信息 | 全校开课一览、账号增删停用、学期切换 |

权限通过 Vue Router 的 `beforeEach` 守卫实现：未登录跳 `/login`；`/admin/**` 仅 `admin` 可进；已登录访问 `/login` 自动跳回工作台首页。

## 3. 功能规格

### 3.1 登录页（核心）

登录页为「品牌区 + 登录卡片」两栏布局（窄屏折叠为单栏）。登录卡片顶部为方式切换 Tab：

- **账号登录**：`学号/工号` + `密码`，提交前弹出**二次验证**：滑块验证码或图形验证码（二者可一键切换）。
  - 滑块验证码：拖动滑块将拼图对齐缺口，释放即校验；失败滑块回弹并提示。
  - 图形验证码：4 位字符，点击图片刷新；输入错误高亮。
- **扫码登录**：展示模拟二维码（带刷新按钮与 60s 有效倒计时），模拟「扫码成功，请在手机上确认」的轮询动画。
- **短信登录**：`手机号` + `6 位验证码`，验证码发送按钮带 60s 倒计时（增强项）。

辅助能力：

- **演示账号一键填充**：卡片下方三枚按钮（学生 / 教师 / 管理员），点击填入对应演示账号密码。
- 错误态：空字段、密码错误、验证码错误、账号被停用，分别内联提示 + Toast。

### 3.2 课表

- 周视图网格：列 = 周一至周日，行 = 第 1–12 节（可折叠为第 1–8 节）。
- 课程卡片按课程配色，显示课程名、教师、教室、周次。
- 学期切换器（下拉选择学期），默认当前学期。
- 角色差异：
  - 学生：我的课表。
  - 教师：授课课表（课程卡额外显示授课班级）。
  - 管理员：全校开课一览（可按学院/教师筛选，只读）。

### 3.3 成绩

- **学生**：成绩列表（课程名、学分、成绩、绩点、学期）+ 汇总卡片（平均学分绩点 GPA、总学分、已修课程数），支持按学期筛选。
- **教师**：成绩录入页——先选所授课程与授课班级，展示该班学生名单，逐人录入**百分制成绩（0–100）**，系统自动换算绩点与五级等第；草稿保存，发布后学生端可见。
- **管理员**：成绩管理——按学期/课程查看成绩发布状态，可归档。

绩点采用 4.0 制（详见 §4 成绩字段），平均学分绩点 = Σ(绩点 × 学分) / Σ(学分)。

### 3.4 个人信息

- 头像（占位色块 + 姓名首字）、姓名、学号/工号、角色徽标。
- 学生：学院、专业、班级、入学年份、培养层次。
- 教师：学院、职称、授课方向。
- 联系方式：手机、邮箱，支持编辑（持久化到 localStorage）。
- 修改密码（模拟，本地校验）。

### 3.5 管理员管理面

- **概览仪表盘**：统计卡片（学生数、教师数、课程数、本学期开课数）+ 近期通知列表。
- **用户管理**：按角色/关键词筛选，新增用户（模拟），启用/停用。
- **学期管理**：学期列表，切换当前学期（全局生效）。

## 4. 数据模型（mock）

实体均为 TypeScript 接口，mock 数据放 `src/mock/`。

### 4.1 User（用户）

`id`（学号/工号）、`role`、`password`、`name`、`college`（学院）、`major`（专业，学生）、`className`（班级，学生）、`title`（职称，教师）、`admissionYear`（入学年份，学生）、`phone`、`email`、`avatarColor`、`status`（`active | disabled`）。

### 4.2 Course（课程）

`id`、`code`（课程号）、`name`、`credits`（学分）、`college`、`teacherId`。

### 4.3 Schedule（排课）

`id`、`courseId`、`teacherId`、`classIds[]`（授课班级）、`dayOfWeek`（1–7）、`startSlot`/`endSlot`（节次 1–12）、`weeks`（周次字符串，如 `"1-16"`）、`location`（教室）。

### 4.4 Grade（成绩）

`id`、`studentId`、`courseId`、`term`、`score`（百分制 0–100）、`gpa`（绩点）、`status`（`draft | published | archived`）。

绩点映射：`>=90 → 4.0`，`85–89 → 3.7`，`82–84 → 3.3`，`78–81 → 3.0`，`75–77 → 2.7`，`72–74 → 2.3`，`68–71 → 2.0`，`64–67 → 1.5`，`60–63 → 1.0`，`<60 → 0`。

五级等第（仅展示辅助）：`>=90 优秀`，`80–89 良好`，`70–79 中等`，`60–69 及格`，`<60 不及格`。

### 4.5 Semester（学期）

`id`、`name`（如 `"2024-2025学年第二学期"`）、`order`、`current`（布尔）。

### 4.6 Notification（通知，管理员用）

`id`、`title`、`content`、`createdAt`、`targetRole`（可选，为空表示全校）。

### 4.7 mock 数据规模

6 个学院、约 12 个专业、40+ 门课程、3 个学期、约 60 名学生、约 15 名教师、1 名管理员，覆盖三角色的课表/成绩/个人信息数据。

## 5. 技术架构

### 5.1 分层

- `views/`：页面组件（登录、课表、成绩、个人信息、管理端）。
- `stores/`：Pinia 状态（`auth`、`schedule`、`grades`、`profile`、`semester`）。
- `services/`：异步 mock 服务层，模拟网络延迟（100–400ms），暴露与真实后端同形的函数（登录、取课表、取成绩、录入成绩、用户管理、学期管理）；未来可整体替换为真实 HTTP 调用。
- `mock/`：造数数据（纯数据，不含逻辑）。
- `components/`：`ui/`（基础控件）、`layout/`（应用外壳）、`login/`、`schedule/`、`grades/`、`profile/`、`admin/`。
- `router/`：路由与守卫。
- `styles/`：设计 tokens。

### 5.2 状态与持久化

- 登录会话：`auth` store 写入 localStorage（key `jw.auth`），刷新后保持登录。
- 数据改动（教师录入成绩、资料编辑、用户增删、学期切换、通知）经 service 写入 localStorage 覆盖层，读取时合并到 mock 基线。

## 6. 设计系统（现代极简）

### 6.1 色板

- 背景：`#ffffff`（页面）、`#fafafa`（区块）。
- 文本：主 `#18181b`、次 `#52525b`、弱 `#a1a1aa`。
- 边框：`#e4e4e7`。
- 主蓝：`#2563eb`（hover `#1d4ed8`），浅底 `#eff6ff`。
- 语义色：成功 `#16a34a`、错误 `#dc2626`、警告 `#d97706`。
- 课表配色：一套 8 色的低饱和色板（每门课程按哈希取色），背景淡色 + 深色文字。

### 6.2 排版

- 字体栈：`-apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif`。
- 字号：`12 / 13 / 14 / 16 / 20 / 24 / 30`；字重 `400 / 500 / 600 / 700`。
- 标题克制（不过大），正文紧凑，靠留白与层级区分，而非加粗加色。

### 6.3 间距、圆角、阴影、动效

- 间距：4px 基准网格（`4 / 8 / 12 / 16 / 24 / 32 / 48`）。
- 圆角：`sm 6px / md 10px / lg 14px`。
- 阴影：仅两级极淡阴影（悬浮 `0 1px 2px rgba(0,0,0,.04)`、卡片 `0 1px 3px rgba(0,0,0,.06)`）。
- 动效：`150ms ease` 的 hover/焦点过渡；滑块验证码为可拖拽交互动画。

## 7. 目录结构

```
jiaowu-system/
  docs/superpowers/specs/
  index.html
  package.json
  vite.config.ts
  tsconfig.json
  tailwind.config.ts
  src/
    main.ts
    App.vue
    router/index.ts
    stores/          auth.ts schedule.ts grades.ts profile.ts semester.ts
    services/        http.ts auth.ts schedule.ts grades.ts user.ts semester.ts
    mock/            users.ts courses.ts schedule.ts grades.ts semesters.ts notifications.ts
    components/
      ui/            Button.vue Input.vue Card.vue Badge.vue Modal.vue Toast.vue EmptyState.vue StatCard.vue Tabs.vue Select.vue Avatar.vue
      layout/        AppShell.vue Sidebar.vue Topbar.vue
      login/         LoginForm.vue SliderCaptcha.vue ImageCaptcha.vue QrLogin.vue SmsLogin.vue DemoAccountPicker.vue
      schedule/      ScheduleGrid.vue CourseCard.vue SemesterSwitcher.vue
      grades/        GradeTable.vue GpaSummary.vue GradeEntryForm.vue ScoreInput.vue
      profile/       ProfileCard.vue EditProfileDialog.vue
      admin/         AdminDashboard.vue UserTable.vue SemesterManager.vue NotificationManager.vue
    views/
      LoginView.vue
      ScheduleView.vue
      GradesView.vue
      ProfileView.vue
      admin/         AdminDashboardView.vue AdminUsersView.vue AdminSemestersView.vue
    styles/tokens.css
```

## 8. 错误处理与鉴权

- 登录校验：空字段、密码错误、验证码错误、账号停用——内联提示 + Toast，且不泄露「账号是否存在」。
- 路由守卫：`beforeEach` 校验会话与角色；无权限访问管理端跳回工作台并 Toast 提示。
- 表单：统一受控校验，错误态红色描边 + 辅助文案。
- 服务层：mock 服务统一返回 `{ ok, data, error }` 或抛错，页面统一 `try/catch` 兜底展示错误。

## 9. 测试与验收

### 9.1 测试

- 纯函数单测（Vitest）：绩点映射、平均学分绩点计算、课表按周/天过滤。
- 浏览器冒烟（dev server + 浏览器）：三角色各走一遍「登录 → 课表 → 成绩 → 个人信息」；管理员额外走「概览 → 用户管理 → 学期管理」；验证登录页五种方式与错误态。

### 9.2 验收标准

1. 登录页五种方式可切换，滑块/图形验证码可交互，演示账号一键填充，错误态正确。
2. 三角色登录后进入对应工作台，模块与数据正确对应角色。
3. 课表周视图按学期/周切换，课程按颜色区分。
4. 成绩页绩点计算正确，教师可录入并发布成绩且刷新后保留。
5. 管理员可管理用户与学期，学期切换全局生效。
6. 现代极简视觉：白底、细描边、克制主蓝、大留白。
7. `npm run dev` 无报错、`npm run build` 通过。
8. 部署到 Cloudflare Pages，公网 `*.pages.dev` URL 可访问。

## 10. 部署与发布（Cloudflare Pages）

- **形态**：纯静态 SPA，`npm run build` 产出 `dist/`，部署到 Cloudflare Pages（静态托管，无需后端）。
- **SPA 路由**：`public/_redirects` 写入 `/* /index.html 200`，保证前端路由深链接刷新可用。
- **部署方式**：`wrangler pages deploy dist --project-name jiaowu-system`（Direct Upload，本地直传）。
- **公网地址**：`https://jiaowu-system.pages.dev`（项目名可改）。
- **前置条件**：本机 wrangler 已 OAuth 登录且具备 workers 写权限（已满足）。
- **更新流程**：改动后 `npm run build && wrangler pages deploy dist --project-name jiaowu-system`。
