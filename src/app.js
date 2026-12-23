const { DEBUG, log } = require('./config');
const { translateCore, EXACT_SIZE } = require('./core/translate');
const {
  refreshSettingsPage,
  resolveSettingsPage,
  getActiveSettingsPage,
  SETTINGS_COMMON_SIZE
} = require('./core/settings');
const { processNode } = require('./dom/processor');
const { applyTitle } = require('./dom/title');
const { scanAll, attachObserver } = require('./dom/observer');

// =========================================================================
// 启动：首次扫描 + 监听异步更新 / Turbo / PJAX / 软导航
// =========================================================================
function boot() {
  if (!document.body) {
    window.setTimeout(boot, 100);
    return;
  }

  // 任一步骤失败都不应阻止后续步骤（尤其是 observer 挂载）
  refreshSettingsPage(true);
  try {
    processNode(document.body); // 首次扫描放在 observer 之前，避免自己触发自己
  } catch (err) {
    if (DEBUG) console.warn('[GitHub 汉化] 首次扫描失败：', err);
  }
  try {
    applyTitle();
  } catch (err) {
    if (DEBUG) console.warn('[GitHub 汉化] 标题翻译失败：', err);
  }
  attachObserver();

  const navEvents = [
    'turbo:load', 'turbo:render', 'turbo:frame-load',
    'pjax:end', 'soft-nav:end', 'soft-nav:success'
  ];
  for (const name of navEvents) {
    document.addEventListener(name, scanAll, true);
  }
  window.addEventListener('popstate', scanAll);
  window.addEventListener('hashchange', scanAll);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) scanAll();
  });

  log('已启动，通用词条', EXACT_SIZE, '条；设置页词条', SETTINGS_COMMON_SIZE, '条；当前设置页', getActiveSettingsPage() || '未启用');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}

// 便于在控制台检查状态；不暴露任何修改页面之外的权限
if (DEBUG) {
  window.__githubZh = {
    dictionarySize: EXACT_SIZE,
    settingsDictionarySize: SETTINGS_COMMON_SIZE,
    currentSettingsPage: getActiveSettingsPage,
    resolveSettingsPage,
    scan: scanAll,
    translate: translateCore
  };
}
