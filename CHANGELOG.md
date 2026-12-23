# Changelog

本项目的所有重要变更都会记录在此文件。

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [1.0.0] - 2026-12-23

首个公开发布版本，仅包含汉化主脚本；采集器已拆分到独立仓库。

### Added

- **GitHub 界面汉化脚本**（`better-github-chinese.user.js`）
  - 内置 1,800+ 条通用界面词条，并补充 Pulse、Wiki、Releases、互动限制设置等页面词条。
  - 覆盖 123 个页面类型的页面词库，包括个人设置、仓库设置、组织设置与仓库“安全与质量”页面。
  - 支持文本节点及 `placeholder`、`aria-label`、`title`、按钮 `value` 的属性翻译。
  - 支持页面标签标题前缀翻译。
  - 通过 `MutationObserver` 与导航事件适配动态加载和页面回写。
  - 跳过代码、Markdown、评论正文、议题/PR 标题、提交信息、分支名、文件名与用户名等用户内容。
  - 支持 `data-zh-skip`、`translate="no"`、`.notranslate` 手动排除区域。
- **模块化工程结构**
  - 源码拆分到 `src/` 下的配置、数据、核心翻译与 DOM 模块。
  - 添加零依赖构建脚本 `scripts/build.js`，构建输出单文件用户脚本。
  - 添加构建一致性检查与词典完整性校验 `scripts/validate.js`。
- **仓库与文档**
  - 添加 GPL-3.0-only 许可证与第三方署名。
  - 已在 Greasy Fork 上架：<https://greasyfork.org/zh-CN/scripts/612506>。
  - 添加 README、贡献指南、安全策略、变更日志与发布清单。
  - 添加 GitHub Actions CI、Issue 模板与 PR 模板。
  - 添加 GitHub Actions 自动发布工作流 `.github/workflows/release.yml`（推送 `v*` 标签后自动创建 Release 并上传脚本附件）。

### Fixed

- 修正设置页词库优先级：在设置页与仓库“安全与质量”页面中，页面级词库（`SETTINGS_OVERRIDES` / `SETTINGS_PAGE_EXTRA` / `SETTINGS_COMMON` / `SETTINGS_PUBLIC`）优先于通用词典，与设计说明一致。
- 启动初始化各步骤增加异常隔离：首次遍历失败不再阻止 `MutationObserver` 挂载与导航监听注册。
- 超过 1000 字符的文本跳过正则匹配阶段，避免非锚定页面正则在超长数字串上出现平方级耗时。

### Changed

- 基于真实 GitHub 页面覆盖审计补充：Releases 页控件、搜索页提示与 `Sponsor`/日期/星标模式、Topics/Trending 界面文案、Pulse 断句片段与 `Type` 快捷键提示（`按 g p …`）、`On main` 语境修正。
- 全面润色译名与文风：`Fork` 系列保留英文（如“Fork 仓库”“已 Fork”“Fork 自”）；全库人称统一为“你”；统一“密钥扫描”等术语；重写 106 条机翻语序长句（Dependabot、Codespaces、安全公告、Copilot、代码审查限制等页面），再润色约 70 条中短句；统一“Webhook”译名（原“Web 钩子”）、议题关闭状态与标点空格，清理“进行搜索”等机械措辞及片段译文前导标点。
- 术语调整：secret 类词条统一译为“密钥”（如 Dependabot 密钥、Actions 密钥和变量、密钥扫描），保留 confidential/confidentiality 的“机密”译法；Copilot Dreaming 相关文案由“梦境”改为“记忆优化”。
- 减少导航后的英文闪现：`@run-at` 调整为 `document-end`，并将异步翻译调度从 30ms 定时器改为微任务（在浏览器绘制前完成翻译）。
- 补充脚本元数据 `@homepageURL`、`@supportURL`、`@downloadURL`、`@updateURL`，并将 `@namespace` 更新为仓库地址，支持从 GitHub Raw 自动检查更新。
- `@author` 署名为 `Lillian-Iris`。

### Notes

- 公开发布版本号从 `1.0.0` 开始。
- 未汉化文案采集器由独立仓库 `better-github-chinese-collector` 维护。
