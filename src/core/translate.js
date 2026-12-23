const DICT = require('../data/dict');
const { lookupSettingsTranslation } = require('./settings');
const { createPatterns } = require('./patterns');

  const EXACT = new Map(Object.entries(DICT));
  const LOWER = new Map();
  for (const [en, zh] of EXACT) {
    const key = en.toLowerCase();
    if (!LOWER.has(key)) LOWER.set(key, zh); // 同一小写形式只取首个词条，避免冲突
  }

let PATTERNS = [];

// 超长文本多为用户内容；同时避免非锚定正则在超长数字串上出现平方级耗时
const MAX_REGEX_INPUT = 1000;

  function translateCore(text) {
    // 设置页优先使用对应页面的完整词库（上下文更准确，也能覆盖通用词典）
    const contextual = lookupSettingsTranslation(text);
    if (contextual !== null && contextual !== text) return contextual;

    const direct = EXACT.get(text);
    if (direct !== undefined) return direct;

    const lower = LOWER.get(text.toLowerCase());
    if (lower !== undefined) return lower;
    if (text.length <= MAX_REGEX_INPUT) {
      for (const [regex, replacement] of PATTERNS) {
        if (regex.test(text)) return text.replace(regex, replacement);
      }
    }
    return null;
  }

PATTERNS = createPatterns(translateCore);

const EXACT_SIZE = EXACT.size;

module.exports = { translateCore, EXACT_SIZE };
