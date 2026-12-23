  const SKIP_SELECTOR = [
    'script', 'style', 'noscript', 'template',
    'svg', 'math', 'canvas', 'iframe', 'object', 'embed', 'video', 'audio',
    'code', 'pre', 'kbd', 'samp', 'var',
    '[contenteditable="true"]', '[contenteditable=""]',
    '[translate="no"]', '.notranslate', '[data-zh-skip]',
    // Markdown / 评论 / Wiki 等用户内容
    '.markdown-body', '.comment-body', '.js-comment-body', '.wiki-body',
    '[data-testid="markdown-body"]',
    // 代码、差异与编辑器
    '.blob-code', '.blob-code-inner', '.blob-wrapper', '.highlight',
    '.cm-editor', '.CodeMirror', '.monaco-editor',
    '.react-code-lines', '.react-file-line', '.react-code-text',
    '.diff-table', '.js-file-content', '.js-file-line-container',
    // 议题 / PR 标题、仓库描述、提交信息
    '.js-issue-title', '.markdown-title', '.gh-header-title',
    '[data-testid="issue-title"]', '[data-testid="pr-title"]',
    '.commit-title', '.commit-desc', '.commit-message', '.js-commit-message',
    '.repo-description', '[itemprop="description"]', '[itemprop="name"]',
    // 文件列表、文件名、分支名
    '.react-directory-row', '.js-navigation-open', '.final-path',
    '.branch-name', '.commit-ref', '.css-truncate-target',
    // 用户名、头像链接、个人资料名称
    'a.author', 'a[rel="author"]', '.commit-author', '.user-mention', '.js-user-link',
    '.p-name', '.p-nickname', '.vcard-fullname', '.vcard-username',
    '.p-note', '.user-profile-bio', '.user-status-message',
    // 用户自定义标签 / 主题
    '.IssueLabel', '.topic-tag',
    // ----- GitHub 新版 React / Primer 界面（类名带 CSS Modules 哈希，用包含匹配） -----
    'p[class*="description__"]', '[class*="websiteLink"]', '[class*="contextCrumb"]',
    '[class*="RefSelectorText"]', '[class*="IssueLabelToken"]', '[class*="IssueTypeToken"]',
    '[class*="tokenText"]', '[class*="labelDescriptionTooltip"]', '[class*="markdownTitle"]',
    '[class*="authorLoginLink"]', '[class*="authorLink"]', '[class*="filterLink"]',
    '[class*="search-match"]', '[class*="searchMatchText"]', '[class*="truncatedName"]',
    '[class*="topicLabel"]', '[class*="topicName"]', '[class*="BranchName"]',
    '[class*="branchName"]', '[class*="Branch__"]',
    '[class*="prc-TopicTag"]', '[data-component="TopicTag"]',
    // 新版议题 / PR 列表标题、Actions 工作流名与运行标题
    'a[data-testid="issue-listitem-title-link"]', 'a[data-testid="listitem-title-link"]',
    '[data-listview-item-title-container="true"]', '[class*="authorHoverableLink"]',
    'a[href*="/actions/workflows/"]', 'a[href*="/actions/runs/"]'
  ].join(',');

  function closestSkip(el) {
    if (!el || el.nodeType !== 1) return null;
    if (el.matches(SKIP_SELECTOR)) return el;
    return el.closest(SKIP_SELECTOR);
  }

  function shouldSkipText(node) {
    const parent = node.parentElement;
    if (!parent) return true;
    if (parent.closest('textarea')) return true;
    return !!parent.closest(SKIP_SELECTOR);
  }

module.exports = { SKIP_SELECTOR, closestSkip, shouldSkipText };
