const { closestSkip, shouldSkipText } = require('./skip');
const { translateTextNode, translateElementAttributes } = require('./translate');

  // =========================================================================
  // 5. 遍历与批处理
  // =========================================================================
  function processNode(root) {
    if (!root) return;

    if (root.nodeType === 3) {
      translateTextNode(root);
      return;
    }
    if (root.nodeType !== 1 && root.nodeType !== 11) return; // 元素或 DocumentFragment

    if (root.nodeType === 1) {
      if (closestSkip(root)) return;
      translateElementAttributes(root);
      if (root.matches('textarea')) return; // textarea 内部是用户输入，不进入
    }

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (node.nodeType === 3) {
          return shouldSkipText(node) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
        // 元素节点：翻译自身属性，返回 FILTER_SKIP 以继续遍历其子节点
        if (closestSkip(node)) return NodeFilter.FILTER_REJECT;
        translateElementAttributes(node);
        if (node.matches('textarea')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_SKIP;
      }
    });

    let node;
    while ((node = walker.nextNode())) {
      translateTextNode(node); // 只有文本节点会被 accept 并返回
    }
  }

module.exports = { processNode };
