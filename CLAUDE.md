# Phone Lottery（号码摇号系统）

## 概述

面向三大运营商客户的号码摇号工具。支持 Excel/CSV 导入、手动批量录入、前缀+尾号段生成三种号码池输入方式；支持自定义抽奖数量、运营商/前缀筛选、抽中自动出池；内置管理后台和大屏展示模式。

纯前端 SPA，所有数据持久化在浏览器 IndexedDB，无后端依赖。

## 技术栈

- 语言: TypeScript 6
- 构建: Vite 8 + React 19
- 路由: react-router-dom 7
- 样式: Tailwind CSS 4（`@tailwindcss/vite` 插件；主题配色写在 `src/index.css`）
- 状态: Zustand
- 持久化: Dexie (IndexedDB)
- Excel: SheetJS (`xlsx`)
- 工具: clsx
- 包管理器: pnpm
- Node: 24（由工作区 mise 统一管理）

## 项目结构

```
src/
├── App.tsx                # 路由与全局 provider
├── main.tsx
├── index.css              # Tailwind + 主题变量 + 组件类
├── components/
│   ├── Layout.tsx         # 主布局 + 顶部导航
│   ├── CarrierBadge.tsx   # 运营商徽标
│   └── Toast.tsx          # 全局提示
├── pages/
│   ├── LotteryPage.tsx    # 首页：抽奖主流程
│   ├── PoolPage.tsx       # 号码池管理
│   ├── HistoryPage.tsx    # 历史抽奖记录
│   ├── DisplayPage.tsx    # 大屏展示模式（/display 独立布局）
│   └── AdminPage.tsx      # 管理后台（密码保护）
├── store/
│   ├── pool.ts            # 号码池 store
│   ├── session.ts         # 抽奖场次 store
│   └── auth.ts            # 管理员登录（SHA-256 + sessionStorage）
└── lib/
    ├── db.ts              # Dexie 数据库定义
    ├── phone.ts           # 号码校验、运营商识别、前缀生成
    ├── random.ts          # 基于 crypto.getRandomValues 的无偏抽样
    └── excel.ts           # Excel/CSV 解析与导出
```

## 开发命令

- 安装依赖: `pnpm install`
- 启动开发: `pnpm dev`（默认 http://localhost:5173）
- 类型检查 + 构建: `pnpm build`
- 预览构建产物: `pnpm preview`
- Lint: `pnpm lint`

## 约定

- 路径别名 `@/*` → `src/*`
- tsconfig 启用 `verbatimModuleSyntax` + `erasableSyntaxOnly`：所有仅用于类型的 import 必须使用 `import type`，不写 enum/namespace/参数属性
- 管理员默认密码 `admin123`，首次使用后从管理后台修改；密码哈希存在 IndexedDB `settings` 表
- 所有用户数据（号码池、历史）都在 IndexedDB，不上传任何远程服务
- 号码去重按 `phone` 字段唯一索引（Dexie `&phone`）

## 活跃文档

- PLAN.md — 整体开发计划（阶段划分）
- STATUS.md — 进度快照（上次更新: 2026-04-24）

## 首次运行记录

- 2026-04-24 创建：Vite + React + TS + Tailwind v4 脚手架
- `pnpm build` ✅，`pnpm test` ✅ 23/23 通过
- `pnpm electron:build:dir` 本地 mac 包验证通过
- HashRouter + 相对 base path，dist/ 双击 `index.html` 可直接运行

## 首次发布记录

- 2026-04-24 首次 GitHub 发布
- **GitHub 仓库**：https://github.com/Oldcircle/phone-lottery （public）
- **本地源目录** = **仓库根目录**（无 monorepo 映射）
- **当前版本**：v0.1.1
- **Release 产物**（GitHub Actions windows-latest 自动构建）：
  - `phone-lottery-0.1.1-setup-x64.exe` — NSIS 安装包（98MB）
  - `phone-lottery-0.1.1-portable-x64.exe` — 免安装便携版（98MB）
  - `phone-lottery-0.1.1-static.zip` — 静态站点（解压后双击 index.html 即用）
- **发版方式**：本地改 `package.json` 版本 → 提交 → `git tag vX.Y.Z && git push origin vX.Y.Z` → CI 自动构建并推送到 Releases
