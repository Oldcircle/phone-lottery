# STATUS（会话交接）

**最后更新**：2026-04-24

## 当前进度

- ✅ M1 脚手架 + 数据层
- ✅ M2 核心功能（号码池 / 抽奖 / 历史 / 管理后台 / 大屏）
- ✅ 单元测试 23/23 通过
- ✅ 改用 HashRouter + 相对 base，dist/ 可双击运行
- ✅ Electron 桌面端封装，本地 mac dir build 通过
- ✅ GitHub Actions（CI + Windows 构建）就绪
- ✅ 首次发布 v0.1.1：[Releases](https://github.com/Oldcircle/phone-lottery/releases/tag/v0.1.1)

## 下一步入口

### 实机冒烟（建议）
1. `pnpm dev` 打开 http://localhost:5173 走一遍：
   - `/pool`：手动 3 个 + 前缀生成 `1388888 + 0000~0019` + 拖一个 Excel
   - `/`：抽 5 个，看动画 / 名单 / 出池
   - `/history`：导出 Excel
   - `/admin`：`admin123` 登录 → 改密 → 备份 JSON
   - `/display`：全屏摇一场
2. 下载 v0.1.1 的 .exe 在 Windows 实机跑一遍（或者让用户帮跑）

### 发新版本
```bash
# 1. 改 package.json version
# 2. git commit -am "release vX.Y.Z" && git push
# 3. git tag vX.Y.Z && git push origin vX.Y.Z
# CI 会自动构建 win 包并发布到 GitHub Releases
```

### 后续可选（M3/M4，见 PLAN.md）
- 大数据量（>5w）抽奖性能实测
- 大屏中奖音效 / 语音播报
- PWA 离线安装
- Hono+SQLite 后端版（多机协同场景）

## 阻塞

无。

## 备注

- **GitHub**：https://github.com/Oldcircle/phone-lottery
- **当前版本**：v0.1.1
- 默认管理员密码：`admin123`（首次登录后务必改）
- 所有数据在浏览器本地，换机/清缓存前记得备份（管理后台 → 导出备份 JSON）
- CI 跑过 Node 20 deprecation 警告（非阻塞，2026-09 之前可顺手把 actions 升到支持 Node 24 的版本）
