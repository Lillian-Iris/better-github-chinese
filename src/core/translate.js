const DICT = require('../data/dict');
const { lookupSettingsTranslation, lookupPublicTranslation } = require('./settings');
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

    // 设置页公共词库里有很多 GitHub 全站通用的界面文案；
    // 不在设置页时也应该可以用它们补齐翻译。
    const publicText = lookupPublicTranslation(text);
    if (publicText !== null && publicText !== text) return publicText;

    if (text.length <= MAX_REGEX_INPUT) {
      for (const [regex, replacement] of PATTERNS) {
        if (regex.test(text)) return text.replace(regex, replacement);
      }
    }
    return null;
  }

  // 只做精确/小写查词，不套用正则模式；供标题等不应误伤用户内容的场景使用。
  function translateExact(text) {
    const contextual = lookupSettingsTranslation(text);
    if (contextual !== null && contextual !== text) return contextual;

    const direct = EXACT.get(text);
    if (direct !== undefined) return direct;

    const lower = LOWER.get(text.toLowerCase());
    if (lower !== undefined) return lower;

    const publicText = lookupPublicTranslation(text);
    if (publicText !== null && publicText !== text) return publicText;
    return null;
  }

PATTERNS = createPatterns(translateCore);

const EXACT_SIZE = EXACT.size;

module.exports = { translateCore, translateExact, EXACT_SIZE };
