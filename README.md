# 更好的 GitHub 汉化

更好的 GitHub 汉化 —— 界面覆盖更全、错译更少的 GitHub / Gist 简体中文油猴脚本。2,000+ 常用词条 + 123 类页面词库，连设置页、安全页也翻到位；只翻界面文案，不碰代码、文件名和用户名，纯前端运行、不上传数据。不注入远程代码、不修改 GitHub 服务端内容。

## 安装

- **Greasy Fork（推荐）**：[更好的 GitHub 汉化](https://greasyfork.org/zh-CN/scripts/612506)（安装后由 Greasy Fork 负责更新）
- **GitHub Raw**：[better-github-chinese.user.js](https://raw.githubusercontent.com/Lillian-Iris/better-github-chinese/main/better-github-chinese.user.js)（从本仓库 `main` 更新）
- **GitHub Releases**：<https://github.com/Lillian-Iris/better-github-chinese/releases>

## 功能特性

- 覆盖顶部导航、仓库页、Issues、Pull Requests、Actions、Insights、搜索结果、Explore、通知、个人主页、Codespaces、Copilot 会话、Marketplace 界面等常见区域。
- 内置 **123 个页面类型**的完整页面词库：个人设置、仓库设置及子页面、组织设置、仓库“安全与质量”页面。
- 2,000+ 条通用界面词条，配合动态模式处理日期时间、相对时间、计数、分页、排序、筛选器、图表无障碍描述等带变量的文案。
- 使用 `MutationObserver` 与导航事件适配异步加载、软导航及页面回写。
- 选择性跳过代码块、Markdown/评论正文、议题与 PR 标题、提交信息、文件名、分支名、标签、用户名等用户内容。
- 支持 `placeholder`、`aria-label`、`title` 与按钮类 `value` 的属性翻译。
- 自动翻译常见的浏览器标签页标题前缀，如 `Issues · owner/repo` → `议题 · owner/repo`。
- 可通过 `data-zh-skip`、`translate="no"`、`.notranslate` 主动跳过指定区域。

脚本以 `@grant none` 运行，不申请额外权限，匹配范围仅限 `https://github.com/*` 与 `https://gist.github.com/*`。

## 使用说明

安装后自动运行，无需手动操作。刷新 GitHub 页面即可看到中文界面。

- 从 GitHub Raw / Release 安装的版本，脚本元数据包含 `@downloadURL` 与 `@updateURL`，Tampermonkey 会从本仓库 `main` 分支的 Raw 地址检查更新；从 Greasy Fork 安装的版本由 Greasy Fork 接管更新（平台会自动移除 `@updateURL` / `@downloadURL`）。

- 修改词条后需要重新构建（见下文“开发与构建”）并刷新页面。
- 调试日志：将 `src/config.js` 中的 `const DEBUG = false` 改为 `true`，重新构建后在浏览器控制台查看替换记录。
- 不翻译指定区域：在容器元素上添加 `data-zh-skip`、`translate="no"` 或 `class="notranslate"`。

> 请勿直接编辑根目录的 `better-github-chinese.user.js`，它是构建产物；所有源码修改都在 `src/` 中进行。

## 模块化架构

源码按职责拆分为 `src/` 下的 CommonJS 模块，由零依赖构建脚本 [`scripts/build.js`](./scripts/build.js) 打包为根目录的单文件用户脚本。安装和自动更新仍然只需要一个 `.user.js` 文件。

```text
src/
├── header.js              # UserScript 元数据与许可声明（构建时置于文件开头）
├── main.js                # 入口：加载 app
├── app.js                 # 启动流程、导航事件监听、调试接口
├── config.js              # DEBUG 与日志函数
├── data/
│   ├── dict.js            # 通用词典（1,800+ 条）
│   └── settings.js        # 页面级词库数据（GPL-3.0，来自 maboloshi/github-chinese）
├── core/
│   ├── patterns.js        # 日期/计数格式化、动态正则模式、标题模式
│   ├── settings.js        # 设置页/安全页 URL 路由、词库查找、正则编译
│   └── translate.js       # 精确/小写索引与 translateCore 核心翻译
└── dom/
    ├── skip.js            # 不翻译区域选择器与判断
    ├── translate.js       # 文本节点与属性翻译、回写记忆
    ├── processor.js       # DOM 遍历与节点处理
    ├── title.js           # 浏览器标签页标题翻译
    └── observer.js        # MutationObserver、批量队列与 flush
```

模块依赖关系：

```text
main → app → core/translate → core/settings → data/*
   │           └→ core/patterns
   ├→ dom/processor → dom/translate → core/translate
   └→ dom/observer  → dom/processor / dom/translate / dom/title
```

## 开发与构建

要求 Node.js 18 或更高版本，无第三方依赖。

```bash
npm run build   # 重新生成 better-github-chinese.user.js
npm test        # 校验构建产物是否最新 + 语法检查 + 仓库/词典完整性校验
```

构建脚本会递归解析 `require()`，将各模块包装为独立作用域后合并到单个 IIFE 中，并前置 `src/header.js` 的 UserScript 元数据。`npm test` 中的 `build.js --check` 会验证提交的产物与源码一致。

## 仓库结构

```text
.
├── better-github-chinese.user.js        # 构建产物（单文件用户脚本，提交到仓库供安装）
├── src/                        # 模块化源码
├── scripts/
│   ├── build.js                # 零依赖构建脚本
│   └── validate.js             # 仓库、元数据与词典校验
├── docs/
│   └── PUBLISHING.md           # 公开发布清单
├── .github/
│   ├── ISSUE_TEMPLATE/
│   └── workflows/ci.yml        # CI：npm test
├── CHANGELOG.md
├── CONTRIBUTING.md
├── SECURITY.md
├── THIRD_PARTY_NOTICES.md
├── LICENSE
├── package.json
├── .editorconfig
├── .gitattributes
└── .gitignore
```

## 词库来源与许可

- 页面词典数据（`SETTINGS_PAGES`、`SETTINGS_COMMON`、`SETTINGS_OVERRIDES`、`SETTINGS_PAGE_EXTRA`、`SETTINGS_REGEX_RAW`、`SETTINGS_PUBLIC`、`SETTINGS_PUBLIC_REGEX_RAW`）来自开源项目 [maboloshi/github-chinese](https://github.com/maboloshi/github-chinese)（GPL-3.0）：
  - Copyright (C) 2016–2021 楼教主
  - Copyright (C) 2021–至今 沙漠之子
- 其余翻译引擎、通用词条、动态模式规则与模块化实现为本仓库原创。
- 本仓库整体按 **GPL-3.0-only** 分发，完整条款见 [`LICENSE`](./LICENSE)，第三方署名见 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)。

## 已知限制

- 这是前端界面汉化脚本，不是 GitHub 官方多语言功能。GitHub 改版后个别新文案可能暂时保持英文。
- 拆散在多个相邻元素中的句子、Closed Shadow DOM、图片和 Canvas 内容可能无法翻译。
- 用户生成内容（仓库名、用户名、议题标题、代码、提交信息、第三方应用名称与描述等）有意保留原文。
- 脚本支持 GitHub 桌面网页；未针对移动端页面做完整验证。

## 贡献与反馈

- 提交问题前请先阅读 [`CONTRIBUTING.md`](./CONTRIBUTING.md)。
- 报告未翻译文案时，请附页面 URL、具体英文文案和预期译文。
- 安全问题请按 [`SECURITY.md`](./SECURITY.md) 私下报告。

## 免责声明

本项目是非官方的第三方用户脚本，与 GitHub, Inc. 无关联，也未获得其背书。GitHub 及相关名称为 GitHub, Inc. 的商标。使用本脚本产生的任何问题由使用者自行承担；脚本按“现状”提供，不附带任何明示或暗示担保。
