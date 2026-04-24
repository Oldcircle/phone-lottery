# 号码摇号系统 · Phone Lottery

> 面向三大运营商客户活动的手机号摇号工具。纯前端，零后端，离线可用，支持 Windows 桌面端 / 静态 ZIP / 浏览器三种分发方式。

![status](https://img.shields.io/badge/status-stable-brightgreen) ![stack](https://img.shields.io/badge/stack-Vite%208%20%2B%20React%2019%20%2B%20TS-blue) ![license](https://img.shields.io/badge/license-private-lightgrey)

---

## 目录

- [功能特性](#功能特性)
- [快速开始（下载使用）](#快速开始下载使用)
- [典型使用场景](#典型使用场景)
- [完整使用手册](#完整使用手册)
- [管理后台](#管理后台)
- [数据与安全说明](#数据与安全说明)
- [开发与二次开发](#开发与二次开发)
- [构建与分发](#构建与分发)
- [部署到服务器](#部署到服务器)
- [FAQ](#faq)

---

## 功能特性

### 号码池管理
- **手动批量输入**：一次粘贴多个号码，支持空格 / 逗号 / 分号 / 换行任意分隔
- **Excel / CSV 导入**：拖拽 `.xlsx / .xls / .csv` 文件进来，自动扫描所有单元格提取 11 位手机号
- **前缀 + 尾号段批量生成**：例如前缀 `1388888` + 尾号 `0000~9999` 一键生成 1 万个号码
- **自动去重**：基于 IndexedDB 唯一索引，同一号码永远只存一份
- **自动识别运营商**：按号段识别中国移动 / 中国联通 / 中国电信 / 虚拟运营商
- **批次标记**：每次导入可打批次名，方便后续筛选
- **筛选 + 搜索 + 分页**：按运营商、状态（可抽/已抽）、号码片段快速定位
- **批量操作**：多选删除、恢复到"可抽"状态、导出 Excel

### 抽奖引擎
- **无偏抽样**：基于 `crypto.getRandomValues`，保证每个号码被抽中的概率完全相同
- **筛选抽取**：可只在指定运营商、指定前缀的号码中抽
- **数量校验**：抽取数不能超过可抽号码池大小
- **滚动动画**：11 位数字高速滚动，直到定格在中奖号码
- **抽中即出池**：中奖号码自动标记为 `drawn`，下一场不会重复中奖
- **单场多号**：一次可抽 N 个（比如一等奖 1 个 + 二等奖 5 个）

### 大屏展示模式
- **独立路由** `/display`，全屏布局适配会议投影 / LED 大屏
- 深色渐变背景 + 特大字号 + 滚动动画
- 一键全屏，底部操作条可收起
- 多名单网格瀑布式展示

### 历史记录
- **场次归档**：每次抽奖自动保存时间、标题、中奖名单、备注
- **逐场导出 Excel**：每场一个 `.xlsx`，附运营商和批次信息
- **可展开查看名单**

### 管理后台 `/admin`
- **密码登录**（默认 `admin123`，首次登录必须修改）
- **数据维护**：清除已抽号码、恢复全部为可抽、清空历史、清空号码池
- **JSON 备份 / 恢复**：一键导出所有数据为 JSON，在其他设备导入

### 多平台分发
- **Windows 桌面端**：`.exe` 安装包（NSIS）或免安装便携版
- **静态 ZIP**：解压后双击 `index.html` 即用，无需安装任何软件
- **部署上线**：`dist/` 直接扔到 Nginx / Vercel / 对象存储

---

## 快速开始（下载使用）

### 方式 A：Windows 桌面端（推荐）

1. 到本项目 [**Releases 页**](../../releases) 下载：
   - `号码摇号系统-x.y.z-x64-win.exe` — 安装包（NSIS，自动创建桌面/开始菜单快捷方式，可选安装目录）
   - `号码摇号系统-x.y.z-x64-portable.exe` — 便携版（单文件，双击即用，不需安装）
2. 双击运行，就像普通 Windows 软件一样使用。

> 首次启动后，数据保存在系统 `%APPDATA%\号码摇号系统` 目录，卸载前请在应用内「管理后台 → 导出备份 JSON」。

### 方式 B：静态 ZIP（最简单，零依赖）

1. 到 Releases 下载 `phone-lottery-x.y.z-static.zip`
2. 任意目录解压
3. 双击 `index.html`，默认浏览器（Chrome / Edge / Firefox）就会打开系统

> 数据保存在该浏览器的 IndexedDB 里，换浏览器或清缓存会丢失；需跨机器/跨浏览器使用，请用「管理后台 → 导出备份 JSON」迁移。

### 方式 C：浏览器在线（如果你部署到了服务器）

直接访问部署后的 URL，移动端也能用。

---

## 典型使用场景

### 场景 1：老客户答谢会现场抽奖

1. 活动前一天：
   - 导入号码池：运营商 CRM 导出客户手机号 Excel → 拖入【号码池】页面
   - 在【管理后台】导出一份 JSON 备份（防止误操作）
2. 活动当天：
   - 打开【大屏模式】连到会场投影
   - 一等奖抽 1 个 → 二等奖 3 个 → 三等奖 10 个，逐轮进行
   - 每轮结束在【历史记录】导出 Excel 交给主办方

### 场景 2：新号段放号摇号

1. 到【号码池 → 前缀批量生成】：
   - 前缀：`1889999`
   - 尾号位数：`4`
   - 起始 / 结束：`0000 / 9999`
   - 点"生成并导入" → 1 万个号码入池
2. 按批次随机抽 500 个分给营业厅

### 场景 3：按运营商分组抽

活动要求"每家运营商各抽 5 名"：进入【抽奖】页面，运营商筛选选【中国移动】抽 5 个 → 再选【中国联通】抽 5 个 → 再选【中国电信】抽 5 个。每次抽完自动出池，互不影响。

---

## 完整使用手册

### 1. 号码池

#### 手动输入
```
13800138000
13912345678 13888888888
13611112222,13777778888;13555556666
```
所有分隔符（空格、换行、逗号、分号、Tab）都可混用。

#### Excel/CSV 导入
- 支持 `.xlsx / .xls / .csv`
- **不挑表格格式**：扫描所有工作表 / 所有单元格，自动识别其中的 11 位手机号
- 识别规则：去除空白和非数字后，符合 `1\d{10}` 的即入池
- 非法号码、重复号码自动跳过，导入后会提示：`新增 X，重复 Y，无效 Z`

#### 前缀批量生成
- **前缀长度 + 尾号位数 = 11**（否则会提示错误）
- 单次最多生成 10 万个号码（防止误操作把浏览器卡住）
- 示例：前缀 `138888` + 尾号 4 位 + `0000~0099` → 生成 `13888880000` 到 `13888880099`

#### 批次标记
- 导入时填写"批次标记"可以方便后续归类（比如 `VIP客户-2026春`）
- 空值默认取文件名 / 生成前缀

### 2. 抽奖

1. 【本场标题】：抽奖场次命名，历史记录里看得到（可留空，自动用时间戳）
2. 【抽取数量】：最大不超过当前筛选后的可抽数量
3. 【运营商筛选】：多选，不选表示全部
4. 【前缀筛选】：数字前缀（比如 `138`、`1388`），留空表示全部
5. 点【🎲 开始抽奖】：滚动动画 1.5~3 秒 → 定格中奖号码 → 自动写入历史 & 出池

### 3. 大屏模式

- 从顶部导航进入 `/display`
- 点「全屏」按钮进入真·全屏
- 底部操作条输入【本场标题】和【数量】 → 点摇号
- 主显示区呈现首号，其他中奖号以网格瀑布出现
- 支持快捷键：`F11` 全屏（由浏览器提供），`Esc` 退出全屏

### 4. 历史记录

- 按时间倒序展示所有场次
- 点击展开查看中奖名单
- 每场可「导出 Excel」或「删除」
- 删除场次不会回滚号码池状态，如需撤销抽奖请去【管理后台 → 恢复所有号码为可抽】

---

## 管理后台

### 登录
- 默认密码：**admin123**
- 登录态保存在 sessionStorage，关闭浏览器/标签页后需要重新登录
- **首次使用请立即在管理后台修改密码**（≥ 4 位）

### 数据管理

| 操作 | 说明 | 可逆？ |
|------|------|--------|
| 清除已抽号码 | 把状态为 `drawn` 的号码从池中移除，历史记录保留 | 否 |
| 恢复所有号码为可抽 | 把 `drawn / disabled` 全部改回 `active` | 否 |
| 清空所有历史记录 | 删除全部抽奖场次 | 否 |
| 清空号码池 | 删除所有号码（历史里的号码仍可查看） | 否 |

所有"清空类"操作都有二次确认。重要数据请先导出备份。

### 备份与恢复

- **导出备份**：下载 JSON 文件，包含号码池 + 历史记录
- **导入备份**：上传 JSON 文件 → 覆盖当前所有数据（强制确认）

推荐每次活动前后各备份一次。

---

## 数据与安全说明

- **全部数据本地化**：浏览器 IndexedDB 存储，**不上传任何远程服务器**
- **密码存储**：SHA-256 哈希后保存在本地 IndexedDB，无明文
- **随机性保证**：`crypto.getRandomValues` 是浏览器底层 CSPRNG，比 `Math.random()` 安全
- **抽样算法**：Fisher–Yates 变体，时间复杂度 O(k)，满足数学意义上的等概率
- **非"可审计抽奖"**：本系统不做链上见证 / 第三方公证，如需法律级别的抽奖公证请另行接入

---

## 开发与二次开发

### 环境要求
- Node.js 24（仓库内 `.mise.toml` 已锁定；推荐用 [mise](https://mise.jdx.dev) 或 nvm）
- pnpm 10+
- Windows 构建需要 Windows 环境或 CI（本仓库有 GitHub Actions workflow 自动做）

### 本地开发

```bash
git clone <你的 fork 地址>
cd phone-lottery
pnpm install
pnpm dev           # 启动 http://localhost:5173
pnpm test          # 单元测试（vitest，覆盖核心库）
pnpm test:watch    # 监视模式
pnpm lint          # ESLint
pnpm build         # 生产构建到 dist/
pnpm preview       # 预览构建产物
```

### 项目结构

```
phone-lottery/
├── src/
│   ├── App.tsx                 # 路由与 Provider
│   ├── main.tsx                # 入口
│   ├── index.css               # Tailwind v4 + 主题 + 组件类
│   ├── components/
│   │   ├── Layout.tsx          # 顶部导航 + 主布局
│   │   ├── CarrierBadge.tsx    # 运营商徽标
│   │   └── Toast.tsx           # 全局提示
│   ├── pages/
│   │   ├── LotteryPage.tsx     # 首页：抽奖主流程
│   │   ├── PoolPage.tsx        # 号码池管理
│   │   ├── HistoryPage.tsx     # 历史记录
│   │   ├── DisplayPage.tsx     # 大屏模式（/display）
│   │   └── AdminPage.tsx       # 管理后台（/admin）
│   ├── store/
│   │   ├── pool.ts             # 号码池 store
│   │   ├── session.ts          # 抽奖场次 store
│   │   └── auth.ts             # 管理员登录
│   └── lib/
│       ├── db.ts               # Dexie（IndexedDB）
│       ├── phone.ts            # 号码校验、运营商号段、批量生成
│       ├── random.ts           # crypto 无偏抽样
│       ├── excel.ts            # xlsx 解析与导出
│       └── __tests__/          # vitest 单元测试
├── electron/
│   └── main.cjs                # Electron 主进程
├── build/
│   └── icon.svg                # 应用图标源文件
├── scripts/
│   └── zip-static.mjs          # 把 dist/ 打成静态 ZIP
├── .github/workflows/
│   ├── ci.yml                  # 提交 / PR 时跑测试 + 构建
│   └── build-windows.yml       # 打 tag 时构建 Windows 发布物
├── electron-builder.yml        # 桌面端打包配置
├── vite.config.ts
├── tsconfig.app.json
├── CLAUDE.md                   # 给 AI 读的项目说明（source of truth）
├── AGENTS.md                   # → CLAUDE.md 软链接
├── PLAN.md                     # 开发计划
├── STATUS.md                   # 进度快照
└── README.md
```

### 测试

```bash
pnpm test
```

当前覆盖：
- `lib/phone.ts`：号码校验、运营商识别、号码生成 — 15 个用例
- `lib/random.ts`：无偏随机、抽样唯一性 & 边界 — 8 个用例
- 总计 **23 个用例全部通过**

### 修改运营商号段

运营商会定期新增号段。手动维护 `src/lib/phone.ts`：

```ts
const CM_PREFIXES = [ '134', '135', ... ]  // 移动
const CU_PREFIXES = [ '130', '131', ... ]  // 联通
const CT_PREFIXES = [ '133', '149', ... ]  // 电信
const VNO_PREFIXES = [ '162', '165', ... ] // 虚商
```

加完后运行 `pnpm test` 确认现有 case 仍通过。

---

## 构建与分发

### 1. 静态 ZIP（任何人双击即用）

```bash
pnpm pack:static
# → release/phone-lottery-0.1.0-static.zip （约 260KB）
```

产物解压后只有一个 `index.html` + `assets/`，用户直接双击 `index.html` 即可在浏览器运行。

### 2. Windows 桌面端（在 Windows / CI 上执行）

```bash
pnpm electron:build:win
# 生成：
# release/号码摇号系统-0.1.0-x64-win.exe        （NSIS 安装包，约 80MB）
# release/号码摇号系统-0.1.0-x64-portable.exe   （免安装便携版）
```

Mac / Linux 可以构建对应平台版本：
```bash
pnpm electron:build:mac     # .dmg + .zip
pnpm electron:build          # 按本机平台出一份
pnpm electron:build:dir      # 不打包，只出 app 目录（调试用）
```

### 3. Electron 开发模式

```bash
pnpm dev                                 # 启动 Vite 开发服务器
pnpm electron:dev                        # 另开终端，启动 Electron 壳
```

### 4. 自动化 Windows 发布（推荐）

推一个 tag 就能触发 CI 自动构建并发布到 GitHub Releases：

```bash
git tag v0.1.0
git push origin v0.1.0
# → windows-latest runner 自动跑 pnpm test → pnpm electron:build:win → 上传产物到 Release
```

---

## 部署到服务器

### Nginx

```nginx
server {
  listen 80;
  server_name lottery.example.com;
  root /var/www/phone-lottery/dist;

  location / {
    try_files $uri $uri/ /index.html;
  }

  location ~* \.(js|css|svg|png|woff2?)$ {
    expires 7d;
    add_header Cache-Control "public, immutable";
  }
}
```

### Docker

```dockerfile
FROM node:24-alpine AS build
WORKDIR /app
RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
```

### Vercel / Netlify / 对象存储

直接把 `dist/` 目录作为 SPA 部署即可。由于使用 HashRouter，**不需要**配置 fallback 重写规则。

---

## FAQ

### Q1：数据会丢吗？

数据保存在浏览器 IndexedDB。以下情况会丢：
- 清理浏览器缓存 / "删除网站数据"
- 卸载 Electron 桌面端（未导出备份前）
- 换设备 / 换浏览器

**解决**：每次重要活动前，到【管理后台 → 导出备份 JSON】一份留存。

### Q2：最多能导入多少个号码？

测试过 50 万级别导入，浏览器占 ~200MB 内存但响应顺畅。百万级需要注意：
- 文件解析会占 5~15 秒
- 建议分批导入
- 或者修改代码走 Web Worker（未实装，欢迎 PR）

### Q3：抽奖结果可以撤销吗？

可以：【管理后台 → 恢复所有号码为可抽】会把所有 `drawn` 状态重置为 `active`。
如果只是想撤销某一场，从 `release/xxx-backup.json` 恢复即可。

### Q4：可以多人协同吗（一个主持抽、多位评委各自看大屏）？

当前是纯本地数据，不支持跨机同步。如需多机协同：
- 简单方案：主持机开抽，大屏机打开 `/display` 路由投屏（用同一浏览器实例）
- 进阶方案：加一层 Hono + SQLite 后端（见 `PLAN.md` M4），欢迎 PR

### Q5：抽奖是否公正？

- 随机源：`crypto.getRandomValues`（浏览器 CSPRNG，同标准库 `SecureRandom`）
- 抽样算法：Fisher–Yates O(k)，数学上等概率、无偏
- 但**本系统不是法律意义上的公证抽奖**，如需权威见证请接入专业公证机构或区块链服务

### Q6：能识别港澳台或外籍号码吗？

当前只识别中国大陆 11 位手机号（`1\d{10}`）。其他号码会在导入时被判无效跳过。如需支持，扩展 `src/lib/phone.ts` 的正则和号段表。

### Q7：Windows 桌面端能装到 Windows 7 吗？

不能。Electron 41 要求 Windows 10 及以上。Win7 用户请用【静态 ZIP 方式】，在任何现代浏览器（Chrome/Edge/Firefox 新版）里都能用。

### Q8：打包后的 `.exe` 大概多大？

- NSIS 安装包：约 80~90 MB
- 便携版：约 90~100 MB
- 静态 ZIP：约 260 KB（推荐分享给不装桌面软件的同事）

### Q9：报错"This file is not commonly downloaded"怎么办？

Windows SmartScreen 会拦截未数字签名的 `.exe`。两种方案：
- 点「更多信息 → 仍要运行」
- 或者 fork 本项目后在 CI 里配置代码签名证书重新打包

---

## 许可 / License

私有项目，未经作者同意不得用于商业分发。Issue / PR 欢迎。

---

## 致谢

- [Vite](https://vite.dev) / [React](https://react.dev) / [Tailwind CSS](https://tailwindcss.com)
- [Dexie.js](https://dexie.org) — 优雅的 IndexedDB 封装
- [SheetJS](https://sheetjs.com) — 浏览器端 Excel 读写
- [Electron](https://www.electronjs.org) / [electron-builder](https://www.electron.build)
- [Zustand](https://github.com/pmndrs/zustand)
