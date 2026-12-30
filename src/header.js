// ==UserScript==
// @name         更好的 GitHub 汉化
// @namespace    https://github.com/Lillian-Iris/better-github-chinese
// @version      1.1.2
// @description  更好的 GitHub 汉化 —— 界面覆盖更全、错译更少的 GitHub / Gist 简体中文油猴脚本。2,000+ 常用词条 + 123 类页面词库，连设置页、安全页也翻到位；只翻界面文案，不碰代码、文件名和用户名，纯前端运行、不上传数据。
// @author       Lillian-Iris
// @license      GPL-3.0-only
// @homepageURL  https://github.com/Lillian-Iris/better-github-chinese
// @supportURL   https://github.com/Lillian-Iris/better-github-chinese/issues
// @downloadURL  https://raw.githubusercontent.com/Lillian-Iris/better-github-chinese/main/better-github-chinese.user.js
// @updateURL    https://raw.githubusercontent.com/Lillian-Iris/better-github-chinese/main/better-github-chinese.user.js
// @copyright    页面词典数据：2016-2021 楼教主；2021-2026 沙漠之子（maboloshi/github-chinese）
// @match        https://github.com/*
// @match        https://gist.github.com/*
// @run-at       document-end
// @grant        none
// @noframes
// ==/UserScript==

// 本文件由 scripts/build.js 从 src/ 模块构建生成，请勿直接修改；请先修改 src/ 下的源码并运行 npm run build。

// SPDX-License-Identifier: GPL-3.0-only

/*
 * 许可与来源说明（GNU GPL v3.0，完整条款见同目录 LICENSE）：
 *
 * - 页面词典数据（SETTINGS_PAGES / SETTINGS_COMMON / SETTINGS_OVERRIDES / SETTINGS_PAGE_EXTRA /
 *   SETTINGS_REGEX_RAW / SETTINGS_PUBLIC / SETTINGS_PUBLIC_REGEX_RAW）取自开源项目 “GitHub 中文化插件”：
 *     https://github.com/maboloshi/github-chinese （GPL-3.0）
 *     Copyright (C) 2016-2021 楼教主
 *     Copyright (C) 2021-至今 沙漠之子
 * - 其余翻译引擎、通用词条与模式规则为本脚本原创实现，整体按 GPL-3.0 分发。
 */
