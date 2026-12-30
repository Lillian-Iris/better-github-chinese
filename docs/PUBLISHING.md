# 公开发布清单

本仓库已经整理了可通过 CI 的基础结构。正式推送到 GitHub 公开发布前，按以下步骤完成最后配置。

## 1. 确认仓库名称与本地提交

- 建议仓库名：`better-github-chinese`（汉化主脚本）
- 采集器为独立仓库 `better-github-chinese-collector`，两者分别提交、打标签与发布。
- 确认当前分支为 `main`，工作区干净：

```bash
git status
git log --oneline
```

- 确认提交身份（`git config user.name` / `git config user.email`）适合公开；如不希望公开私人邮箱，可使用 GitHub 提供的 noreply 邮箱或 GitHub 的邮箱隐私设置。

## 2. 创建远程仓库并推送

在 GitHub 创建空的公开仓库（不要初始化 README / LICENSE / .gitignore），然后：

```bash
git remote add origin git@github.com:<OWNER>/<REPO>.git
git push -u origin main
git push origin v1.0.0
```

## 3. 脚本元数据

`src/header.js` 中的元数据已指向实际仓库地址，支持从 GitHub Raw 自动检查更新：

```js
// @namespace    https://github.com/Lillian-Iris/better-github-chinese
// @homepageURL  https://github.com/Lillian-Iris/better-github-chinese
// @supportURL   https://github.com/Lillian-Iris/better-github-chinese/issues
// @downloadURL  https://raw.githubusercontent.com/Lillian-Iris/better-github-chinese/main/better-github-chinese.user.js
// @updateURL    https://raw.githubusercontent.com/Lillian-Iris/better-github-chinese/main/better-github-chinese.user.js
```

每次发布新版本后需确认上述 URL 仍指向 `main` 分支的最新构建产物。

## 4. GitHub 仓库设置建议

- Description：`更好的 GitHub 汉化 —— 界面覆盖更全、错译更少的 GitHub / Gist 简体中文油猴脚本。2,000+ 常用词条 + 123 类页面词库，连设置页、安全页也翻到位；只翻界面文案，不碰代码、文件名和用户名，纯前端运行、不上传数据。`
- Topics：`github`、`userscript`、`tampermonkey`、`chinese`、`localization`、`greasemonkey`
- 开启 Issues、Discussions（可选）、Private vulnerability reporting（Security 页面）
- 开启 Dependabot alerts（可选；本项目无 npm 依赖）
- 分支保护：要求 `CI / validate` 通过
- 确认仓库根目录识别到 `LICENSE`（GPL-3.0-only）与 `README.md`

## 5. 创建 Release

1. 打开 Releases → Draft a new release。
2. 选择标签 `v1.0.0`（若尚未推送标签则新建）。
3. 标题：`v1.0.0`。
4. 正文：复制 `CHANGELOG.md` 中 `[1.0.0]` 段落。
5. 可附加构建好的 `better-github-chinese.user.js` 作为 Release Asset，方便离线安装。

## 6. 发布前检查

- [ ] `npm test` 通过（包含构建一致性与校验），CI 为绿色
- [ ] GitHub 上 `better-github-chinese.user.js` 的 Raw 地址可以正常打开
- [ ] 在全新浏览器配置中通过 Raw 地址成功安装并运行
- [ ] README、CHANGELOG、LICENSE、THIRD_PARTY_NOTICES 可正常显示
- [ ] 已确认 GPL-3.0 署名与许可证完整
- [ ] 发布标签与 `package.json`、`src/header.js`、构建产物 `@version` 均为 `1.0.0`

## 7. 后续版本（使用 GitHub Actions 自动发布）

仓库已包含 `.github/workflows/release.yml`：推送 `v*` 标签或手动触发后，会自动执行测试、校验标签与版本号一致、从 `CHANGELOG.md` 提取当前版本段落作为发布说明，并创建 GitHub Release 同时上传 `better-github-chinese.user.js`。

推荐流程（手动在 Actions 页面发布）：

1. 修改 `package.json` 与 `src/header.js` 的 `@version` 为同一新版本号（如 `1.0.1`）。
2. 在 `CHANGELOG.md` 顶部添加 `## [1.0.1] - YYYY-MM-DD` 段落。
3. 运行 `npm run build && npm test`，提交并推送到 `main`。
4. 打开仓库 **Actions → Release → Run workflow**，分支选 `main`，在 `version` 输入框填写版本号 `1.0.1`（不带 `v` 也可），点击 **Run workflow**。
5. 等待运行变绿后到 **Releases** 页面查看新版本与脚本附件；标签不存在时会自动在触发提交上创建 `v1.0.1`。

也可以走命令行：`git tag v1.0.1 && git push origin v1.0.1`，推送标签会自动触发同一个工作流。

6. 若 Release 已存在需要重发，再次运行工作流会更新说明并覆盖附件，不会报错。
