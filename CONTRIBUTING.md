# 贡献指南

感谢你愿意改进本项目。请在提交 Issue 或 Pull Request 前阅读以下说明。

## 报告问题

请提供：

- 页面 URL
- 截图（标注问题位置）
- 实际显示与期望显示
- 浏览器版本、Tampermonkey 版本、主脚本版本
- 若功能异常，请附控制台报错（可将 `src/config.js` 的 `DEBUG` 改为 `true` 后重新构建复现）

未翻译文案较多时，建议使用独立仓库 `better-github-chinese-collector` 中的采集器导出清单，并只粘贴与界面相关的条目。

## 开发流程

```bash
git clone <仓库地址>
cd better-github-chinese
npm test
```

本项目无第三方运行时依赖，只需 Node.js 18+。

1. 编辑 `src/` 下的模块源码，不要直接修改根目录构建产物。
2. 运行 `npm run build` 生成 `better-github-chinese.user.js`。
3. 运行 `npm test` 校验构建一致性与仓库完整性。
4. 将源码和重新构建的 `better-github-chinese.user.js` 一起提交。

### 模块职责

- `src/data/dict.js`：通用静态词条，格式为 `'英文原文': '中文译文'`。
- `src/core/patterns.js`：带变量/数字/日期的动态模式；优先使用精确正则，避免误伤用户内容。
- `src/core/settings.js`：设置页与安全页路由、页面词库查找及页面级正则。
- `src/core/translate.js`：索引与 `translateCore` 核心翻译入口。
- `src/dom/skip.js`：不翻译区域选择器；如保护新的用户内容容器，请同步更新采集器的跳过规则。
- `src/dom/translate.js`、`processor.js`、`title.js`、`observer.js`：DOM 翻译、遍历、标题与异步观察。
- `src/app.js`：启动流程与事件监听。
- `src/config.js`：调试开关与日志函数。

### 翻译原则

- 只翻译界面文案，不翻译代码、Markdown、评论正文、议题/PR 标题、提交信息、分支名、文件名、用户名、第三方应用名等用户内容。
- 新增通用词条时注意不要产生重复键、大小写冲突或 `'X': 'X'` 的无意义映射。
- 如修改了页面词典数据，请保留 GPL-3.0 署名与许可证说明。

### 版本与提交

- 版本号同时写在 `package.json` 与 `src/header.js` 的 `@version` 中，必须保持一致。
- 更新 `CHANGELOG.md` 对应版本段落。
- 提交信息建议使用 Conventional Commits，例如：
  - `feat(dict): add new settings translations`
  - `fix(dom): avoid translating repository names`
  - `docs: update build instructions`

## 提交 Pull Request

1. 从 `main` 创建分支。
2. 完成修改后运行 `npm run build && npm test`。
3. 确认提交中包含最新的 `better-github-chinese.user.js`。
4. 确认未包含本机路径、临时文件、个人数据或调试代码。
5. 在 PR 中说明改动目的、影响范围和验证方式。

## 许可

提交贡献即表示你同意你的贡献按本仓库的 **GPL-3.0-only** 许可证发布。
