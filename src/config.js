/**
 * 调试开关：改为 true 后可在控制台看到每次替换的日志。
 * 注意：GitHub 页面结构会持续变化，词典不可能覆盖 100% 文案；
 * 遇到未翻译的常见界面词，直接在下方 DICT 中补充 “英文原文”: “中文” 即可。
 */
const DEBUG = false;
const log = (...args) => { if (DEBUG) console.debug('[GitHub 汉化]', ...args); };

module.exports = { DEBUG, log };
