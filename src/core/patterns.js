  const MONTHS = {
    Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6,
    Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12
  };
  const MONTH_RE = '(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)';
  const FULL_MONTHS = {
    January: 1, February: 2, March: 3, April: 4, May: 5, June: 6,
    July: 7, August: 8, September: 9, October: 10, November: 11, December: 12
  };
  const FULL_MONTH_RE = '(January|February|March|April|May|June|July|August|September|October|November|December)';
  const RELATIVE_UNITS = {
    minute: '分钟', hour: '小时', day: '天', week: '周', month: '个月', year: '年'
  };
  const SEARCH_TYPES = {
    repositories: '仓库', code: '代码', issues: '议题', 'pull requests': '拉取请求',
    discussions: '讨论', users: '用户', commits: '提交', packages: '软件包',
    topics: '主题', wikis: 'Wiki', marketplace: '市场'
  };

  function formatMonthDay(month, day) {
    return month + '月' + parseInt(day, 10) + '日';
  }

  function formatFullDate(month, day, year) {
    return year + '年' + formatMonthDay(month, day);
  }

  function formatRelative(count, unit) {
    return count + ' ' + RELATIVE_UNITS[unit.toLowerCase()] + '前';
  }

  function monthNumber(name) {
    return MONTHS[name.charAt(0).toUpperCase() + name.slice(1).toLowerCase()];
  }

  function formatDateTime(mon, day, year, hour, minute, ampm) {
    let h = parseInt(hour, 10) % 12;
    if (ampm.toUpperCase() === 'PM') h += 12;
    const hh = String(h).padStart(2, '0');
    return formatFullDate(monthNumber(mon), day, year) + ' ' + hh + ':' + minute + ' UTC';
  }

  function formatClock(hour, minute, ampm) {
    let h = parseInt(hour, 10) % 12;
    if (ampm.toUpperCase() === 'PM') h += 12;
    return String(h).padStart(2, '0') + ':' + minute;
  }

  function formatCompactNumber(numText, suffix, plus) {
    const num = parseFloat(numText.replace(/,/g, ''));
    if (!isFinite(num)) return null;
    const unit = suffix.toLowerCase();
    let value;
    if (unit === 'k') value = num * 1e3;
    else if (unit === 'm') value = num * 1e6;
    else value = num * 1e9;
    const trim = (n) => String(Number(n.toFixed(2)));
    let out;
    if (value >= 1e8) out = trim(value / 1e8) + ' 亿';
    else if (value >= 1e4) out = trim(value / 1e4) + ' 万';
    else out = trim(value);
    return out + (plus || '');
  }

  function formatCountPhrase(numText, suffix, plus, measure) {
    const formatted = suffix ? formatCompactNumber(numText, suffix, plus) : numText + (plus || '');
    // 中文单位（万/亿）后直接接量词，阿拉伯数字后保留一个空格
    return /[\u4e00-\u9fff]$/.test(formatted) ? formatted + measure : formatted + ' ' + measure;
  }

function createPatterns(translateCore) {
  function localizeWithPrefix(prefix, rest) {
    const zh = translateCore(rest) || rest;
    return /^[\u4e00-\u9fff]/.test(zh) ? prefix + zh : prefix + ' ' + zh;
  }

  function localizeSortField(field) {
    return translateCore(field) || field;
  }

  function localizeSearchType(type) {
    return SEARCH_TYPES[type.toLowerCase()] || type;
  }

  const PATTERNS = [
    // 列表与计数
    [/^Showing\s+([\d,]+)\s*[-–]\s*([\d,]+)\s+of\s+([\d,]+)$/i, '显示第 $1–$2 条，共 $3 条'],
    [/^([\d,]+)\s+commits?$/i, '$1 次提交'],
    [/^([\d,]+)\s+branches?$/i, '$1 个分支'],
    [/^([\d,]+)\s+tags?$/i, '$1 个标签'],
    [/^([\d,]+)\s+files?\s+changed$/i, '$1 个文件已更改'],
    [/^([\d,]+)\s+changed\s+files?$/i, '$1 个文件已更改'],
    [/^([\d,.]+)([kMB]?)\s+stars?$/i, (m, n, s) => formatCountPhrase(n, s, '', '个星标')],
    [/^([\d,.]+)([kMB]?)\s+forks?$/i, (m, n, s) => formatCountPhrase(n, s, '', '个 Fork')],
    [/^([\d,.]+)([kMB]?)\s+watching$/i, (m, n, s) => formatCountPhrase(n, s, '', '人关注')],
    [/^([\d,.]+)([kMB]?)\s+followers?$/i, (m, n, s) => formatCountPhrase(n, s, '', '位关注者')],
    [/^([\d,.]+)([kMB]?)\s+following$/i, (m, n, s) => formatCountPhrase(n, s, '', '人正在关注')],
    [/^([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year$/i, '过去一年 $1 次贡献'],
    [/^([\d,]+)\s+Open$/i, '$1 个开启中'],
    [/^([\d,]+)\s+Closed$/i, '$1 个已关闭'],
    [/^([\d,]+)\s+comments?$/i, '$1 条评论'],
    [/^([\d,]+)\s+participants?$/i, '$1 位参与者'],
    [/^([\d,]+)\s+assignees?$/i, '$1 位负责人'],
    [/^([\d,]+)\s+labels?$/i, '$1 个标签'],
    [/^([\d,]+)\s+milestones?$/i, '$1 个里程碑'],
    [/^([\d,]+)\s+projects?$/i, '$1 个项目'],
    [/^([\d,]+)\s+reviews?$/i, '$1 条评审'],
    [/^(\d+)\s+files?$/i, '$1 个文件'],
    [/^(\d+)\s+contributors?$/i, '$1 位贡献者'],
    [/^([\d,]+)\s+items?$/i, '$1 项'],
    [/^([\d,]+\+?)\s+workflow runs?$/i, '$1 次工作流运行'],
    [/^([\d,.]+)([kMB]?)(\+?)\s+results?$/i, (m, n, s, plus) => formatCountPhrase(n, s, plus, '条结果')],
    [/^([\d,.]+)([kMB])\s+files?$/i, (m, n, s) => formatCountPhrase(n, s, '', '个文件')],
    [/^Updated: (.+)$/i, (m, rest) => '更新于：' + (translateCore(rest) || rest)],
    [/^Updated on (.+)$/i, (m, rest) => '更新于：' + (translateCore(rest) || rest)],
    [/^Here are ([\d,]+) public repositories matching this topic\.\.\.$/i, (m, n) => '共有 ' + n + ' 个符合此主题的公开仓库…'],
    [/^Show (\d+) more matches?$/i, '再显示 $1 条匹配结果'],
    [/^Copy to clipboard digest for (.+)$/i, '复制 $1 的摘要到剪贴板'],
    [/^Diff for: (.+)$/, '差异：$1'],
    [/^Lines changed: (\d+) additions? & (\d+) deletions?$/i, '更改行数：新增 $1 行，删除 $2 行'],
    [/^([\d,]+) lines \(([\d,]+) loc\) · (.+)$/i, '$1 行（$2 行代码）· $3'],

    // 分页、排序、筛选
    [/^Page (\d+)(\.\.\.|…)?$/, '第 $1 页$2'],
    [/^Sort by (.+?) (ascending|descending)$/i, (m, field, dir) => '按' + localizeSortField(field) + (dir.toLowerCase() === 'ascending' ? '升序' : '降序') + '排序'],
    [/^Sort comments: (.+)$/i, (m, field) => '评论排序：' + localizeSortField(field)],
    [/^Pull request stack, position (\d+) of (\d+)$/i, '拉取请求堆栈，第 $1 个，共 $2 个'],
    [/^See the (\d+) items? in this collection$/i, '查看此合集中的 $1 个项目'],

    // 日期与相对时间（GitHub 的 relative-time 文本节点）
    [new RegExp('^on ' + MONTH_RE + ' (\\d{1,2}), (\\d{4})$'), (m, mon, day, year) => formatFullDate(MONTHS[mon], day, year)],
    [new RegExp('^on ' + MONTH_RE + ' (\\d{1,2})$'), (m, mon, day) => formatMonthDay(MONTHS[mon], day)],
    [/^on (.*\d+月\d+日.*)$/, '于 $1'],
    [new RegExp('^' + MONTH_RE + ' (\\d{1,2}), (\\d{4})$'), (m, mon, day, year) => formatFullDate(MONTHS[mon], day, year)],
    [new RegExp('^' + MONTH_RE + ' (\\d{1,2})$'), (m, mon, day) => formatMonthDay(MONTHS[mon], day)],
    [/^(\d+)\s+(minute|hour|day|week|month|year)s?\s+ago$/i, (m, n, unit) => formatRelative(parseInt(n, 10), unit)],
    [/^an?\s+(minute|hour|day|week|month|year)\s+ago$/i, (m, unit) => formatRelative(1, unit)],
    [/^just now$/i, '刚刚'],
    [new RegExp('^' + MONTH_RE + ' (\\d{1,2}), (\\d{4}), (\\d{1,2}):(\\d{2}) (AM|PM) UTC$'), (m, mon, day, year, hour, minute, ampm) => formatDateTime(mon, day, year, hour, minute, ampm)],
    [/^([\d,.]+)([kMB])(\+?)$/, (m, n, unit, plus) => formatCompactNumber(n, unit, plus) || m],

    // Actions 运行列表
    [/^More actions for workflow run (\d+)$/i, '工作流运行 $1 的更多操作'],
    [/^Auto-refresh: (\d+)s$/i, '自动刷新：每 $1 秒'],
    [/^completed successfully: Run (\d+) of (.+)$/i, '已成功完成：工作流运行 $1（$2）'],
    [/^skipped: Run (\d+) of (.+)$/i, '已跳过：工作流运行 $1（$2）'],
    [/^requires action with the application: Run (\d+) of (.+)$/i, '需要应用操作：工作流运行 $1（$2）'],
    [/^currently running: Run (\d+) of (.+?)\. (.+)$/i, (m, n, workflow, title) => '当前正在运行：工作流运行 ' + n + '（' + workflow + '）· ' + title],
    [/^queued: Run (\d+) of (.+?)\.$/i, (m, n, workflow) => '排队中：工作流运行 ' + n + '（' + workflow + '）'],
    [/^Workflow runs for (.+?) results$/, '$1 的工作流运行结果'],
    [/^Workflow runs for (.+)$/, '$1 的工作流运行'],
    [/^Use workflow from: (.+)$/, '使用工作流，来源：$1'],
    [/^Fork your own copy of (.+)$/, '将 $1 Fork 到你自己的账户'],

    // 搜索 / Explore / PR / 用户提示
    [new RegExp('^(.+?) Search Results · (.+)$'), (m, type, query) => localizeSearchType(type) + '搜索结果 · ' + query],
    [/^(\d+) linked issues? for pull request (.+)$/i, '$1 个关联议题：$2'],
    [/^([\d,]+) users? starred this repository$/i, '$1 位用户星标了此仓库'],
    [/^Repository menu: (.+)$/i, '仓库菜单：$1'],
    [/^View (@?.+?)[’']s profile$/, '查看 $1 的个人资料'],
    [/^@?(.+?)[’']s profile$/i, '$1 的个人资料'],
    [/^React with (.+)$/, '用 $1 回应'],
    [/^Status checks: (.+)$/, (m, rest) => '状态检查：' + (translateCore(rest) || rest)],
    [/^Use suggested repository name (.+)$/, '使用建议的仓库名称 $1'],
    [/^Choose visibility: (.+)$/, (m, rest) => '选择可见性：' + (translateCore(rest) || rest)],
    [/^Choose hash algorithm: (.+)$/, '选择哈希算法：$1'],
    [/^Preview: (.+) repository preview options$/, '预览：$1 仓库预览选项'],
    [/^(.+), Owner \(Required\)$/, '$1，所有者（必填）'],
    [/^commits by (.+)$/, '由 $1 提交'],
    [/^Mentioned in (.+)$/, (m, rest) => '提及于：' + (translateCore(rest) || rest)],
    [/^(\d+) merged pull requests?, (\d+) issues? and (\d+) commits?$/i, (m, pr, issues, commits) => pr + ' 个已合并的拉取请求、' + issues + ' 个议题和 ' + commits + ' 次提交'],
    [/^, mentioned by (.+)$/, '，由 $1 提及'],
    [/^, added by (.+)$/, '，由 $1 添加'],
    [/^from ([^\s]+\/[^\s]+)$/, '来自 $1'],
    [/^and (\d+) more$/, '以及另外 $1 个'],
    [/^Referenced by (\d+) commits?$/, '被 $1 次提交引用'],
    [/^, (\d+)% complete$/, '，已完成 $1%'],
    [/^Actions for (.+?)[’']s comment, (.+)$/i, (m, name, rest) => '针对 ' + name + ' 评论的操作，' + (translateCore(rest) || rest)],
    [/^(\d{1,2}):(\d{2}) (AM|PM) on ([A-Z][a-z]+) (\d{1,2}), (\d{4})$/, (m, hh, mm, ampm, mon, day, year) => formatFullDate(FULL_MONTHS[mon], day, year) + ' ' + formatClock(hh, mm, ampm)],
    [/^This user has previously committed to the (.+) repository\.$/i, '此用户此前曾向 $1 仓库提交过代码。'],
    [/^This user is a member of the (.+) organization\.$/i, '此用户是 $1 组织的成员。'],
    [/^wants to merge (\d+) commits? into$/i, '希望将 $1 个提交合并到'],
    [/^Commits on (.+)$/i, (m, rest) => '提交于 ' + (translateCore(rest) || rest)],
    [/^Copy full SHA for ([0-9a-f]+)$/i, '复制 $1 的完整 SHA'],
    [/^Show description for ([0-9a-f]+)$/i, '显示 $1 的提交说明'],
    [/^Show (\d+) authors?$/i, '显示 $1 位作者'],

    // 属性中的动态文案
    [/^([A-Z][A-Za-z0-9+#.\- ]*) language$/, '$1 语言'],
    [/^(?!New\b|Add\b|Create\b|Delete\b|Rename\b|Switch\b|View\b|Choose\b|Select\b|Filter\b|Search\b|Find\b|Compare\b|Target\b|Base\b|Head\b|Default\b|Current\b)([A-Za-z0-9._/-]+) branch$/i, '$1 分支'],
    [/^(?!Add\b|New\b|Create\b|Delete\b|Choose\b|Select\b|Edit\b|Remove\b|Update\b|Manage\b|View\b|No\b|Other\b|The\b|This\b|A\b|License\b)([A-Za-z0-9][A-Za-z0-9.+-]*) license$/i, '$1 许可证'],
    [/^Security: ([^\s/]+\/[^\s/]+)$/, '安全：$1'],
    [/^Filter advisories: (.+)$/i, '筛选安全公告：$1'],
    [/^Severity: (critical|high|moderate|low)$/i, (m, level) => {
      const map = { critical: '严重', high: '高', moderate: '中', low: '低' };
      return '严重程度：' + (map[level.toLowerCase()] || level);
    }],

    // 日期时间 / 周历 / 时长 / 计数扩展（Insights、Actions、通知、安全日志等）
    [new RegExp('^' + MONTH_RE + ' (\\d{1,2}), (\\d{4}), (\\d{1,2}):(\\d{2}) GMT([+-]\\d+)$'), (m, mon, day, year, hh, mm, tz) => formatFullDate(MONTHS[mon], day, year) + ' ' + hh + ':' + mm + ' GMT' + tz],
    [new RegExp('^' + MONTH_RE + ' (\\d{1,2})\\s*[-–]\\s*' + MONTH_RE + ' (\\d{1,2}), (\\d{4})$'), (m, m1, d1, m2, d2, y) => y + '年' + MONTHS[m1] + '月' + parseInt(d1, 10) + '日 – ' + MONTHS[m2] + '月' + parseInt(d2, 10) + '日'],
    [new RegExp('^' + FULL_MONTH_RE + ' (\\d{1,2}), (\\d{4})$'), (m, mon, day, y) => formatFullDate(FULL_MONTHS[mon], day, y)],
    [new RegExp('^(\\d{1,2}) ' + MONTH_RE + ' (\\d{4})$'), (m, day, mon, y) => formatFullDate(MONTHS[mon], day, y)],
    [new RegExp('^(\\d{1,2}) ' + MONTH_RE + ' (\\d{1,2}):(\\d{2})$'), (m, day, mon, hh, mm) => MONTHS[mon] + '月' + parseInt(day, 10) + '日 ' + hh.padStart(2, '0') + ':' + mm],
    [/^Sponsor (@?[\w.-]+(?:\/[\w.-]+)?)$/, '赞助 $1'],
    [/^(.+?), type \/ to search$/, '$1，输入 / 搜索'],
    [/^([\d,.]+)\s+stars today$/i, '今日 $1 星标'],
    [/^([\d,.]+)\s+stars this week$/i, '本周 $1 星标'],
    [/^([\d,.]+)\s+stars this month$/i, '本月 $1 星标'],
    [new RegExp('^' + FULL_MONTH_RE + ' (\\d{1,2}), (\\d{4})\\s*[-–]\\s*' + FULL_MONTH_RE + ' (\\d{1,2}), (\\d{4})$'), (m, m1, d1, y1, m2, d2, y2) => formatFullDate(FULL_MONTHS[m1], d1, y1) + ' – ' + formatFullDate(FULL_MONTHS[m2], d2, y2)],
    [/^Commit ([0-9a-f]{7,40})$/i, '提交 $1'],
    [/^Welcome to the (.+) wiki!$/i, (m, name) => '欢迎来到 ' + name + ' 的 Wiki！'],
    [/^Wiki: ([^\s/]+\/[^\s/]+)$/, 'Wiki：$1'],
    [new RegExp('^' + MONTH_RE + ' (\\d{4})$'), (m, mon, year) => year + '年' + MONTHS[mon] + '月'],
    [/^This contribution was made on (.+)$/i, (m, rest) => '此贡献创建于 ' + (translateCore(rest) || rest)],
    [/^Added on (.+?) \| Last used (.+)$/i, (m, a, b) => '添加于 ' + (translateCore(a) || a) + ' | 上次使用' + (translateCore(b) || b)],
    [/^less than an? (minute|hour|day|week|month|year) ago$/i, (m, unit) => '不到 1 ' + RELATIVE_UNITS[unit.toLowerCase()] + '前'],
    [/^(\d+) (minute|hour|day|week|month|year)s?$/i, (m, n, unit) => n + ' ' + RELATIVE_UNITS[unit.toLowerCase()]],
    [/^Last (\d+) (days?|weeks?|months?|years?)$/i, (m, n, word) => '最近 ' + n + ' ' + RELATIVE_UNITS[word.toLowerCase().replace(/s$/, '')]],
    [/^(\d+)m (\d+)s$/, '$1 分 $2 秒'],
    [/^(\d+)h (\d+)m$/, '$1 小时 $2 分'],
    [/^([\d,.]+) (Views|Clones|Unique visitors|Unique cloners)$/, (m, n, label) => {
      const map = { views: '次浏览', clones: '次克隆', 'unique visitors': '位独立访客', 'unique cloners': '位独立克隆者' };
      return n + ' ' + (map[label.toLowerCase()] || label);
    }],
    [/^\+\s*(\d+) releases?$/i, '+ $1 个发行版'],
    [/^(\d+) (pull requests?|issues?|items?) of (\d+) selected$/i, (m, selected, kind, total) => {
      const map = { 'pull request': '个拉取请求', 'pull requests': '个拉取请求', issue: '个议题', issues: '个议题', item: '项', items: '项' };
      return '已选 ' + selected + ' ' + (map[kind.toLowerCase()] || '项') + '，共 ' + total + ' 个';
    }],
    [/^of (\d+) selected$/i, '已选 $1 项'],
    [/^Showing data from (.+?) to$/i, '显示数据：$1 至'],
    [/^Usage for (.+)\.$/, (m, rest) => '用量：' + (translateCore(rest) || rest) + '。'],
    [/^Contribution activity in (\d{4}), (\d+) of (\d+)$/, '$1 年贡献活动（$2/$3）'],
    [/^Created (\d+) repositor(?:y|ies)$/i, '创建了 $1 个仓库'],
    [/^Created ([\d,]+) commits? in (\d+) repositor(?:y|ies)$/i, (m, commits, repos) => '在 ' + repos + ' 个仓库中创建了 ' + commits + ' 次提交'],
    [/^Created (\d+) other repositor(?:y|ies)$/i, '又创建了 $1 个仓库'],
    [/^(\d+)% of commits in ([A-Z][a-z]+) were made to (.+)$/, (m, percent, month, repo) => (FULL_MONTHS[month] ? FULL_MONTHS[month] + '月' : month) + '的提交中有 ' + percent + '% 提交至 ' + repo],
    [/^Owned by (.+)$/, '所有者：$1'],
    [/^Last used about (.+)$/i, (m, rest) => '上次使用：' + (translateCore(rest) || rest)],
    [/^Current scope: (.+)\.$/, '当前范围：$1。'],
    [/^(\d+)-core • (\d+)GB RAM • (\d+)GB$/, (m, cores, ram, disk) => cores + ' 核 · ' + ram + 'GB 内存 · ' + disk + 'GB 存储'],
    [/^Good (morning|afternoon|evening), (.+)!$/, (m, part, name) => {
      const map = { morning: '早上好', afternoon: '下午好', evening: '晚上好' };
      return (map[part.toLowerCase()] || '你好') + '，' + name + '！';
    }],
    [/^Sort by: (.+)$/i, (m, rest) => '排序方式：' + (translateCore(rest) || rest)],
    [/^Filter: (.+)$/i, (m, rest) => '筛选：' + (translateCore(rest) || rest)],
    [/^Type: (.+)$/i, (m, rest) => '类型：' + (translateCore(rest) || rest)],
    [/^(Period|Mode|Model|Environment): (.+)$/i, (m, label, rest) => translateCore(label) + '：' + (translateCore(rest) || rest)],
    [/^Branch: (.+)$/, '分支：$1'],
    [/^Expand (.+)$/, (m, rest) => '展开：' + (translateCore(rest) || rest)],
    [/^Filter by age: (.+)$/i, (m, rest) => '按时间筛选：' + (translateCore(rest) || rest)],
    [/^(\d+) recently viewed$/i, '最近查看 $1 个'],
    [/^(\d+) starred topics$/i, '$1 个已星标主题'],
    [/^(\d+) repositories$/i, '$1 个仓库'],
    [/^(\d+) stargazers$/i, '$1 位星标者'],
    [/^(\d+) starred repositories$/i, '$1 个已星标仓库'],
    [/^Star this repository \((\d+)\)$/, '为此仓库加星标（$1）'],
    [/^Star ([A-Za-z0-9_.-]+)$/, '为 $1 加星标'],
    [/^(.+), Not connected\. View details$/, '$1，未连接。查看详情'],
    [/^repository body .+$/i, '仓库正文'],
    [/^Repo Details .+$/i, '仓库详情'],
    [/^Advanced filter dialog: (\d+) valid filters?$/i, (m, n) => '高级筛选对话框：' + n + ' 个有效筛选条件'],
    [/^"(.+)" Issue type list item$/, '“$1”议题类型列表项'],
    [/^Edit ([A-Z][A-Z0-9_]+)$/, '编辑 $1'],
    [/^Delete ([A-Z][A-Z0-9_]+)$/, '删除 $1'],
    [/^Pin ([\w.-]+\/[\w.-]+)$/, '置顶 $1'],
    [/^Star ([\w.-]+\/[\w.-]+)$/, '为 $1 加星标'],
    [/^Watch: Participating in (.+?)\. (\d+) users? are watching this repository\. Click to change subscription settings\.$/, (m, repo, n) => '已关注：参与 ' + repo + '。有 ' + n + ' 位用户正在关注此仓库。点击更改订阅设置。'],
    [/^The chart has (\d+) X axis displaying categories\.$/, '图表有 $1 个 X 轴，显示分类。'],
    [/^The chart has (\d+) ([XY]) axis displaying (.+?)\. Data ranges from (.+?) to (.+)\.$/, (m, n, axis, label, from, to) => '图表有 ' + n + ' 个 ' + axis + ' 轴，显示 ' + label + '。数据范围从 ' + from + ' 到 ' + to + '。'],
    [/^The chart has (\d+) ([XY]) axis displaying (.+?)\.$/, (m, n, axis, label) => '图表有 ' + n + ' 个 ' + axis + ' 轴，显示 ' + label + '。'],
    [/^Bar chart with (\d+) data series?\.$/, '条形图，含 $1 个数据系列。'],
    [/^Bar chart with (\d+) bars?\.$/, '条形图，含 $1 个条形。'],
    [/^Line chart with (\d+) data points?\.$/, '折线图，含 $1 个数据点。'],
    [/^View as data table, (.+)$/, '以数据表形式查看，$1'],
    [/^Learn more about (.+?) \(opens in a new tab\)$/, (m, rest) => localizeWithPrefix('详细了解', rest) + '（在新标签页中打开）'],
    [/^Learn more about (.+)$/, (m, rest) => localizeWithPrefix('详细了解', rest)],
    [/^You own (.+) and are not a member of any organizations?\.?$/, (m, repo) => '你拥有 ' + repo + '，且不属于任何组织。'],
    [/^([A-Za-z][A-Za-z0-9+#. -]{0,24}): (\d+(?:\.\d+)?%)$/, '$1：$2']
  ];

  return PATTERNS;
}

  // 浏览器标签页标题的固定前缀（只翻译已知 UI 前缀，不碰议题标题、仓库名、用户名）
  const TITLE_PATTERNS = [
    [/^New issue · (.+)$/, '新建议题 · $1'],
    [/^New pull request · (.+)$/, '新建拉取请求 · $1'],
    [/^Issues · (.+)$/, '议题 · $1'],
    [/^Pull requests · (.+)$/, '拉取请求 · $1'],
    [/^Actions · (.+)$/, '自动化 · $1'],
    [/^Projects · (.+)$/, '项目 · $1'],
    [/^Security · (.+)$/, '安全 · $1'],
    [/^Insights · (.+)$/, '洞察 · $1'],
    [/^Settings · (.+)$/, '设置 · $1'],
    [/^Discussions · (.+)$/, '讨论 · $1'],
    [/^Packages · (.+)$/, '软件包 · $1'],
    [/^Search · (.+)$/, '搜索 · $1'],
    [/^Notifications$/, '通知'],
    [/^Pull requests$/, '拉取请求'],
    [/^Issues$/, '议题'],
    [/^Inbox · Pull requests$/, '收件箱 · 拉取请求'],
    [/^Assigned to me · Issues$/, '指派给我 · 议题'],
    [/^Explore GitHub$/, '探索 GitHub'],
    [/^Trending\s+repositories on GitHub today$/i, '今日 GitHub 热门仓库'],
    [/^(.+) · GitHub Topics$/i, '$1 · GitHub 主题'],
    [/^Marketplace · Tools to improve your workflow$/, '市场 · 改善工作流的工具'],
    [/^Page not found · GitHub$/, '未找到页面 · GitHub'],
    [/^Repository search results$/, '仓库搜索结果'],
    [/^Issue search results$/, '议题搜索结果'],
    [/^Code search results$/, '代码搜索结果'],
    [/^All workflows$/i, '所有工作流'],
    [/^All Workflow Runs$/i, '所有工作流运行'],
    [/^Overview · (.+)$/, '概览 · $1'],
    [/^Commits · (.+)$/, '提交 · $1'],
    [/^Branches · (.+)$/, '分支 · $1'],
    [/^Tags · (.+)$/, '标签 · $1'],
    [/^Releases · (.+)$/, '发行版 · $1'],
    [/^Pulse · (.+)$/, '动态 · $1'],
    [/^Graphs · (.+)$/, '图表 · $1'],
    [/^Network · (.+)$/, '网络 · $1'],
    [/^Compare · (.+)$/, '比较 · $1'],
    [/^Code · (.+)$/, '代码 · $1'],
    [/^Community · (.+)$/, '社区 · $1'],
    [/^Forks · (.+)$/, 'Fork · $1'],
    [/^Stars · (.+)$/, '星标 · $1'],
    [/^Watchers · (.+)$/, '关注者 · $1'],
    [/^Wiki · (.+)$/, 'Wiki · $1'],
    [/^(.+) · Issue #(\d+) · (.+)$/, '$1 · 议题 #$2 · $3'],
    [/^(.+) · Pull Request #(\d+) · (.+)$/, '$1 · 拉取请求 #$2 · $3'],
    [/^(.+\.\S+) at ([^\s·]+) · (.+)$/, '$1（$2）· $3'],
    [/^(.+?)[’']s gists$/, '$1 的代码片段'],
    [/^New pull request$/, '新建拉取请求'],
    [/^New issue$/, '新建议题'],
    [/^New repository$/, '新建仓库'],
    [/^Codespaces$/, '代码空间'],
    [/^Your profile$/, '你的个人资料'],
    [/^Appearance$/, '外观'],
    [/^Notification Settings$/, '通知设置'],
    [/^Email settings$/, '电子邮件设置'],
    [/^Your Repositories$/, '你的仓库'],
    [/^Your Stars$/, '你的星标']
  ];

module.exports = { createPatterns, TITLE_PATTERNS };
