const { DEBUG } = require('../config');
const { refreshSettingsPage } = require('../core/settings');
const { processNode } = require('./processor');
const { translateElementAttributes, ATTR_NAMES } = require('./translate');
const { closestSkip } = require('./skip');
const { applyTitle } = require('./title');

  const pendingNodes = new Set();
  const pendingAttrEls = new Set();
  let flushScheduled = false;
  let observer = null;

  function isInBody(node) {
    if (!document.body || !node) return false;
    if (node === document.body) return true;
    const el = node.nodeType === 3 ? node.parentNode : node;
    if (!el || el.nodeType !== 1) return false;
    return document.body.contains(el);
  }

  // 在微任务中批量翻译：DOM 变更与浏览器绘制之间执行，避免新页面先闪出英文帧
  function scheduleFlush() {
    if (flushScheduled) return;
    flushScheduled = true;
    const run = () => {
      flushScheduled = false;
      flush();
    };
    if (typeof queueMicrotask === 'function') queueMicrotask(run);
    else Promise.resolve().then(run);
  }

  function flush() {
    refreshSettingsPage();
    const nodes = Array.from(pendingNodes);
    const attrEls = Array.from(pendingAttrEls);
    pendingNodes.clear();
    pendingAttrEls.clear();

    for (const node of nodes) {
      const connected = node.nodeType === 3 ? !!node.parentNode : node.isConnected;
      if (!connected) continue;
      try {
        processNode(node);
      } catch (err) {
        if (DEBUG) console.warn('[GitHub 汉化] 处理节点失败：', err);
      }
    }

    for (const el of attrEls) {
      if (!el.isConnected || closestSkip(el)) continue;
      try {
        translateElementAttributes(el);
      } catch (err) {
        if (DEBUG) console.warn('[GitHub 汉化] 处理属性失败：', err);
      }
    }

    applyTitle();
    // 丢弃由本次脚本写入所触发的 mutation 记录，避免多余的下一轮 flush
    if (observer) observer.takeRecords();
  }

  function onMutations(mutations) {
    let relevant = false;

    for (const mutation of mutations) {
      if (mutation.type === 'childList') {
        for (const added of mutation.addedNodes) {
          if (isInBody(added)) {
            pendingNodes.add(added);
            relevant = true;
          }
        }
      } else if (mutation.type === 'characterData') {
        if (isInBody(mutation.target)) {
          pendingNodes.add(mutation.target);
          relevant = true;
        }
      } else if (mutation.type === 'attributes') {
        if (isInBody(mutation.target)) {
          pendingAttrEls.add(mutation.target);
          relevant = true;
        }
      }
    }

    if (relevant) scheduleFlush();
  }

  function scanAll() {
    refreshSettingsPage();
    if (document.body) pendingNodes.add(document.body);
    scheduleFlush();
  }

function attachObserver() {
  observer = new MutationObserver(onMutations);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTR_NAMES
  });
}

module.exports = { scanAll, flush, attachObserver };
