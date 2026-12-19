<p align="center">
  <img src="web/public/logo.svg" width="96" alt="infinite-canvas logo">
</p>

<h1 align="center">无限画布 · 二开版 (infinite-canvas)</h1>

<p align="center">
  <a href="https://github.com/BEelzebub594/infinite-canvas"><img src="https://img.shields.io/badge/GitHub-BEelzebub594%2Finfinite--canvas-2563eb?style=flat-square&logo=github" alt="GitHub"></a>
  <a href="VERSION"><img src="https://img.shields.io/badge/version-v0.8.6-2563eb?style=flat-square" alt="Version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-f97316?style=flat-square" alt="License"></a>
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-16.2-000000?style=flat-square&logo=nextdotjs" alt="Next.js"></a>
  <a href="https://go.dev/"><img src="https://img.shields.io/badge/Go-1.25-00add8?style=flat-square&logo=go&logoColor=white" alt="Go"></a>
</p>

本仓库是 [tigerowo/infinite-canvas](https://github.com/tigerowo/infinite-canvas)（v0.8.6）的二次开发分支。在保留上游「Next.js 前端 + Go 后端 + 单容器部署」架构的基础上，做了一个更适合小团队内部使用 / 对外提供生图服务的精简版本：**只保留生图工作台、提示词库、我的素材**，并补齐了**强制登录、邀请码注册、算力点计费、AI 调用日志图片预览**等能力。

## 与原版的差异

### 1. 功能精简为「生图工作台」
- 导航仅保留 **生图工作台 / 提示词库 / 我的素材**
- 首页 `/` 跳转到登录页，登录后进入 `/image`
- 画布、视频创作台、音乐创作台、工作流等入口已隐藏，直接访问这些路径会被重定向回 `/image`（后端 API 未删，需要时可按下面的「同步上游」方式恢复入口）
- 后台管理 `/admin` 保留

### 2. 登录是第一页面，未登录不可用
- 未登录访问任何页面都会跳转到 `/login?redirect=原路径`
- 登录成功（含注册成功）后整页跳转到目标页（默认 `/image`）
- 已登录访问 `/` 或 `/login` 自动进入 `/image`
- 登录页不再出现 Linux.do 登录按钮与相关文案（后端 OAuth 接口保留）

### 3. 邀请码注册机制
- 新用户注册必须填写**一次性邀请码**（`invite_codes` 表，原子消费，注册失败自动释放）
- 后台新增「邀请码」页面（`/admin/invite-codes`）：批量生成 1-100 个带备注的邀请码（格式 `IC-XXXXXXXX`）、一键复制、状态 / 使用者 / 时间展示、删除
- 系统设置 → 权限与登录 → 「注册需要邀请码」开关（默认开启）
- Linux.do 等 OAuth 首次登录建号同样要求邀请码

### 4. 算力点计费与邀请赠送
- 邀请码注册成功即赠送算力点，默认 **100 点**，可在「系统设置 → 权限与登录 → 邀请码注册赠送算力点」修改
- 每次走**云端渠道（后台渠道）**调用模型会按单价扣点，单价在「系统设置 → 模型与算力 → 模型／工作流算力点」配置（例如生图每张 1 点）
- 余额不足直接拒绝；调用失败自动返还；「算力点日志」记录调整 / 消费 / 返还
- 用户使用「本地直连」自带 Key 调用不扣点；管理员在「用户管理」里可直接调整用户算力点

### 5. AI 调用日志返回详情图片化
- 保存 AI 调用日志前，把响应里的 `b64_json` / `data:image/...;base64,` 解码落盘到 `data/logs/ai-calls/images/`，日志中只保留 `/api/ai-log-image/<file>` 地址
- 新增 `GET /api/ai-log-image/:name` 提供图片访问；清理旧日志时同步清理过期图片
- JSON 响应捕获上限提升到 32MB（流式仍 64KB）
- 后台「AI 调用日志 → 返回详情」直接把图片渲染成缩略图，点击可看原图

### 6. 界面去推广
- 移除顶部站点公告广告栏
- 移除模型渠道预设里的返利 / 推广链接（`aff=`、`ref=`、`ytag=` 等）、赞助商预设卡片、推广文案与外部托管图标；「获取 Key」外链按钮一并去掉
- 顶栏 GitHub 图标、版本检查拉取地址、Codex 插件市场地址均指向本仓库

### 7. 国内环境构建优化
- `Dockerfile` 中 Alpine apk 源替换为清华源，Go 模块代理使用 `goproxy.cn`
- 在 Docker Desktop 中构建时如遇容器内无法联网，请把 Docker 代理配置为 `host.docker.internal:<代理端口>`（容器内 `127.0.0.1` 指向容器自身，不是宿主机）

## 快速开始

```bash
git clone https://github.com/BEelzebub594/infinite-canvas.git
cd infinite-canvas
cp .env.example .env
# 修改 .env 中的 ADMIN_PASSWORD、JWT_SECRET
docker compose up -d
```

访问 `http://localhost:3000`，使用 `.env` 里的 `ADMIN_USERNAME / ADMIN_PASSWORD` 登录。
首次部署建议把 `docker-compose.yml` 的端口映射改为你需要的外部端口（例如 `"3300:3000"`），并去掉 `pull_policy: always` 以便使用本地构建的镜像。

### 环境变量（`.env`）

| 变量 | 说明 |
|---|---|
| `ADMIN_USERNAME` | 管理员用户名，首次启动自动创建 |
| `ADMIN_PASSWORD` | 管理员密码，首次启动自动创建，务必修改 |
| `JWT_SECRET` | JWT 签名密钥，正式部署务必修改为随机长字符串 |
| `JWT_EXPIRE_HOURS` | 登录态有效期（小时），默认 168 |
| `STORAGE_DRIVER` | `sqlite` / `mysql` / `postgres` |
| `DATABASE_DSN` | 数据库连接串，Docker 部署建议 `/app/data/infinite-canvas.db` |

### 本地开发

```bash
# 后端
cp .env.example .env
go run .

# 前端（另开终端）
cd web
bun install
bun run dev
```

### 源码构建镜像

```bash
cp .env.example .env
docker compose -f docker-compose.local.yml up -d --build
```

跨架构（如在 Apple Silicon 上构建 amd64 镜像给 x86 服务器）：

```bash
docker buildx build --platform linux/amd64 -t ghcr.io/tigerowo/infinite-canvas:lite --load .
```

## 首次使用

1. 登录管理员账号，进入 `后台 → 模型渠道`，配置模型渠道（Base URL、API Key、模型、协议）
   - 也可以以 `openai` 协议接入任意 OpenAI 兼容的图片 / 视频服务
   - 建议由后台渠道统一转发，用户端在「模型与设置」里切到「云端渠道」，避免浏览器跨域和 Key 泄露
2. 进入 `后台 → 模型与算力`，为模型配置算力点单价
3. 进入 `后台 → 权限与登录`，确认「注册需要邀请码」已开启，并设置「邀请码注册赠送算力点」
4. 进入 `后台 → 邀请码`，生成邀请码发给新用户
5. 新用户在登录页切到「注册」，填写用户名、密码、邀请码完成注册，自动获得赠送算力点
6. 需要提示词库时，进入 `后台 → 提示词库` 拉取开源提示词源

## 与上游同步

本仓库的 `upstream` 指向官方仓库：

```bash
git fetch upstream
git rebase upstream/main   # 或 git merge upstream/main
git push
```

注意：上游更新后可能覆盖本分支的精简与功能改动，合并时需处理冲突并重新构建镜像。

## 文档

- [功能介绍](docs/overview/features.md)
- [部署说明](docs/overview/docker.md)
- [画布节点操作手册](docs/canvas/canvas-node-manual.md)
- [画布快捷键](docs/canvas/canvas-shortcuts.md)
- [待办事项](docs/progress/todo.md)
- [后端数据库说明](docs/backend/backend-database.md)
- [系统配置数据结构](docs/backend/system-settings.md)
- [接口响应约定](docs/backend/api-response.md)

## 开源协议与致谢

本项目沿用上游协议 **GNU Affero General Public License v3.0**，见 [LICENSE](LICENSE)。二次分发请遵循 AGPL-3.0 并保留原作者署名。

- 上游仓库：[tigerowo/infinite-canvas](https://github.com/tigerowo/infinite-canvas)
- 更早版本：[basketikun/infinite-canvas](https://github.com/basketikun/infinite-canvas)、[HuFakai/infinite-canvas](https://github.com/HuFakai/infinite-canvas)
