# 安徽继续教育在线刷课助手

[![Version](https://img.shields.io/badge/version-1.1.0-blue.svg)](https://github.com/struggle322440/ahjxjy-helper)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-Compatible-orange.svg)](https://www.tampermonkey.net/)

一款用于**安徽继续教育在线平台**（ahjxjy.cn）的自动刷课油猴脚本，内置反检测、自动播放、自动跳转和精美控制面板。

## ✨ 功能特性

| 功能 | 描述 |
|------|------|
| 🎬 自动播放 | 自动播放视频课程，DPlayer 兼容，防暂停 |
| ⚡ 倍速播放 | 支持 1x - 16x 倍速，面板实时切换 |
| 🔇 自动静音 | 自动静音播放，不影响其他工作 |
| ⏭ 自动跳转 | 当前视频播完后自动切换到下一讲，支持刷完整门课程 |
| 🛡️ 反检测 | 伪装页面可见性、焦点状态，防止 isStudy:false |
| 💪 异常处理 | 自动关闭弹窗 + API 上报失败自动重试（502/超时） |
| 🎨 控制面板 | 渐变紫色 UI + 拖拽移动 + 最小化 + 实时进度 |
| 💾 配置持久化 | 设置自动保存到 localStorage，刷新/重启浏览器后恢复 |
| 📋 运行日志 | 实时日志面板，可展开/折叠/清空 |

## 🚀 快速开始

### 第一步：安装 Tampermonkey

在浏览器中安装 Tampermonkey（油猴）扩展：

| 浏览器 | 下载链接 |
|--------|----------|
| Chrome | [Chrome 网上应用店](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo) |
| Firefox | [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/tampermonkey/) |
| Edge | [Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd) |
| Safari | [App Store](https://apps.apple.com/app/tampermonkey/id1482490089) |

### 第二步：安装脚本

**方式一：一键安装（推荐）**

> 复制以下链接，在浏览器中打开，Tampermonkey 会自动弹出安装提示：

```
https://github.com/struggle322440/ahjxjy-helper/raw/master/ahjxjy-helper.user.js
```

**方式二：手动安装**

1. 点击浏览器右上角 Tampermonkey 图标 → **管理面板**
2. 点击 **+**（添加新脚本）
3. 打开 [ahjxjy-helper.user.js](ahjxjy-helper.user.js)，复制全部内容
4. 粘贴到编辑器中，**Ctrl+S** 保存

### 第三步：开始使用

1. 访问 [jxjynew.ahjxjy.cn](https://jxjynew.ahjxjy.cn) 并登录
2. 进入任意课程的学习页面
3. 约 1.5 秒后右上角自动出现 **🎓 AH刷课 v1.1** 控制面板
4. 脚本会自动播放视频，播完自动跳下一讲

## 🎮 控制面板

```
┌─────────────────────────────────┐
│ 🎓 AH刷课 v1.1              [−] │ ← 渐变紫色（#667eea→#764ba2）
├─────────────────────────────────┤
│ 当前视频  #5/40 第05讲_绪论上   │ ← 白色主体
│ ████████████░░░░ 67%            │
│ 05:46/08:36                     │
│ T1 ● T2 ● T3 ● T4 ●            │ ← 模块状态指示灯
│                                 │
│ 播放速度: [2x ▼]               │ ← 1x/1.5x/2x/4x/8x/16x
│ ☑ 自动静音  ☑ 自动下一节       │
│ ☑ 自动开始  ☐ 显示日志         │
│                                 │
│  [⏸ 暂停]  [⏭ 跳过]           │ ← 快捷按钮
│  📋 运行日志 ▼                  │ ← 可展开日志面板
└─────────────────────────────────┘
```

**操作说明：**

- **拖拽** — 按住紫色标题栏拖动
- **最小化** — 点击 [−] 缩成圆形图标，点圆形恢复
- **速度** — 下拉选择，立即生效，下次刷新保留
- **复选框** — 修改后自动保存

## ⚙️ 配置说明

### 选项

| 选项 | 说明 | 默认值 |
|------|------|--------|
| 播放速度 | 视频播放倍速 | 1x |
| 自动静音 | 静音播放 | ✅ 开启 |
| 自动下一节 | 播完自动跳到下一个视频 | ✅ 开启 |
| 自动开始 | 页面加载后自动播放 | ✅ 开启 |
| 显示日志 | 面板中展示运行日志 | ☐ 关闭 |

### 推荐设置

**安全模式**（推荐新手）
```
播放速度: 2x | 自动静音: ✅ | 自动下一节: ✅ | 自动开始: ✅
```

**高效模式**（适合老手）
```
播放速度: 4x - 8x | 自动静音: ✅ | 自动下一节: ✅ | 自动开始: ✅
```

## 📖 文档

- [使用指南](USAGE.md) — 详细功能说明、推荐设置和常见问题
- [部署指南](DEPLOY.md) — 部署到自己的 GitHub 仓库
- [更新日志](CHANGELOG.md) — 版本更新记录

## 🔧 技术架构

| 模块 | 功能 |
|------|------|
| **T1 反检测** | 劫持 `visibilityState` / `hasFocus` / `hidden`，拦截 `visibilitychange` / `blur` 事件 |
| **T2 自动播放** | 3 秒轮询确保播放 + DPlayer 兼容 + `pause()` 拦截 + 倍速联动面板 |
| **T3 自动跳转** | 异步拉取 API 课程树 → 视频 `ended` 事件 → `location.hash` 跳转 |
| **T4 异常处理** | `MutationObserver` 自动关弹窗 + XHR 失败自动重试（502/超时） |
| **T5 控制面板** | 渐变头部 + 白色主体 + 速度下拉 + 复选框 + 日志 + 最小化 + 拖拽 |

- JavaScript (ES5+)
- Tampermonkey (`@grant none`)
- API: `/v1/jxjy-teacher-space-service/api/course-module/stu-design-list/{courseId}`

## ⚠️ 免责声明

> 本脚本仅供学习研究使用，请勿用于任何违规或违反平台规定的操作。
> 使用本脚本所产生的任何后果由使用者自行承担。

### 使用建议

- ✅ 推荐使用 **2x - 4x** 倍速
- ✅ 定期检查学习进度，确保课程完成
- ⚠️ 平台 2026-05-07 发布通告将常态化核查刷课，不建议使用过高倍速
- ⚠️ 高倍速（8x+）可能被检测到异常
- ⚠️ 请遵守平台使用规则

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

[MIT License](LICENSE)

---

⭐ 如果对你有帮助，请给个 Star！