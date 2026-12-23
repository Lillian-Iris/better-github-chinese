#!/usr/bin/env node
'use strict';

/**
 * 主脚本仓库静态校验：
 * - 校验仓库结构、元数据、版本号与许可证声明
 * - 校验构建产物与 src/header.js 一致
 * - 校验通用词典可解析、无重复键、无大小写冲突、无空映射
 * - 校验页面词库数据可加载
 * - 校验 src/ 源码中无本机路径、占位符与危险字面量
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const errors = [];

function fail(message) {
  errors.push(message);
}

function read(rel) {
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) {
    fail(`缺少文件：${rel}`);
    return '';
  }
  return fs.readFileSync(file, 'utf8');
}

function walk(dir) {
  const out = [];
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return out;
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(rel));
    else if (entry.name.endsWith('.js')) out.push(rel);
  }
  return out;
}

function parseMetadata(source) {
  const match = source.match(/\/\/ ==UserScript==([\s\S]*?)\/\/ ==\/UserScript==/);
  if (!match) return null;
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^\s*\/\/\s*@(\S+)\s+(.+?)\s*$/);
    if (!m) continue;
    const [, key, value] = m;
    if (!meta[key]) meta[key] = [];
    meta[key].push(value);
  }
  return meta;
}

const pkg = JSON.parse(read('package.json') || '{}');
if (!/^\d+\.\d+\.\d+$/.test(String(pkg.version || ''))) {
  fail(`package.json version 不符合语义化版本：${pkg.version}`);
}
if (pkg.license !== 'GPL-3.0-only') fail(`package.json license 应为 GPL-3.0-only，当前为 ${pkg.license}`);
if (!pkg.scripts || !pkg.scripts.build || !pkg.scripts.test) fail('package.json 缺少 build 或 test 脚本');

const requiredFiles = [
  'package.json',
  'README.md',
  'CHANGELOG.md',
  'LICENSE',
  'THIRD_PARTY_NOTICES.md',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'docs/PUBLISHING.md',
  'scripts/build.js',
  'scripts/validate.js',
  'src/header.js',
  'src/main.js',
  'src/app.js',
  'src/config.js',
  'src/data/dict.js',
  'src/data/settings.js',
  'src/core/patterns.js',
  'src/core/settings.js',
  'src/core/translate.js',
  'src/dom/skip.js',
  'src/dom/translate.js',
  'src/dom/processor.js',
  'src/dom/title.js',
  'src/dom/observer.js',
  'better-github-chinese.user.js'
];
for (const file of requiredFiles) {
  if (!fs.existsSync(path.join(ROOT, file))) fail(`缺少仓库文件：${file}`);
}

if (fs.existsSync(path.join(ROOT, 'better-github-chinese-collector.user.js'))) {
  fail('采集器应独立维护，不应出现在汉化脚本仓库中');
}

// 元数据校验
const header = read('src/header.js');
const built = read('better-github-chinese.user.js');
const meta = parseMetadata(header);
if (!meta) {
  fail('src/header.js 缺少 UserScript 元数据块');
} else {
  for (const key of ['name', 'namespace', 'version', 'description', 'author', 'license', 'match', 'run-at', 'grant']) {
    if (!meta[key] || !meta[key].length) fail(`src/header.js 缺少元数据 @${key}`);
  }
  if (meta.version && meta.version[0] !== pkg.version) {
    fail(`@version ${meta.version[0]} 与 package.json（${pkg.version}）不一致`);
  }
  if (meta.license && meta.license[0] !== 'GPL-3.0-only') {
    fail(`@license 应为 GPL-3.0-only，当前为 ${meta.license[0]}`);
  }
  if (!meta.match || !meta.match.includes('https://github.com/*')) fail('缺少 https://github.com/* 的 @match');
  if (!meta.match || !meta.match.includes('https://gist.github.com/*')) fail('缺少 https://gist.github.com/* 的 @match');
  if (!meta.grant || meta.grant.length !== 1 || meta.grant[0] !== 'none') fail('主脚本应仅声明 @grant none');
  if (!/^\/\/ @noframes\s*$/m.test(header)) fail('src/header.js 缺少 @noframes');
  if (!/SPDX-License-Identifier:\s*GPL-3\.0-only/.test(header)) fail('src/header.js 缺少 GPL-3.0-only 的 SPDX 声明');
}

if (built) {
  if (!built.startsWith(header.trimEnd())) {
    fail('better-github-chinese.user.js 不是由当前 src/header.js 构建，请运行 npm run build');
  }
  const builtMeta = parseMetadata(built);
  if (!builtMeta || !builtMeta.version || builtMeta.version[0] !== pkg.version) {
    fail('构建产物 @version 与 package.json 不一致');
  }
  if (built.includes('</script>')) fail('构建产物包含字面量 </script>');
  if (/\/home\/|\/Users\/|[A-Za-z]:\\\\/.test(built)) fail('构建产物包含本机绝对路径');
  if (/<OWNER>|<REPO>|TODO|FIXME/.test(built)) fail('构建产物包含未替换的占位符或 TODO/FIXME');
}

// 源码文件卫生检查
for (const file of walk('src')) {
  const source = read(file);
  if (source.includes('</script>')) fail(`${file} 包含字面量 </script>`);
  if (/\/home\/|\/Users\/|[A-Za-z]:\\\\/.test(source)) fail(`${file} 包含本机绝对路径`);
  if (/<OWNER>|<REPO>|TODO|FIXME/.test(source)) fail(`${file} 包含未替换的占位符或 TODO/FIXME`);
}

// 通用词典校验
const dictSource = read('src/data/dict.js');
if (dictSource) {
  const start = dictSource.indexOf('module.exports = Object.freeze({');
  const end = dictSource.lastIndexOf('\n  });');
  if (start < 0 || end < 0) {
    fail('src/data/dict.js 找不到词典边界');
  } else {
    const body = dictSource.slice(start, end + '\n  });'.length);
    const keyRe = /^\s*(["'])((?:\\.|(?!\1).)*)\1\s*:/gm;
    const seen = new Map();
    let match;
    while ((match = keyRe.exec(body))) {
      if (seen.has(match[2])) fail(`DICT 存在重复键：${match[2]}`);
      seen.set(match[2], true);
    }
    try {
      const moduleObj = { exports: {} };
      const ctx = { module: moduleObj, exports: moduleObj.exports };
      vm.createContext(ctx);
      vm.runInContext(body, ctx, { timeout: 5000 });
      const dict = moduleObj.exports;
      const keys = Object.keys(dict);
      if (!keys.length) fail('DICT 为空');
      const lower = new Map();
      for (const [key, value] of Object.entries(dict)) {
        if (typeof value !== 'string' || !value.trim()) fail(`DICT 译文为空：${key}`);
        if (key === value) fail(`DICT 存在无意义映射：${key}`);
        const lowerKey = key.toLowerCase();
        if (lower.has(lowerKey) && lower.get(lowerKey)[1] !== value) {
          fail(`DICT 大小写冲突：${lower.get(lowerKey)[0]} / ${key}`);
        } else if (!lower.has(lowerKey)) {
          lower.set(lowerKey, [key, value]);
        }
      }
      console.log(`通用词典：${keys.length} 条，无重复键，无大小写冲突`);
    } catch (err) {
      fail(`DICT 无法解析：${err.message}`);
    }
  }
}

// 页面词库数据校验
const settingsSource = read('src/data/settings.js');
if (settingsSource) {
  try {
    const moduleObj = { exports: {} };
    const ctx = { module: moduleObj, exports: moduleObj.exports };
    vm.createContext(ctx);
    vm.runInContext(settingsSource, ctx, { timeout: 5000 });
    const data = moduleObj.exports;
    for (const key of ['SETTINGS_PAGES', 'SETTINGS_COMMON', 'SETTINGS_OVERRIDES', 'SETTINGS_PAGE_EXTRA', 'SETTINGS_REGEX_RAW', 'SETTINGS_PUBLIC', 'SETTINGS_PUBLIC_REGEX_RAW']) {
      if (!data || data[key] === undefined) fail(`页面词库缺少导出：${key}`);
    }
    if (data && Array.isArray(data.SETTINGS_PAGES) && data.SETTINGS_PAGES.length < 100) {
      fail(`页面词库页面数异常：${data.SETTINGS_PAGES.length}`);
    }
    if (data && data.SETTINGS_COMMON && !Object.keys(data.SETTINGS_COMMON).length) {
      fail('页面共享词库为空');
    }
    console.log(`页面词库：${data.SETTINGS_PAGES.length} 个页面类型`);
  } catch (err) {
    fail(`页面词库无法加载：${err.message}`);
  }
}

// 文档与许可证校验
const license = read('LICENSE');
if (!/GNU GENERAL PUBLIC LICENSE/.test(license) || !/Version 3, 29 June 2007/.test(license)) {
  fail('LICENSE 不是完整的 GPL-3.0 文本');
}
if (license.length < 30000) fail('LICENSE 文本长度异常，疑似不完整');

const readme = read('README.md');
for (const token of ['GPL-3.0-only', 'maboloshi/github-chinese', 'better-github-chinese.user.js', 'npm run build', 'scripts/build.js', 'src/']) {
  if (!readme.includes(token)) fail(`README.md 缺少必要内容：${token}`);
}

const changelog = read('CHANGELOG.md');
if (!changelog.includes(`## [${pkg.version}]`)) fail(`CHANGELOG.md 缺少 ${pkg.version} 版本记录`);

const notices = read('THIRD_PARTY_NOTICES.md');
if (!notices.includes('maboloshi/github-chinese')) fail('THIRD_PARTY_NOTICES.md 缺少上游项目署名');

if (errors.length) {
  console.error('校验失败：');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`仓库校验通过（version ${pkg.version}）`);
