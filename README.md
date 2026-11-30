# 智慧教务系统 · 部署说明

## 一、这是什么

一个面向中国高校的教务管理系统（学生 / 教师 / 管理员三种角色），包含登录、课表、成绩、个人信息、通知、PDF 智能导入等功能。前后端全部部署在 Cloudflare 上。

## 二、部署前的准备

1. 安装 **Node.js**（LTS 版）：https://nodejs.org
2. 有一个 **Cloudflare 账号**（免费即可）

## 三、一键部署

双击运行 **`一键部署.bat`**，脚本会自动完成：

1. 检查 Node.js
2. 安装依赖（`npm install`，首次较慢）
3. 检查 Cloudflare 登录（首次会弹出浏览器让你登录）
4. 初始化数据库（自动建表 + 灌入演示数据；若数据库不存在会自动创建）
5. 构建前端
6. 部署到 Cloudflare Workers

部署完成后，终端会显示访问地址（形如 `https://jiaowu-gateway.你的账号.workers.dev`）。

> 首次运行请耐心等待，`npm install` 和登录需要一点时间。

## 四、部署后需要配置的（可选）

| 项 | 位置 | 说明 |
|---|---|---|
| DeepSeek API Key | Cloudflare 环境变量 `DEEPSEEK_API_KEY` | 用于 PDF 智能识别；需用 `npx wrangler secret put DEEPSEEK_API_KEY` 配置 |
| Turnstile 站点密钥 | `src/config.ts` | 已内置；需在 Turnstile 后台把部署域名加入白名单 |
| 短信服务商 | `worker/index.ts` 的 `handleSmsSend` | 未接，验证码以联调模式显示在页面 |

## 五、演示账号

| 角色 | 账号 | 密码 |
|---|---|---|
| 学生 | `2024010101` | `123456` |
| 教师 | `T2021001` | `123456` |
| 管理员 | `admin` | `admin123` |

## 六、日常更新

改了代码后重新部署，只需运行：

```bash
npm run build
npx wrangler deploy
```

或直接再双击 `一键部署.bat`（依赖已装好时会跳过安装）。

## 七、常用命令

```bash
npm run dev      # 本地开发
npm test         # 运行单元测试
npm run build    # 生产构建
npx wrangler deploy   # 部署到 Cloudflare
```
