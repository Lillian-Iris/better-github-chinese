#!/usr/bin/env node
'use strict';

/**
 * 零依赖构建脚本：
 * 将 src/ 下的 CommonJS 模块打包为单文件油猴脚本 better-github-chinese.user.js。
 *
 * 用法：
 *   node scripts/build.js          生成脚本
 *   node scripts/build.js --check  校验现有脚本与源码构建结果一致（CI / npm test 使用）
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const HEADER_FILE = path.join(SRC_DIR, 'header.js');
const ENTRY_FILE = path.join(SRC_DIR, 'main.js');
const OUTPUT_FILE = path.join(ROOT, 'better-github-chinese.user.js');

const modules = [];
const idByFile = new Map();

function resolveModule(fromFile, request) {
  if (!request.startsWith('.')) {
    throw new Error(`仅支持相对路径 require：${request}（来自 ${path.relative(ROOT, fromFile)}）`);
  }
  const base = path.resolve(path.dirname(fromFile), request);
  const candidates = [base, `${base}.js`, path.join(base, 'index.js')];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  }
  throw new Error(`找不到模块 ${request}（来自 ${path.relative(ROOT, fromFile)}）`);
}

function addModule(file) {
  file = path.resolve(file);
  if (!file.startsWith(SRC_DIR + path.sep)) {
    throw new Error(`模块必须位于 src/ 内：${file}`);
  }
  if (idByFile.has(file)) return idByFile.get(file);

  const id = modules.length;
  idByFile.set(file, id);
  const record = { id, file, code: '' };
  modules.push(record);

  let code = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  code = code.replace(/require\((['"])([^'"]+)\1\)/g, (match, quote, request) => {
    const target = resolveModule(file, request);
    return `__require(${addModule(target)})`;
  });

  record.code = code.trimEnd();
  return id;
}

function indent(code, spaces) {
  const pad = ' '.repeat(spaces);
  return code.split('\n').map((line) => (line ? pad + line : line)).join('\n');
}

function build() {
  const entryId = addModule(ENTRY_FILE);
  const header = fs.readFileSync(HEADER_FILE, 'utf8').replace(/\r\n/g, '\n').trimEnd();

  const chunks = modules
    .map((mod) => `    ${mod.id}: function (module, exports, __require) {\n${indent(mod.code, 6)}\n    }`)
    .join(',\n');

  const bundle = `${header}

(function () {
  'use strict';

  const __modules = {
${chunks}
  };

  const __cache = {};
  function __require(id) {
    if (__cache[id]) return __cache[id].exports;
    const module = __cache[id] = { exports: {} };
    __modules[id](module, module.exports, __require);
    return module.exports;
  }

  __require(${entryId});
})();
`;

  return { bundle, moduleCount: modules.length, entryId };
}

const { bundle, moduleCount } = build();
const isCheck = process.argv.includes('--check');

if (isCheck) {
  const current = fs.existsSync(OUTPUT_FILE) ? fs.readFileSync(OUTPUT_FILE, 'utf8') : '';
  if (current !== bundle) {
    console.error('构建产物不是最新：请运行 npm run build 后提交 better-github-chinese.user.js');
    process.exit(1);
  }
  console.log(`构建产物已是最新（${moduleCount} 个模块）`);
} else {
  fs.writeFileSync(OUTPUT_FILE, bundle);
  console.log(`已构建 better-github-chinese.user.js（${moduleCount} 个模块，${Buffer.byteLength(bundle)} 字节）`);
}
