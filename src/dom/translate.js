const { log } = require('../config');
const { translateCore } = require('../core/translate');
const { closestSkip, shouldSkipText } = require('./skip');

  const ATTR_NAMES = ['placeholder', 'aria-label', 'title', 'value'];
  const searchTriggers = new WeakSet(); // aria-label 含 "type / to search" 的搜索触发按钮
  const CJK_CHAR = /[\u4e00-\u9fff]/;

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

  // 快捷键提示中的 Type（如 “Type g p …”）后面紧跟 <kbd> 按键，应译为“按”而不是“类型”
  function hasKeycapSibling(node) {
    let sib = node.nextSibling;
    for (let i = 0; sib && i < 3; i++, sib = sib.nextSibling) {
      if (sib.nodeType === 1) {
        if (sib.tagName === 'KBD' || (sib.querySelector && sib.querySelector('kbd'))) return true;
        const text = (sib.textContent || '').trim();
        if (text && !/^[A-Za-z0-9]$/.test(text)) return false;
      } else if (sib.nodeType === 3 && /\S/.test(sib.nodeValue || '')) {
        return false;
      }
    }
    return false;
  }

  // “On main, …” 这类断句中 On 后面紧跟分支名，应译为“在”而不是“开启”
  function isOnBranchContext(node) {
    const next = node.nextSibling;
    return !!(next && next.nodeType === 3 && /^[\w./-]+,\s/.test(next.nodeValue || ''));
  }

  // 判断文本节点后面的相邻内容在翻译后是否以中文开头。
  // 用于把 “As you <a>探索 GitHub</a>” 这类拼接句里的英文空格去掉。
  function nextStartsWithCjk(node) {
    let sib = node.nextSibling;
    while (sib) {
      if (sib.nodeType === 3) {
        const raw = (sib.nodeValue || '').trim();
        if (!raw) {
          sib = sib.nextSibling;
          continue;
        }
        if (CJK_CHAR.test(raw.charAt(0))) return true;
        if (raw.length <= 80) {
          const translated = translateCore(raw);
          if (translated && CJK_CHAR.test(translated.trim().charAt(0))) return true;
        }
        return false;
      }
      if (sib.nodeType === 1) {
        const raw = (sib.textContent || '').trim();
        if (!raw) return false;
        if (CJK_CHAR.test(raw.charAt(0))) return true;
        if (raw.length <= 80) {
          const translated = translateCore(raw);
          if (translated && CJK_CHAR.test(translated.trim().charAt(0))) return true;
        }
        return false;
      }
      sib = sib.nextSibling;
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
    if (core.toLowerCase() === 'type') {
      if (isSearchTriggerContext(node)) zh = '输入';
      else if (hasKeycapSibling(node)) zh = '按';
    } else if (core === 'On' && isOnBranchContext(node)) {
      zh = '在';
    }
    if (zh === null || zh === core) return;

    // 中文与紧随其后的中文链接/片段之间不需要保留英文空格
    const outTrailing = trailing && CJK_CHAR.test(zh.trim().slice(-1)) && nextStartsWithCjk(node) ? '' : trailing;
    const next = leading + zh + outTrailing;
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
