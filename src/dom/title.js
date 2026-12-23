const { log } = require('../config');
const { TITLE_PATTERNS } = require('../core/patterns');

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
  }

module.exports = { applyTitle };
