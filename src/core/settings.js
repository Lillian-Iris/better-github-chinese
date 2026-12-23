const { DEBUG, log } = require('../config');
const {
  SETTINGS_PAGES,
  SETTINGS_COMMON,
  SETTINGS_OVERRIDES,
  SETTINGS_PAGE_EXTRA,
  SETTINGS_REGEX_RAW,
  SETTINGS_PUBLIC,
  SETTINGS_PUBLIC_REGEX_RAW
} = require('../data/settings');

  const SETTINGS_PAGE_SET = new Set(SETTINGS_PAGES);

  const SETTINGS_COMMON_LOWER = new Map();
  for (const [en, zh] of Object.entries(SETTINGS_COMMON)) {
    const key = en.toLowerCase();
    if (!SETTINGS_COMMON_LOWER.has(key)) SETTINGS_COMMON_LOWER.set(key, zh);
  }

  const SETTINGS_OVERRIDE_LOWER = Object.create(null);
  for (const [page, map] of Object.entries(SETTINGS_OVERRIDES)) {
    const lowerMap = new Map();
    for (const [en, zh] of Object.entries(map)) {
      const key = en.toLowerCase();
      if (!lowerMap.has(key)) lowerMap.set(key, zh);
    }
    SETTINGS_OVERRIDE_LOWER[page] = lowerMap;
  }

  const SETTINGS_EXTRA_LOWER = Object.create(null);
  for (const [page, map] of Object.entries(SETTINGS_PAGE_EXTRA)) {
    const lowerMap = new Map();
    for (const [en, zh] of Object.entries(map)) {
      const key = en.toLowerCase();
      if (!lowerMap.has(key)) lowerMap.set(key, zh);
    }
    SETTINGS_EXTRA_LOWER[page] = lowerMap;
  }

  const SETTINGS_PUBLIC_LOWER = new Map();
  for (const [en, zh] of Object.entries(SETTINGS_PUBLIC)) {
    const key = en.toLowerCase();
    if (!SETTINGS_PUBLIC_LOWER.has(key)) SETTINGS_PUBLIC_LOWER.set(key, zh);
  }

  // 站点固定路径，不能当作仓库 owner 来识别 /owner/repo/settings
  const RESERVED_ROOTS = new Set([
    'home', 'dashboard', 'feed', 'copilot', 'spark', 'signup', 'account_verifications',
    'login', 'logout', 'session', 'sessions', 'password_reset', 'orgs', 'organizations',
    'explore', 'topics', 'notifications', 'watching', 'stars', 'issues', 'pulls', 'repos',
    'search', 'trending', 'showcases', 'new', 'import', 'settings', 'installations',
    'marketplace', 'apps', 'account', 'projects', 'redeem', 'discussions', 'collections',
    'sponsors', 'sponsoring', 'github-copilot', 'codespaces', 'developer', 'features',
    'security', 'sitemap', 'education', 'mcp', 'users'
  ]);

  function pickSettingsPageKey(candidate, fallback) {
    let key = candidate;
    while (key) {
      if (SETTINGS_PAGE_SET.has(key)) return key;
      const slash = key.lastIndexOf('/');
      if (slash < 0) break;
      key = key.slice(0, slash);
    }
    return fallback && SETTINGS_PAGE_SET.has(fallback) ? fallback : null;
  }

  function resolveSettingsPage(pathname) {
    const segs = pathname.split('/').filter(Boolean);
    if (!segs.length) return null;
    const first = segs[0].toLowerCase();

    // 个人设置：/settings、/settings/appearance、/settings/apps/authorizations/...
    if (first === 'settings') {
      const sub = segs.slice(1).join('/');
      return pickSettingsPageKey(sub ? 'settings/' + sub : 'settings', 'settings');
    }

    // 组织设置：/organizations/<org>/settings/... 或 /orgs/<org>/settings/...
    if ((first === 'organizations' || first === 'orgs') && segs.length >= 3 && segs[2].toLowerCase() === 'settings') {
      const sub = segs.slice(3).join('/');
      return pickSettingsPageKey(sub ? 'orgs/settings/' + sub : 'orgs/settings/profile', 'orgs/settings/profile');
    }

    // 仓库设置：/<owner>/<repo>/settings、/settings/access、/settings/actions/...
    if (segs.length >= 3 && segs[2].toLowerCase() === 'settings' && !RESERVED_ROOTS.has(first)) {
      const sub = segs.slice(3).join('/');
      return pickSettingsPageKey(sub ? 'repository/settings/' + sub : 'repository/settings', 'repository/settings');
    }

    // 仓库“安全与质量”页面：/<owner>/<repo>/security、/security/policy、/security/advisories/...
    if (segs.length >= 3 && segs[2].toLowerCase() === 'security' && !RESERVED_ROOTS.has(first)) {
      return pickSettingsPageKey('repository/security', 'repository/security');
    }

    return null;
  }

  // 超长文本跳过页面正则，避免非锚定规则在长数字串上出现平方级耗时
  const MAX_SETTINGS_REGEX_INPUT = 1000;

  let activeSettingsPage = null;
  let activeSettingsOverride = null;
  let activeSettingsOverrideLower = null;
  let activeSettingsExtra = null;
  let activeSettingsExtraLower = null;
  let activeSettingsRegex = null;
  let activeSettingsPublicRegex = null;
  let lastSettingsPath = null;
  const settingsRegexCache = new Map();
  let settingsPublicRegex = null;

  function compileRegexRules(defs) {
    const list = [];
    for (const [source, flags, replacement] of defs) {
      try {
        list.push([new RegExp(source, flags), replacement]);
      } catch (err) {
        if (DEBUG) console.warn('[GitHub 汉化] 无效的设置页正则：', source, err);
      }
    }
    return list;
  }

  function getPublicRegex() {
    if (!settingsPublicRegex) settingsPublicRegex = compileRegexRules(SETTINGS_PUBLIC_REGEX_RAW);
    return settingsPublicRegex;
  }

  function getSettingsRegex(page) {
    if (!page || !SETTINGS_REGEX_RAW[page]) return null;
    let list = settingsRegexCache.get(page);
    if (!list) {
      list = compileRegexRules(SETTINGS_REGEX_RAW[page]);
      settingsRegexCache.set(page, list);
    }
    return list;
  }

  function refreshSettingsPage(force) {
    const pathname = window.location.pathname;
    if (!force && pathname === lastSettingsPath) return;
    lastSettingsPath = pathname;
    const page = resolveSettingsPage(pathname);
    activeSettingsPage = page;
    activeSettingsOverride = page ? (SETTINGS_OVERRIDES[page] || null) : null;
    activeSettingsOverrideLower = page ? (SETTINGS_OVERRIDE_LOWER[page] || null) : null;
    activeSettingsExtra = page ? (SETTINGS_PAGE_EXTRA[page] || null) : null;
    activeSettingsExtraLower = page ? (SETTINGS_EXTRA_LOWER[page] || null) : null;
    activeSettingsRegex = page ? getSettingsRegex(page) : null;
    activeSettingsPublicRegex = page ? getPublicRegex() : null;
    if (DEBUG) log('设置页词库', pathname, '→', page || '未启用');
  }

  function lookupSettingsTranslation(text) {
    if (!activeSettingsPage) return null;
    const hasOwn = Object.prototype.hasOwnProperty;

    if (activeSettingsOverride && hasOwn.call(activeSettingsOverride, text)) {
      return activeSettingsOverride[text];
    }
    if (activeSettingsExtra && hasOwn.call(activeSettingsExtra, text)) {
      return activeSettingsExtra[text];
    }
    if (hasOwn.call(SETTINGS_COMMON, text)) return SETTINGS_COMMON[text];
    if (hasOwn.call(SETTINGS_PUBLIC, text)) return SETTINGS_PUBLIC[text];

    const lowerKey = text.toLowerCase();
    if (activeSettingsOverrideLower && activeSettingsOverrideLower.has(lowerKey)) {
      return activeSettingsOverrideLower.get(lowerKey);
    }
    if (activeSettingsExtraLower && activeSettingsExtraLower.has(lowerKey)) {
      return activeSettingsExtraLower.get(lowerKey);
    }
    const commonLower = SETTINGS_COMMON_LOWER.get(lowerKey);
    if (commonLower !== undefined) return commonLower;
    const publicLower = SETTINGS_PUBLIC_LOWER.get(lowerKey);
    if (publicLower !== undefined) return publicLower;

    if (text.length <= MAX_SETTINGS_REGEX_INPUT) {
      if (activeSettingsRegex) {
        for (const [regex, replacement] of activeSettingsRegex) {
          if (regex.test(text)) return text.replace(regex, replacement);
        }
      }
      if (activeSettingsPublicRegex) {
        for (const [regex, replacement] of activeSettingsPublicRegex) {
          if (regex.test(text)) return text.replace(regex, replacement);
        }
      }
    }
    return null;
  }

  // SETTINGS_PUBLIC 收录的是 GitHub 全站通用的界面文案，不依赖当前是否在设置页。
  // 通用词典没有命中时，可以在任意页面使用它补齐公共翻译。
  function lookupPublicTranslation(text) {
    const hasOwn = Object.prototype.hasOwnProperty;
    if (hasOwn.call(SETTINGS_PUBLIC, text)) {
      const value = SETTINGS_PUBLIC[text];
      // 公共词库里有把孤立标点映射为空串的条目，不能在任意页面把标点删掉
      return value ? value : null;
    }

    const lowerKey = text.toLowerCase();
    const publicLower = SETTINGS_PUBLIC_LOWER.get(lowerKey);
    return publicLower ? publicLower : null;
  }

function getActiveSettingsPage() {
  return activeSettingsPage;
}

const SETTINGS_COMMON_SIZE = Object.keys(SETTINGS_COMMON).length;

module.exports = {
  resolveSettingsPage,
  refreshSettingsPage,
  lookupSettingsTranslation,
  lookupPublicTranslation,
  getActiveSettingsPage,
  SETTINGS_COMMON_SIZE,
  RESERVED_ROOTS
};
