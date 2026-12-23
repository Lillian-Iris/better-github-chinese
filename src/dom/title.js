const { log } = require('../config');
const { TITLE_PATTERNS } = require('../core/patterns');
const { translateExact } = require('../core/translate');

  let titleMemory = null;

  function applyTitle() {
    const current = document.title;
    if (!current || current === titleMemory) return;
    for (const [regex, replacement] of TITLE_PATTERNS) {
      if (regex.test(current)) {
        const next = current.replace(regex, replacement);
        if (next !== current) {
          titleMemory = next;
          document.title = next;
          log('标题', current, '→', next);
        }
        return;
      }
    }
    // 标题本身就是完整词条时（如 Your profile / Appearance / New issue），
    // 用精确查词兜底，避免把用户名、议题标题等用户内容误翻。
    const exact = translateExact(current);
    if (exact !== null && exact !== current) {
      titleMemory = exact;
      document.title = exact;
      log('标题', current, '→', exact);
    }
  }

module.exports = { applyTitle };
