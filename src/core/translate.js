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

  function translateCore(text) {
    const direct = EXACT.get(text);
    if (direct !== undefined) return direct;

    // 设置页优先使用对应页面的完整词库（上下文更准确，也能覆盖通用词典没有的文案）
    const contextual = lookupSettingsTranslation(text);
    if (contextual !== null && contextual !== text) return contextual;

    const lower = LOWER.get(text.toLowerCase());
    if (lower !== undefined) return lower;
    for (const [regex, replacement] of PATTERNS) {
      if (regex.test(text)) return text.replace(regex, replacement);
    }
    return null;
  }

PATTERNS = createPatterns(translateCore);

const EXACT_SIZE = EXACT.size;

module.exports = { translateCore, EXACT_SIZE };
