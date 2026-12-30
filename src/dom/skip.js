const { RESERVED_ROOTS } = require('../core/settings');

  const SKIP_SELECTOR = [
    'script', 'style', 'noscript', 'template',
    // 只跳过图标内部路径等非文案节点；<svg> 的 aria-label/title 和 <title> 文案仍可翻译
    'svg > *:not(title)', 'svg text',
    'math', 'canvas', 'iframe', 'object', 'embed', 'video', 'audio',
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
    // 文件列表只跳过文件名与提交信息；日期、目录/文件类型等界面文案需要翻译
    '.react-directory-filename-column', '.react-directory-commit-message',
    '.js-navigation-open', '.final-path',
    '.branch-name', '.commit-ref', '.css-truncate-target',
    // 用户名、头像链接、个人资料名称
    'a.author', 'a[rel="author"]', '.commit-author', '.user-mention', '.js-user-link',
    '.p-name', '.p-nickname', '.vcard-fullname', '.vcard-username',
    '.p-note', '.user-profile-bio', '.user-status-message',
    // 用户自定义标签 / 主题
    '.IssueLabel', '.topic-tag',
    // 标签页中的标签名、描述与议题状态名
    '[class*="labelRowTitleLabel"]', '[class*="labelRowDescriptionItemDescription"]',
    '[data-testid="header-state"]',
    '[aria-label$="More information available below."]',
    // 讨论分类名称与分类说明
    'a[href*="/discussions/categories/"]', 'h2#discussions-list',
    '#discussions-list ~ .Subhead-description',
    // 搜索 / 筛选输入框里的查询词（如 is:issue、category:"..."）
    '.styled-input-content', '.QueryBuilder-StyledInputContent',
    '[data-type="filter-expression"]',
    // ----- GitHub 新版 React / Primer 界面（类名带 CSS Modules 哈希，用包含匹配） -----
    'p[class*="description__"]', '[class*="websiteLink"]',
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
    'a[href*="/actions/workflows/"]', 'a[href*="/actions/runs/"]',
    // 仓库侧栏的贡献者、提交作者头像与最新提交信息（用户内容）
    '[class*="SidebarContributors"]', '[class*="AuthorAvatar"]',
    'a.Link--secondary[href*="/commit/"]'
  ].join(',');

  // 面包屑里既有界面标题（Settings / Notifications / Explore），也有用户名和仓库名。
  // 只跳过路径首段不是 GitHub 保留路径的面包屑，避免误翻译用户名/仓库名。
  function isUserBreadcrumb(el) {
    const crumb = el.closest('[class*="contextCrumb"]');
    if (!crumb) return false;
    const anchor = crumb.closest('a[href]') || crumb.querySelector('a[href]');
    if (!anchor) return false;
    const href = anchor.getAttribute('href') || '';
    if (!href || href === '#') return false;
    let pathname = href;
    try {
      pathname = new URL(href, 'https://github.com').pathname;
    } catch (err) {
      return false;
    }
    const first = pathname.split('/').filter(Boolean)[0];
    if (!first) return false;
    return !RESERVED_ROOTS.has(first.toLowerCase());
  }

  function closestSkip(el) {
    if (!el || el.nodeType !== 1) return null;
    if (el.matches(SKIP_SELECTOR)) return el;
    const skipped = el.closest(SKIP_SELECTOR);
    if (skipped) return skipped;
    if (isUserBreadcrumb(el)) return el.closest('[class*="contextCrumb"]');
    return null;
  }

  function shouldSkipText(node) {
    const parent = node.parentElement;
    if (!parent) return true;
    if (parent.closest('textarea')) return true;
    return !!closestSkip(parent);
  }

module.exports = { SKIP_SELECTOR, closestSkip, shouldSkipText };
