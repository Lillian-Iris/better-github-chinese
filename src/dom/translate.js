const { log } = require('../config');
const { translateCore } = require('../core/translate');
const { closestSkip, shouldSkipText } = require('./skip');

  const ATTR_NAMES = ['placeholder', 'aria-label', 'title', 'value'];
  const searchTriggers = new WeakSet(); // aria-label 含 "type / to search" 的搜索触发按钮

  // =========================================================================
  // 4. 文本节点 / 属性替换
  // =========================================================================
  const textMemory = new WeakMap(); // 文本节点 -> 上次由脚本写入的值
  const attrMemory = new WeakMap(); // 元素 -> Map(属性名 -> 上次由脚本写入的值)

  // 顶部搜索按钮的可见文案被拆成 “Type” + “/” + “to search”，需把 Type 译为“输入”
  function isSearchTriggerContext(node) {
    let el = node.parentElement;
    while (el && el !== document.body) {
      if (searchTriggers.has(el)) return true;
      if (el.tagName === 'BUTTON' || el.tagName === 'A' || el.getAttribute('role') === 'button') {
        const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
        return /^(?:Type|输入)\s*\/\s*(?:to search|进行搜索)$/i.test(text);
      }
      el = el.parentElement;
    }
    return false;
  }

  function translateTextNode(node) {
    if (!node || node.nodeType !== 3) return;
    const current = node.nodeValue;
    if (!current) return;
    if (textMemory.get(node) === current) return; // 页面没有把这段文字改回去，跳过
    if (shouldSkipText(node)) return;

    const leading = (current.match(/^\s*/) || [''])[0];
    const trailing = (current.match(/\s*$/) || [''])[0];
    const end = current.length - trailing.length;
    if (end <= leading.length) return; // 纯空白节点

    const rawCore = current.slice(leading.length, end);
    const core = rawCore.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    if (!core) return;

    let zh = translateCore(core);
    if (zh === null || zh === core) return;
    if (core.toLowerCase() === 'type' && isSearchTriggerContext(node)) zh = '输入';

    const next = leading + zh + trailing;
    if (next === current) return;
    textMemory.set(node, next);
    node.nodeValue = next;
    log('文本', core, '→', zh);
  }

  function translateAttribute(el, attr) {
    if (!el.hasAttribute(attr)) return;
    const current = el.getAttribute(attr);
    if (!current) return;

    let memory = attrMemory.get(el);
    if (memory && memory.get(attr) === current) return; // 已由脚本写入且未被改动

    const core = current.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    if (!core) return;
    if (attr === 'aria-label' && /\btype\s*\/\s*to search\b/i.test(core)) searchTriggers.add(el);
    const zh = translateCore(core);
    if (zh === null || zh === core) return;

    if (!memory) {
      memory = new Map();
      attrMemory.set(el, memory);
    }
    memory.set(attr, zh);
    el.setAttribute(attr, zh);
    log('属性', attr, core, '→', zh);
  }

  function translateElementAttributes(el) {
    if (!el || el.nodeType !== 1) return;
    for (const attr of ATTR_NAMES) {
      // 只翻译按钮类 input 的 value，避免改动用户输入框的内容
      if (attr === 'value') {
        if (el.tagName !== 'INPUT') continue;
        const type = (el.getAttribute('type') || 'text').toLowerCase();
        if (type !== 'submit' && type !== 'button' && type !== 'reset') continue;
      }
      translateAttribute(el, attr);
    }
  }

module.exports = {
  ATTR_NAMES,
  translateTextNode,
  translateAttribute,
  translateElementAttributes
};
