(function () {
  const STORAGE_KEYS = {
    items: "ai-radar-items",
    sources: "ai-radar-sources",
    refresh: "ai-radar-last-refresh",
    sourceStatus: "ai-radar-source-status",
    apiKey: "ai-radar-openai-key",
    model: "ai-radar-openai-model",
    apiAutoRefresh: "ai-radar-api-auto-refresh",
    apiRefreshFrequency: "ai-radar-api-refresh-frequency"
  };

  const SOURCE_PRIORITIES = {
    official: 100,
    research: 85,
    media: 68,
    creator: 54,
    community: 40
  };

  const defaultSources = [
    { id: "openai-news-rss", label: "OpenAI News RSS", type: "rss", company: "OpenAI", region: "海外", url: "https://openai.com/news/rss.xml", enabled: true, priority: 100, category: "official", ownerType: "官网" },
    { id: "anthropic-news", label: "Anthropic News", type: "website", company: "Anthropic", region: "海外", url: "https://www.anthropic.com/news", selector: "a[href*='/news/']", enabled: true, priority: 100, category: "official", ownerType: "官网" },
    { id: "google-ai-blog", label: "Google AI Blog", type: "rss", company: "Google", region: "海外", url: "https://blog.google/technology/ai/rss/", enabled: true, priority: 100, category: "official", ownerType: "官网" },
    { id: "perplexity-blog", label: "Perplexity Blog", type: "website", company: "Perplexity", region: "海外", url: "https://www.perplexity.ai/hub/blog", selector: "a[href*='/hub/']", enabled: true, priority: 92, category: "official", ownerType: "官网" },
    { id: "runway-news", label: "Runway News", type: "website", company: "Runway", region: "海外", url: "https://runwayml.com/news/", selector: "a[href*='/news/']", enabled: true, priority: 88, category: "official", ownerType: "官网" },
    { id: "microsoft-ai-blog", label: "Microsoft AI Blog", type: "rss", company: "Microsoft", region: "海外", url: "https://blogs.microsoft.com/feed/", enabled: true, priority: 95, category: "official", ownerType: "官网" },
    { id: "moonshot-news", label: "Moonshot News", type: "website", company: "月之暗面", region: "国内", url: "https://www.moonshot.cn/news", selector: "a[href*='/news']", enabled: true, priority: 92, category: "official", ownerType: "官网", diagnosticHint: "已切换到明确的 news 子路径，并启用测试。" },
    { id: "zhipu-news", label: "Zhipu News", type: "website", company: "智谱", region: "国内", url: "https://www.zhipuai.cn/news", selector: "a[href*='/news']", enabled: true, priority: 90, category: "official", ownerType: "官网", diagnosticHint: "已切换到明确的 news 子路径，并启用测试。" },
    { id: "minimax-news", label: "MiniMax News", type: "website", company: "MiniMax", region: "国内", url: "https://www.minimaxi.com/news", selector: "a[href*='/news']", enabled: true, priority: 86, category: "official", ownerType: "官网", diagnosticHint: "已切换到明确的 news 子路径，并启用测试。" },
    { id: "tongyi-news", label: "Tongyi News", type: "website", company: "阿里云", region: "国内", url: "https://tongyi.aliyun.com/news", selector: "a[href*='/news']", enabled: true, priority: 93, category: "official", ownerType: "官网", diagnosticHint: "已切换到明确的 news 子路径，并启用测试。" },
    { id: "36kr-ai", label: "36Kr AI", type: "website", company: "36Kr", region: "国内", url: "https://36kr.com/information/AI", selector: "a[href*='/information/AI']", enabled: true, priority: 68, category: "media", ownerType: "媒体", diagnosticHint: "指定 AI 频道且启用，若仍失败可改用 36kr 通用 RSS。" },
    { id: "the-information-ai", label: "The Information AI", type: "website", company: "The Information", region: "海外", url: "https://www.theinformation.com/artificial-intelligence", selector: "a[href*='/artificial-intelligence']", enabled: true, priority: 72, category: "media", ownerType: "媒体", diagnosticHint: "尝试以静态链接抓取，若受 paywall 影响可暂时禁用。" },
    { id: "creator-latent-space", label: "Latent Space", type: "website", company: "Latent Space", region: "海外", url: "https://www.latent.space/blog", selector: "a[href*='/blog']", enabled: true, priority: 62, category: "creator", ownerType: "博主", followerCount: 110000, diagnosticHint: "已改为 blog 子路径并启用。" },
    { id: "creator-jiqizhixin", label: "机器之心", type: "website", company: "机器之心", region: "国内", url: "https://www.jiqizhixin.com", selector: "a[href*='/news']", enabled: true, priority: 60, category: "creator", ownerType: "博主", followerCount: 850000, diagnosticHint: "指定 news selector 并启用。" }
  ];

  const seedItems = [
    {
      id: "openai-agents-platform",
      title: "OpenAI 强化面向开发者的 Agents 工作流能力",
      company: "OpenAI",
      region: "海外",
      eventType: "开发者能力",
      tags: ["Agent", "Coding", "Enterprise"],
      keywords: ["Agent", "API", "工作流"],
      date: "2026-03-18",
      product: "OpenAI Platform",
      summary: "围绕 agent 编排、工具调用与生产级接入，OpenAI 的平台能力更明显地从模型展示走向任务执行闭环。",
      detail: "平台叙事已经从单点模型能力转向可运营的任务栈。对产品经理和研发团队来说，价值不只是更强回答，而是更少胶水代码、更清晰权限边界，以及更容易演示给业务方看的交付路径。",
      sourceLabel: "OpenAI News RSS",
      sourceType: "官网",
      sourceCategory: "official",
      sourcePriority: 100,
      link: "https://openai.com/news/",
      collaborationDirection: "优先与工作流编排、函数调用、内部知识库接入团队协同。",
      impactArea: "开发者与平台产品",
      confidence: 0.92
    },
    {
      id: "anthropic-claude-workflow",
      title: "Anthropic 持续强化 Claude 在专业工作流中的定位",
      company: "Anthropic",
      region: "海外",
      eventType: "功能更新",
      tags: ["Coding", "Agent", "Enterprise"],
      keywords: ["工作流", "可靠性", "协作"],
      date: "2026-03-17",
      product: "Claude",
      summary: "Claude 的更新继续围绕长文本、可靠输出和复杂流程协作，明显向知识工作场景靠拢。",
      detail: "这类动作没有新模型发布那么吸睛，却更能说明产品落点。团队正在把能力包装成一套稳定的专业工作方式，而不是一次性的聊天体验。",
      sourceLabel: "Anthropic News",
      sourceType: "官网",
      sourceCategory: "official",
      sourcePriority: 100,
      link: "https://www.anthropic.com/news",
      collaborationDirection: "适合与研究运营、知识管理和法务风控协同验证高可靠场景。",
      impactArea: "战略研究与专业工作台",
      confidence: 0.88
    },
    {
      id: "google-gemini-workspace",
      title: "Google 把 Gemini 更深地嵌入 Workspace 工作流",
      company: "Google",
      region: "海外",
      eventType: "功能更新",
      tags: ["Enterprise", "Multimodal"],
      keywords: ["办公套件", "协同", "嵌入式AI"],
      date: "2026-03-16",
      product: "Gemini",
      summary: "Google 的重点不是单点爆发，而是把 AI 能力持续嵌入用户已经存在的工作路径。",
      detail: "竞争开始转向真实使用频率与组织习惯改造。谁能更自然地嵌进文档、邮件、会议和检索流程，谁就更容易形成持续留存。",
      sourceLabel: "Google AI Blog",
      sourceType: "官网",
      sourceCategory: "official",
      sourcePriority: 100,
      link: "https://blog.google/technology/ai/",
      collaborationDirection: "建议和办公协同、企业IT与数据治理团队一起定义接入边界。",
      impactArea: "企业产品与组织协同",
      confidence: 0.84
    },
    {
      id: "perplexity-search-stack",
      title: "Perplexity 继续升级搜索型 AI 的完整体验",
      company: "Perplexity",
      region: "海外",
      eventType: "功能更新",
      tags: ["Search", "Agent"],
      keywords: ["搜索", "研究", "引用"],
      date: "2026-03-15",
      product: "Perplexity",
      summary: "Perplexity 正在把引用、检索、研究和后续动作衔接成一个连贯的搜索工作台。",
      detail: "搜索产品的关键不只是答得对，而是用户在找到信息后还能否继续推进任务。检索之后的组织、分享和再生成，正在成为新的竞争点。",
      sourceLabel: "Perplexity Blog",
      sourceType: "官网",
      sourceCategory: "official",
      sourcePriority: 92,
      link: "https://www.perplexity.ai/hub/blog",
      collaborationDirection: "适合与研究团队、搜索策略和内容运营共同拆解引文体验。",
      impactArea: "研究产品与搜索工作流",
      confidence: 0.83
    },
    {
      id: "runway-video-generation",
      title: "Runway 发布新一代视频生成能力",
      company: "Runway",
      region: "海外",
      eventType: "模型发布",
      tags: ["Video", "Multimodal"],
      keywords: ["视频", "生成", "创作工具"],
      date: "2026-03-14",
      product: "Runway",
      summary: "视频生成竞争开始更关注镜头可控性、编辑效率与创作者工作流整合，而不只是单帧画质。",
      detail: "真正影响使用意愿的不是第一次惊艳，而是能不能连续稳定生产内容。对创作工具来说，可控性和流程效率比演示效果更关键。",
      sourceLabel: "Runway News",
      sourceType: "官网",
      sourceCategory: "official",
      sourcePriority: 88,
      link: "https://runwayml.com/news/",
      collaborationDirection: "建议与内容工具、创作者增长及商业化团队同步看待。",
      impactArea: "内容生产与创作者工具",
      confidence: 0.80
    },
    {
      id: "kimi-productivity-upgrade",
      title: "Kimi 继续增强长文本与生产力场景能力",
      company: "月之暗面",
      region: "国内",
      eventType: "功能更新",
      tags: ["Search", "Enterprise"],
      keywords: ["长文本", "生产力", "办公"],
      date: "2026-03-18",
      product: "Kimi",
      summary: "Kimi 的演进仍然围绕信息组织、长文处理和更强任务辅助感，方向相对稳定。",
      detail: "这类持续迭代说明团队在强化核心场景而不是盲目扩张。对高频知识工作来说，这种节奏通常更有产品价值。",
      sourceLabel: "Moonshot News",
      sourceType: "官网",
      sourceCategory: "official",
      sourcePriority: 92,
      link: "https://www.moonshot.cn/",
      collaborationDirection: "适合与知识工作台、企业应用和数据接入团队一起评估。",
      impactArea: "产品经理与知识工作者",
      confidence: 0.86
    },
    {
      id: "microsoft-copilot-suite",
      title: "Microsoft 继续放大 Copilot 的企业套件价值",
      company: "Microsoft",
      region: "海外",
      eventType: "商业化",
      tags: ["Enterprise", "Agent"],
      keywords: ["企业套件", "商业化", "Copilot"],
      date: "2026-03-13",
      product: "Copilot",
      summary: "微软越来越强调 AI 作为企业软件体系的一部分，而不是单独存在的模型产品。",
      detail: "这类动态对于战略研究更重要，因为它说明竞争正在转向交付方式、席位销售和组织渗透，而不是只拼模型指标。",
      sourceLabel: "Microsoft AI Blog",
      sourceType: "官网",
      sourceCategory: "official",
      sourcePriority: 95,
      link: "https://www.microsoft.com/en-us/microsoft-copilot",
      collaborationDirection: "建议与商业化、企业产品和销售赋能团队一起评估。",
      impactArea: "企业战略与商业化",
      confidence: 0.87
    },
    {
      id: "tongyi-enterprise-stack",
      title: "阿里云持续强化通义在行业场景中的组合能力",
      company: "阿里云",
      region: "国内",
      eventType: "开发者能力",
      tags: ["Enterprise", "Multimodal"],
      keywords: ["行业解决方案", "云平台", "API"],
      date: "2026-03-12",
      product: "通义",
      summary: "通义的推进重点越来越接近行业解决方案和业务闭环，而不是单纯展示模型功能。",
      detail: "这意味着国内市场竞争正更多地围绕接入成本、行业适配与交付效率展开。",
      sourceLabel: "Tongyi News",
      sourceType: "官网",
      sourceCategory: "official",
      sourcePriority: 93,
      link: "https://tongyi.aliyun.com/",
      collaborationDirection: "适合与云平台、解决方案和行业运营团队协同判断。",
      impactArea: "行业落地与平台生态",
      confidence: 0.84
    },
    {
      id: "zhipu-platform-upgrade",
      title: "智谱继续推进模型与开放平台的协同升级",
      company: "智谱",
      region: "国内",
      eventType: "模型发布",
      tags: ["Enterprise", "Coding"],
      keywords: ["模型平台", "开放能力", "接入"],
      date: "2026-03-11",
      product: "GLM",
      summary: "智谱在模型升级的同时强化平台接入与行业合作，动作更偏交付导向。",
      detail: "对投资研究来说，这说明能力和落地之间的距离正在缩短，平台协同性成为关键变量。",
      sourceLabel: "Zhipu News",
      sourceType: "官网",
      sourceCategory: "official",
      sourcePriority: 90,
      link: "https://www.zhipuai.cn/",
      collaborationDirection: "建议联合行业解决方案、平台研发和售前团队观察。",
      impactArea: "平台能力与行业交付",
      confidence: 0.82
    },
    {
      id: "minimax-multimodal-release",
      title: "MiniMax 推进多模态产品布局",
      company: "MiniMax",
      region: "国内",
      eventType: "新品发布",
      tags: ["Multimodal", "Video"],
      keywords: ["多模态", "内容生成", "视频"],
      date: "2026-03-10",
      product: "MiniMax",
      summary: "MiniMax 在多模态方向持续扩展，强调内容生成与更丰富的交互触点。",
      detail: "多模态的竞争正在从单次惊艳走向高频场景适配，产品是否形成稳定认知会更重要。",
      sourceLabel: "MiniMax News",
      sourceType: "官网",
      sourceCategory: "official",
      sourcePriority: 86,
      link: "https://www.minimaxi.com/",
      collaborationDirection: "建议与内容产品、品牌营销和端侧团队共同判断。",
      impactArea: "多模态产品与内容业务",
      confidence: 0.79
    },
    {
      id: "baichuan-api-efficiency",
      title: "百川围绕开放平台强调 API 接入效率",
      company: "百川智能",
      region: "国内",
      eventType: "开发者能力",
      tags: ["Coding", "Enterprise"],
      keywords: ["API", "接入", "开放平台"],
      date: "2026-03-09",
      product: "Baichuan Platform",
      summary: "国内平台型玩家继续围绕 API 接入效率、配套服务和行业适配展开竞争。",
      detail: "这类动态对 AI 产品团队很重要，因为真正影响选型的常常不是模型本身，而是集成和运维成本。",
      sourceLabel: "研究整理",
      sourceType: "研究整理",
      sourceCategory: "research",
      sourcePriority: 85,
      link: "#",
      collaborationDirection: "建议和平台工程、交付和客户成功团队联合评估。",
      impactArea: "平台产品与交付效率",
      confidence: 0.73
    },
    {
      id: "agent-wave-industry",
      title: "海外多家公司持续加码 Agent 叙事与工具链接",
      company: "行业观察",
      region: "海外",
      eventType: "功能更新",
      tags: ["Agent", "Coding"],
      keywords: ["Agent", "工具调用", "自动化"],
      date: "2026-03-08",
      product: "Cross Vendor",
      summary: "近两周海外动态频繁出现 Agent、工具调用和任务执行相关表述，显示叙事逐步趋同。",
      detail: "这不是单点热点，更像是平台竞争在收敛的信号，适合战略团队持续跟踪。",
      sourceLabel: "研究整理",
      sourceType: "研究整理",
      sourceCategory: "research",
      sourcePriority: 82,
      link: "#",
      collaborationDirection: "适合与战略、研究和核心产品团队一起形成统一判断。",
      impactArea: "行业趋势判断",
      confidence: 0.76
    }
  ];

  function slugify(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/https?:\/\//g, "")
      .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80);
  }

  function normalizeDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? new Date().toISOString().slice(0, 10) : date.toISOString().slice(0, 10);
  }

  function isValidEvidenceTitle(title) {
    const text = String(title || "").replace(/\s+/g, " ").trim();
    if (!text) return false;
    if (/@/.test(text) && /\S+@\S+\.\S+/.test(text)) return false;
    if (/icp备案|备案号|隐私政策|版权声明|登录|注册|联系我们|关于我们|cookie|privacy|copyright|sign in|log in|register/i.test(text)) return false;
    if (/^[\d\W_]+$/.test(text)) return false;
    if (text.length < 6 && !/[A-Za-z\u4e00-\u9fa5]{2,}/.test(text)) return false;
    if (/^(首页|返回首页|更多|阅读全文|read more|learn more)$/i.test(text)) return false;
    return true;
  }

  function cleanEvidenceTitle(title) {
    return String(title || "")
      .replace(/\s+/g, " ")
      .replace(/(ICP备案.*$|隐私政策.*$|版权声明.*$|登录.*$|注册.*$|联系我们.*$|关于我们.*$)/i, "")
      .trim();
  }

  function cleanEvidenceSummary(summary) {
    return String(summary || "")
      .replace(/\S+@\S+\.\S+/g, "")
      .replace(/(\+?\d[\d\-\s]{6,}\d)/g, "")
      .replace(/ICP备案[^\s，。；]*/gi, "")
      .replace(/(隐私政策|版权声明|登录|注册|联系我们|关于我们|cookie|copyright|privacy policy)/gi, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getEvidenceFallbackTitle(item) {
    const candidates = [
      item.articleTitle,
      item.ogTitle,
      item.twitterTitle,
      item.pageTitle,
      item.title,
      item.summary && String(item.summary).slice(0, 48)
    ].map(cleanEvidenceTitle);
    return candidates.find(isValidEvidenceTitle) || "";
  }

  function normalizeEvidenceKey(item) {
    const title = cleanEvidenceTitle(item.title || "");
    return [
      slugify(item.link || ""),
      slugify(item.company || ""),
      slugify(title.toLowerCase().replace(/\d+/g, "").slice(0, 72))
    ].join("|");
  }

  function stripHtml(text) {
    return String(text || "")
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function absolutizeUrl(base, href) {
    try {
      return new URL(href, base).toString();
    } catch {
      return base;
    }
  }

  function daysAgo(dateText) {
    const ms = Date.now() - new Date(dateText).getTime();
    return Math.floor(ms / 86400000);
  }

  function buildRecentDateRange(days) {
    return Array.from({ length: days }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (days - index - 1));
      return date.toISOString().slice(0, 10);
    });
  }

  function guessEventType(title, summary) {
    const text = `${title} ${summary}`.toLowerCase();
    if (/(agent|api|developer|sdk|platform|workflow|开发者)/i.test(text)) return "开发者能力";
    if (/(price|pricing|commercial|enterprise|suite|商业|定价)/i.test(text)) return "商业化";
    if (/(model|release|launch|generation|发布|推出)/i.test(text)) return "模型发布";
    if (/(video|multimodal|image|audio|多模态)/i.test(text)) return "新品发布";
    return "功能更新";
  }

  function guessTags(text) {
    const tags = [];
    if (/(agent|workflow|tool|自动化)/i.test(text)) tags.push("Agent");
    if (/(code|coding|developer|sdk|api|platform)/i.test(text)) tags.push("Coding");
    if (/(search|research|retrieval|引用|搜索)/i.test(text)) tags.push("Search");
    if (/(video|image|audio|multimodal|多模态)/i.test(text)) tags.push("Multimodal");
    if (/(enterprise|workspace|business|suite|行业)/i.test(text)) tags.push("Enterprise");
    if (/(video|film|motion)/i.test(text)) tags.push("Video");
    return tags.length ? [...new Set(tags)] : ["Enterprise"];
  }

  function guessProduct(title, fallback) {
    const first = String(title || "").split(" ").slice(0, 2).join(" ").trim();
    return first || fallback || "AI Product";
  }

  function tagToImpact(tags, eventType) {
    if ((tags || []).includes("Coding") || eventType === "开发者能力") return "开发者与平台产品";
    if ((tags || []).includes("Enterprise") || eventType === "商业化") return "企业与战略决策";
    if ((tags || []).includes("Search")) return "研究工作流与信息产品";
    if ((tags || []).includes("Video") || (tags || []).includes("Multimodal")) return "内容与多模态产品";
    return "通用产品策略";
  }

  function tagToDirection(tags, eventType) {
    if ((tags || []).includes("Agent")) return "建议联动工作流、工具调用和内部知识库接入团队。";
    if ((tags || []).includes("Enterprise")) return "建议联合商业化、交付和客户成功团队落地。";
    if ((tags || []).includes("Search")) return "建议与研究、搜索和内容运营团队协同验证。";
    if (eventType === "模型发布") return "建议与模型评测、产品化和解决方案团队同步判断。";
    return "建议与产品、战略和研发共同定义优先级。";
  }

  function estimateConfidence(item) {
    const sourceScore = Math.min(100, Number(item.sourcePriority || SOURCE_PRIORITIES[item.sourceCategory] || 60)) / 100;
    const textScore = item.summary && item.summary.length > 30 ? 0.08 : 0;
    const linkScore = item.link && item.link !== "#" ? 0.05 : 0;
    const base = item.confidence || (0.55 + sourceScore * 0.3 + textScore + linkScore);
    return Math.max(0.45, Math.min(0.96, Number(base.toFixed(2))));
  }

  function normalizeItem(item) {
    const tags = Array.isArray(item.tags) ? [...new Set(item.tags.filter(Boolean))] : [];
    const sourceCategory = item.sourceCategory || (item.sourceType === "官网" ? "official" : "research");
    const sourcePriority = Number(item.sourcePriority || SOURCE_PRIORITIES[sourceCategory] || 60);
    const normalized = {
      id: item.id || slugify(`${item.company}-${item.title}`),
      title: item.title || "未命名动态",
      company: item.company || "未知来源",
      region: item.region || "海外",
      eventType: item.eventType || "功能更新",
      tags,
      keywords: Array.isArray(item.keywords) && item.keywords.length ? [...new Set(item.keywords)] : tags.length ? tags : [item.eventType || "动态"],
      date: normalizeDate(item.date || new Date().toISOString()),
      product: item.product || item.company || "AI Product",
      summary: item.summary || "暂无摘要",
      detail: item.detail || item.summary || "暂无详细描述",
      sourceLabel: item.sourceLabel || item.company || "来源",
      sourceType: item.sourceType || "手动录入",
      sourceCategory,
      sourcePriority,
      link: item.link || "#",
      collaborationDirection: item.collaborationDirection || tagToDirection(tags, item.eventType),
      impactArea: item.impactArea || tagToImpact(tags, item.eventType)
    };
    normalized.title = cleanEvidenceTitle(normalized.title || getEvidenceFallbackTitle(item) || "") || "未命名动态";
    normalized.summary = cleanEvidenceSummary(normalized.summary);
    normalized.detail = cleanEvidenceSummary(normalized.detail);
    normalized.sourceLabel = normalized.sourceLabel || "来源";
    normalized.sourceType = normalized.sourceType || "手动录入";
    normalized.region = normalized.region || "海外";
    normalized.eventType = normalized.eventType || "功能更新";
    normalized.keywords = Array.isArray(normalized.keywords) && normalized.keywords.length ? normalized.keywords : tags.length ? tags : ["动态"];
    normalized.id = normalized.id || slugify(`${normalized.company}-${normalized.title}`);
    normalized.confidence = estimateConfidence({ ...normalized, confidence: item.confidence });
    return normalized;
  }

  function dedupeItems(items) {
    const map = new Map();
    items.forEach((entry) => {
      const item = normalizeItem(entry);
      const key = normalizeEvidenceKey(item) || [slugify(item.company), slugify(item.product), slugify(item.title.replace(/\d+/g, "").slice(0, 40)), item.date].join("|");
      const linkKey = item.link && item.link !== "#" ? slugify(item.link) : key;
      const existing = map.get(linkKey) || map.get(key);
      const itemCompleteness = (item.summary || "").length + (item.detail || "").length;
      const existingCompleteness = existing ? ((existing.summary || "").length + (existing.detail || "").length) : -1;
      const itemTime = new Date(item.date || 0).getTime();
      const existingTime = existing ? new Date(existing.date || 0).getTime() : -1;
      const shouldReplace = !existing
        || item.sourceCategory === "official" && existing.sourceCategory !== "official"
        || item.sourcePriority > existing.sourcePriority
        || item.confidence > existing.confidence
        || itemTime > existingTime
        || itemCompleteness > existingCompleteness;
      if (shouldReplace) {
        map.set(key, item);
        map.set(linkKey, item);
      }
    });
    const unique = [...new Set(map.values())];
    return unique.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  function loadItems() {
    const raw = localStorage.getItem(STORAGE_KEYS.items);
    if (!raw) {
      const seeded = dedupeItems(seedItems);
      localStorage.setItem(STORAGE_KEYS.items, JSON.stringify(seeded));
      return seeded;
    }
    try {
      const parsed = JSON.parse(raw);
      return dedupeItems(Array.isArray(parsed) && parsed.length ? parsed : seedItems);
    } catch {
      return dedupeItems(seedItems);
    }
  }

  const SOURCE_UPGRADES = {
    "moonshot-news": {
      label: "Moonshot Blog",
      url: "https://platform.moonshot.cn/blog/posts",
      selector: "a[href*='/blog/posts/']",
      enabled: true,
      diagnosticHint: "已切换为 Moonshot 平台博客列表页，通常比官网首页更适合抓取"
    },
    "zhipu-news": {
      label: "Zhipu News Center",
      url: "https://www.zhipuai.cn/zh/news",
      selector: "a[href*='/zh/news/']",
      enabled: true,
      diagnosticHint: "已切换为智谱新闻页，优先抓动态列表而不是站点首页"
    },
    "minimax-news": {
      label: "MiniMax News Center",
      url: "https://www.minimaxi.com/news",
      selector: "a[href*='/news/']",
      enabled: true,
      diagnosticHint: "已切换为 MiniMax 新闻页，减少抓导航和模板噪声的概率"
    },
    "tongyi-news": {
      label: "Qwen Blog",
      company: "通义 / Qwen",
      url: "https://qwenlm.github.io/blog/",
      selector: "a[href*='/blog/']",
      enabled: true,
      diagnosticHint: "已切换为 Qwen 官方博客入口，比通义首页更适合作为动态监测源"
    }
  };

  function upgradeSourceConfig(source) {
    if (!source || !source.id) return source;
    const upgrade = SOURCE_UPGRADES[source.id];
    if (!upgrade) return source;
    const shouldUpgrade =
      /https:\/\/www\.moonshot\.cn(\/news)?$/i.test(source.url || "")
      || /https:\/\/www\.zhipuai\.cn(\/news)?$/i.test(source.url || "")
      || /https:\/\/www\.minimaxi\.com(\/news)?$/i.test(source.url || "")
      || /https:\/\/tongyi\.aliyun\.com(\/news)?$/i.test(source.url || "")
      || source.selector === "a"
      || source.selector === "a[href*='/news']";
    return shouldUpgrade ? { ...source, ...upgrade } : source;
  }

  function loadSources() {
    const raw = localStorage.getItem(STORAGE_KEYS.sources);
    if (!raw) {
      const seeded = defaultSources.map(upgradeSourceConfig);
      localStorage.setItem(STORAGE_KEYS.sources, JSON.stringify(seeded));
      return seeded;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || !parsed.length) return defaultSources.map(upgradeSourceConfig);
      const merged = new Map(defaultSources.map((source) => [source.id, source]));
      parsed.forEach((source) => {
        if (source && source.id) merged.set(source.id, upgradeSourceConfig({ ...merged.get(source.id), ...source }));
      });
      const upgraded = [...merged.values()];
      localStorage.setItem(STORAGE_KEYS.sources, JSON.stringify(upgraded));
      return upgraded;
    } catch {
      return defaultSources.map(upgradeSourceConfig);
    }
  }

  function loadStatuses() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.sourceStatus) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveSources(sources) {
    localStorage.setItem(STORAGE_KEYS.sources, JSON.stringify(sources));
  }

  function saveItems(items) {
    localStorage.setItem(STORAGE_KEYS.items, JSON.stringify(items));
  }

  function formatDateTime(value) {
    if (!value) return "暂无";
    try {
      return new Date(value).toLocaleString("zh-CN");
    } catch {
      return value;
    }
  }

  function getFilteredItems(items, filters) {
    const keyword = String(filters.keyword || "").trim().toLowerCase();
    const region = filters.region || "";
    const eventType = filters.eventType || "";
    const tag = filters.tag || "";
    return items
      .filter((item) => {
        const haystack = [
          item.title,
          item.company,
          item.product,
          item.summary,
          item.detail,
          item.impactArea,
          item.collaborationDirection,
          (item.tags || []).join(" "),
          (item.keywords || []).join(" ")
        ].join(" ").toLowerCase();
        return daysAgo(item.date) <= 13
          && (!keyword || haystack.includes(keyword))
          && (!region || item.region === region)
          && (!eventType || item.eventType === eventType)
          && (!tag || (item.tags || []).includes(tag));
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  function getItemEvidence(item, items) {
    const recent14 = items.filter((entry) => daysAgo(entry.date) <= 13);
    const related = recent14.filter((entry) => {
      const sameCompany = entry.company === item.company;
      const sharedTags = (entry.tags || []).some((tag) => (item.tags || []).includes(tag));
      const sharedKeywords = (entry.keywords || []).some((keyword) => (item.keywords || []).includes(keyword));
      return sameCompany || sharedTags || sharedKeywords;
    });
    const recent7 = related.filter((entry) => daysAgo(entry.date) <= 6);
    return {
      companyCount: new Set(related.map((entry) => entry.company)).size,
      domesticCompanies: new Set(related.filter((entry) => entry.region === "国内").map((entry) => entry.company)).size,
      overseasCompanies: new Set(related.filter((entry) => entry.region === "海外").map((entry) => entry.company)).size,
      keywordHits7d: recent7.length,
      sameTopicCount14d: related.length,
      sourceQuality: getSourceQualityLabel(item.sourceCategory, item.sourcePriority, item.confidence)
    };
  }

  function sortEntries(object) {
    return Object.entries(object).sort((a, b) => b[1] - a[1]);
  }

  function getSourceQualityLabel(category, priority, confidence) {
    if (category === "official" && priority >= 90 && confidence >= 0.82) return "高";
    if (category === "creator" && priority >= 60 && confidence >= 0.7) return "中";
    if ((category === "research" || category === "media") && confidence >= 0.72) return "中";
    return "中低";
  }

  function buildAnalysisSnapshot(items) {
    const recent14 = items.filter((item) => daysAgo(item.date) <= 13);
    const recent7 = items.filter((item) => daysAgo(item.date) <= 6);
    const tagCount = {};
    const companyCount = {};
    const eventCount = {};
    recent14.forEach((item) => {
      (item.tags || []).forEach((tag) => { tagCount[tag] = (tagCount[tag] || 0) + 1; });
      companyCount[item.company] = (companyCount[item.company] || 0) + 1;
      eventCount[item.eventType] = (eventCount[item.eventType] || 0) + 1;
    });
    const topTags = sortEntries(tagCount).slice(0, 3);
    const activeCompanies = sortEntries(companyCount).slice(0, 5);
    const dominantEvent = sortEntries(eventCount)[0];
    const domestic = recent14.filter((item) => item.region === "国内");
    const overseas = recent14.filter((item) => item.region === "海外");
    const avgConfidence = recent14.length ? recent14.reduce((sum, item) => sum + item.confidence, 0) / recent14.length : 0;
    const topTag = topTags[0]?.[0] || "多主题并行";
    const trendJudgement = topTag === "Agent"
      ? "Agent 正从概念展示转向任务执行与编排能力，平台竞争重心继续上移。"
      : topTag === "Enterprise"
        ? "AI 竞争更明显地转向企业流程嵌入与交付效率，而不是单点模型秀肌肉。"
        : "近期 AI 主题呈多线并进，但核心都围绕高频工作流落地。";
    const recommendation = dominantEvent?.[0] === "开发者能力"
      ? "如果面向 AI 产品或平台业务，优先评估 API 接入、工具调用与权限治理，避免只盯模型参数。"
      : dominantEvent?.[0] === "商业化"
        ? "如果面向战略或投资研究，建议把观察重点放在销售路径、交付形态和付费触发条件。"
        : "建议把近期观察拆成事实层、能力层和业务层，分别评估热度、可复制性和商业价值。";
    return {
      total14d: recent14.length,
      total7d: recent7.length,
      companyCoverage: new Set(recent14.map((item) => item.company)).size,
      domesticCoverage: new Set(domestic.map((item) => item.company)).size,
      overseasCoverage: new Set(overseas.map((item) => item.company)).size,
      avgConfidence: Number(avgConfidence.toFixed(2)),
      topTags,
      activeCompanies,
      dominantEvent,
      trendJudgement,
      recommendation
    };
  }

  const TREND_THEME_LABELS = {
    Agent: "Agent / 执行闭环",
    Coding: "API / 开发者生态",
    Search: "研究 / 检索工作流",
    Multimodal: "多模态交付",
    Enterprise: "企业工作流嵌入",
    Video: "视频生成与创作"
  };

  const ACTION_BUCKETS = [
    "功能更新",
    "API / 开发者",
    "模型发布",
    "新品发布",
    "商业化动作"
  ];

  function average(items, pick) {
    if (!items.length) return 0;
    return items.reduce((sum, item) => sum + pick(item), 0) / items.length;
  }

  function round(value, digits) {
    return Number((value || 0).toFixed(digits || 2));
  }

  function getThemeLabel(theme) {
    return TREND_THEME_LABELS[theme] || theme || "未分类主题";
  }

  function getThemeKeys(item) {
    const tags = Array.isArray(item.tags) ? item.tags.filter(Boolean) : [];
    if (tags.length) return [...new Set(tags)];
    const keywords = Array.isArray(item.keywords) ? item.keywords.filter(Boolean).slice(0, 2) : [];
    return keywords.length ? keywords : ["未分类主题"];
  }

  function mapActionBucket(item) {
    if (item.eventType === "开发者能力") return "API / 开发者";
    if (item.eventType === "商业化") return "商业化动作";
    if (item.eventType === "模型发布") return "模型发布";
    if (item.eventType === "新品发布") return "新品发布";
    return "功能更新";
  }

  function isEnterpriseSignal(item) {
    const tags = item.tags || [];
    const text = `${item.title || ""} ${item.summary || ""} ${(item.keywords || []).join(" ")}`;
    return tags.includes("Enterprise") || /workflow|workspace|integration|enterprise|行业|场景|工作流|交付/.test(text.toLowerCase());
  }

  function isDeveloperSignal(item) {
    const tags = item.tags || [];
    const text = `${item.title || ""} ${item.summary || ""} ${(item.keywords || []).join(" ")}`;
    return item.eventType === "开发者能力" || tags.includes("Agent") || tags.includes("Coding") || /api|sdk|agent|developer|coding|工具调用|平台/.test(text.toLowerCase());
  }

  function formatPercent(value) {
    return `${Math.round((value || 0) * 100)}%`;
  }

  function getConfidenceWording(confidence, strongText, mediumText, cautiousText) {
    if (confidence >= 0.84) return strongText;
    if (confidence >= 0.74) return mediumText;
    return cautiousText;
  }

  function getFilteredTrendDataByWindow(items, filters) {
    const keyword = String(filters.keyword || "").trim().toLowerCase();
    const region = filters.region || "";
    const eventType = filters.eventType || "";
    const tag = filters.tag || "";
    const windowDays = Math.max(1, Number(filters.window || 14));
    return items
      .filter((item) => {
        const haystack = [
          item.title,
          item.company,
          item.product,
          item.summary,
          item.detail,
          item.eventType,
          item.region,
          (item.tags || []).join(" "),
          (item.keywords || []).join(" ")
        ].join(" ").toLowerCase();
        return daysAgo(item.date) <= windowDays - 1
          && (!keyword || haystack.includes(keyword))
          && (!region || item.region === region)
          && (!eventType || item.eventType === eventType)
          && (!tag || (item.tags || []).includes(tag));
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  function calculateThemeMigration(items) {
    const recent7 = items.filter((item) => daysAgo(item.date) <= 6);
    const map = {};
    items.forEach((item) => {
      getThemeKeys(item).forEach((theme) => {
        if (!map[theme]) {
          map[theme] = {
            theme,
            label: getThemeLabel(theme),
            items: [],
            recent7Hits: 0
          };
        }
        map[theme].items.push(item);
      });
    });
    recent7.forEach((item) => {
      getThemeKeys(item).forEach((theme) => {
        if (!map[theme]) return;
        map[theme].recent7Hits += 1;
      });
    });
    const themes = Object.values(map)
      .map((entry) => {
        const companies = [...new Set(entry.items.map((item) => item.company))];
        const domestic = entry.items.filter((item) => item.region === "国内").length;
        const overseas = entry.items.filter((item) => item.region === "海外").length;
        const avgConfidence = average(entry.items, (item) => item.confidence);
        return {
          theme: entry.theme,
          label: entry.label,
          count: entry.items.length,
          avgConfidence: round(avgConfidence, 2),
          companyCount: companies.length,
          domesticCount: domestic,
          overseasCount: overseas,
          recent7Hits: entry.recent7Hits,
          sampleTitles: entry.items.slice(0, 3).map((item) => item.title),
          sourceLinks: entry.items.slice(0, 3).map((item) => ({ title: item.title, link: item.link || "#" }))
        };
      })
      .sort((a, b) => b.count - a.count || b.avgConfidence - a.avgConfidence);
    const topThemes = themes.slice(0, 3);
    const topNames = topThemes.map((item) => item.label);
    const avgTopConfidence = average(topThemes, (item) => item.avgConfidence);
    const migrationJudgement = topNames.length
      ? getConfidenceWording(
          avgTopConfidence,
          `主题收敛已经较明显，当前重心更集中在 ${topNames.join("、")}，说明竞争正在从能力展示转向平台能力、交付效率与场景落地。`,
          `主题收敛趋势已经出现，近期讨论更偏向 ${topNames.join("、")}，显示平台竞争正在由单点能力走向工作流和接入闭环。`,
          `初步证据显示讨论重心正逐步向 ${topNames.join("、")} 聚集，但仍需继续观察是否形成稳定共识。`
        )
      : "当前样本不足，尚未形成可支撑的主题迁移判断。";
    return { topThemes, migrationJudgement };
  }

  function calculateCompanyPatterns(items) {
    const grouped = {};
    items.forEach((item) => {
      if (!grouped[item.company]) grouped[item.company] = [];
      grouped[item.company].push(item);
    });
    return Object.entries(grouped)
      .map(([company, entries]) => {
        const eventCount = {};
        const tagCount = {};
        entries.forEach((item) => {
          eventCount[mapActionBucket(item)] = (eventCount[mapActionBucket(item)] || 0) + 1;
          getThemeKeys(item).forEach((theme) => { tagCount[theme] = (tagCount[theme] || 0) + 1; });
        });
        const topEvent = sortEntries(eventCount)[0];
        const topTheme = sortEntries(tagCount)[0];
        const avgConfidence = round(average(entries, (item) => item.confidence), 2);
        const interpretation = getConfidenceWording(
          avgConfidence,
          `${company} 近期高频动作集中于 ${topEvent ? topEvent[0] : "多类动作"} 与 ${topTheme ? getThemeLabel(topTheme[0]) : "多主题"}，说明其正在强化平台层和交付闭环。`,
          `${company} 近期动作更偏向 ${topEvent ? topEvent[0] : "连续迭代"}，并围绕 ${topTheme ? getThemeLabel(topTheme[0]) : "核心主题"} 持续加码，显示其正在形成更清晰的战略重心。`,
          `${company} 近期动作开始向 ${topEvent ? topEvent[0] : "多类动作"} 与 ${topTheme ? getThemeLabel(topTheme[0]) : "核心主题"} 集中，但判断仍需更多高置信度样本确认。`
        );
        return {
          company,
          count: entries.length,
          topEvent: topEvent ? topEvent[0] : "暂无",
          topTheme: topTheme ? getThemeLabel(topTheme[0]) : "暂无",
          avgConfidence,
          interpretation
        };
      })
      .sort((a, b) => b.count - a.count || b.avgConfidence - a.avgConfidence)
      .slice(0, 6);
  }

  function calculateActionBreakdown(items) {
    const counts = ACTION_BUCKETS.reduce((acc, bucket) => ({ ...acc, [bucket]: 0 }), {});
    items.forEach((item) => {
      counts[mapActionBucket(item)] += 1;
    });
    const total = items.length || 1;
    const actions = ACTION_BUCKETS.map((bucket) => ({
      label: bucket,
      count: counts[bucket],
      ratio: counts[bucket] / total
    })).sort((a, b) => b.count - a.count);
    const topTwo = actions.filter((item) => item.count > 0).slice(0, 2).map((item) => item.label);
    const avgConfidence = round(average(items, (item) => item.confidence), 2);
    const summary = topTwo.length
      ? getConfidenceWording(
          avgConfidence,
          `当前竞争更多表现为 ${topTwo.join(" 与 ")} 的持续增强，而非单次重大模型发布。`,
          `当前动作结构以 ${topTwo.join(" 与 ")} 为主，显示市场正在通过高频迭代和接入能力强化来推进竞争。`,
          `初步看，近期动作主要集中在 ${topTwo.join(" 与 ")}，但是否形成稳定结构仍需继续观察。`
        )
      : "当前窗口内暂无足够动作样本。";
    return { actions, summary };
  }

  function calculateEvidenceCards(items, topThemes) {
    return topThemes.map((theme) => {
      const related = items.filter((item) => getThemeKeys(item).includes(theme.theme));
      const recent7 = related.filter((item) => daysAgo(item.date) <= 6);
      return {
        id: slugify(theme.label),
        title: theme.label,
        sourceCount: related.length,
        companyCount: new Set(related.map((item) => item.company)).size,
        domesticCount: related.filter((item) => item.region === "国内").length,
        overseasCount: related.filter((item) => item.region === "海外").length,
        recent7Hits: recent7.length,
        avgConfidence: round(average(related, (item) => item.confidence), 2),
        examples: related.slice(0, 3).map((item) => ({ title: item.title, link: item.link || "./detail.html?id=" + item.id })),
        sampleIds: related.slice(0, 3).map((item) => item.id)
      };
    });
  }

  function calculateKeyFacts(items, topThemes, actionBreakdown) {
    const activeCompanies = sortEntries(items.reduce((acc, item) => {
      acc[item.company] = (acc[item.company] || 0) + 1;
      return acc;
    }, {})).slice(0, 3);
    const domesticCount = items.filter((item) => item.region === "国内").length;
    const overseasCount = items.filter((item) => item.region === "海外").length;
    const enterpriseCount = items.filter(isEnterpriseSignal).length;
    const developerCount = items.filter(isDeveloperSignal).length;
    return [
      {
        label: "高频主题 Top3",
        value: topThemes.length ? topThemes.map((item) => item.label).join(" / ") : "暂无",
        note: topThemes.length ? `平均置信度 ${Math.round(average(topThemes, (item) => item.avgConfidence) * 100)}%` : "等待样本"
      },
      {
        label: "活跃公司 Top3",
        value: activeCompanies.length ? activeCompanies.map(([company]) => company).join(" / ") : "暂无",
        note: activeCompanies.length ? activeCompanies.map(([company, count]) => `${company} ${count}次`).join("；") : "等待样本"
      },
      {
        label: "主要动作结构",
        value: actionBreakdown.actions.slice(0, 2).map((item) => item.label).join(" / ") || "暂无",
        note: actionBreakdown.actions.slice(0, 3).map((item) => `${item.label} ${Math.round(item.ratio * 100)}%`).join("；")
      },
      {
        label: "国内 / 海外比例",
        value: `${domesticCount} / ${overseasCount}`,
        note: items.length ? `国内 ${Math.round((domesticCount / items.length) * 100)}%，海外 ${Math.round((overseasCount / items.length) * 100)}%` : "等待样本"
      },
      {
        label: "企业化信号占比",
        value: formatPercent(items.length ? enterpriseCount / items.length : 0),
        note: "由 Enterprise / Workflow / Integration 等信号映射"
      },
      {
        label: "开发者信号占比",
        value: formatPercent(items.length ? developerCount / items.length : 0),
        note: "由 API / Agent / SDK / Coding 等信号映射"
      },
      {
        label: "平均置信度",
        value: formatPercent(average(items, (item) => item.confidence)),
        note: "同步反映在主题、公司与证据判断中"
      }
    ];
  }

  function generateCoreTrendJudgement(items, themeMigration, actionBreakdown) {
    if (!items.length) return "当前筛选范围内样本不足，暂时无法形成趋势判断。";
    const avgConfidence = average(items, (item) => item.confidence);
    const topThemeLabels = themeMigration.topThemes.slice(0, 2).map((item) => item.label);
    const enterpriseShare = items.filter(isEnterpriseSignal).length / items.length;
    const developerShare = items.filter(isDeveloperSignal).length / items.length;
    const dominantActions = actionBreakdown.actions.slice(0, 2).map((item) => item.label);
    const direction = enterpriseShare >= developerShare
      ? "企业工作流嵌入、交付效率和场景落地"
      : "Agent 执行闭环、API 接入和开发者生态";
    const themePart = topThemeLabels.length ? `近期高频主题正收敛到 ${topThemeLabels.join(" 与 ")}` : "近期主题仍较分散";
    return getConfidenceWording(
      avgConfidence,
      `${themePart}，竞争焦点正在明显转向 ${direction}，而非单点模型展示；动作结构也更多体现为 ${dominantActions.join(" 与 ")}。`,
      `${themePart}，竞争重心更明显偏向 ${direction}；从证据分布看，市场正在由能力秀肌肉转向平台能力与场景落地。`,
      `${themePart}，初步显示竞争可能正转向 ${direction}，但仍需继续观察高置信度来源是否持续支持这一变化。`
    );
  }

  function generateRoleAdvice(items, themeMigration, actionBreakdown) {
    const total = items.length || 1;
    const avgConfidence = average(items, (item) => item.confidence);
    const enterpriseShare = items.filter(isEnterpriseSignal).length / total;
    const developerShare = items.filter(isDeveloperSignal).length / total;
    const consensusStrong = themeMigration.topThemes.length > 0
      && themeMigration.topThemes[0].count / total >= 0.35
      && themeMigration.topThemes[0].companyCount >= 3;
    const dominantActions = actionBreakdown.actions.filter((item) => item.count > 0).slice(0, 2).map((item) => item.label).join("、") || "持续迭代";
    return [
      {
        role: "AI 产品经理",
        focus: enterpriseShare >= 0.45
          ? "优先看企业工作流嵌入、场景落地和交付效率是否形成稳定需求。"
          : "优先看开发者生态、闭环能力和高频使用场景是否形成留存抓手。",
        action: developerShare >= 0.4
          ? "把接入路径、工具调用、权限边界和工作流闭环作为产品优先级，不要只盯模型能力。"
          : "围绕企业流程中的高频节点设计落地方案，优先验证可复制场景而不是功能堆叠。"
      },
      {
        role: "战略研究人员",
        focus: consensusStrong
          ? "关注多家公司共同推动的主题收敛，判断是否已形成行业共识。"
          : "关注主题是否仍在分散竞争，区分短期热点与长期方向。",
        action: `重点拆解 ${dominantActions} 背后的平台能力变化，并结合${Math.round(avgConfidence * 100)}%平均置信度判断趋势稳定性。`
      },
      {
        role: "投资研究人员",
        focus: consensusStrong
          ? "重点看共识形成，而不是单家公司热度；多家公司共同推进通常更具持续性。"
          : "重点看是否出现跨公司重复动作，避免把单点新闻误判为行业趋势。",
        action: enterpriseShare >= 0.45
          ? "优先追踪企业化信号、商业化动作和交付效率，看谁更接近真实付费场景。"
          : "优先追踪 API / Agent / SDK 等平台层能力，看谁正在拿走开发者入口。"
      },
      {
        role: "开发者生态 / 平台负责人",
        focus: developerShare >= 0.4
          ? "重点关注 API 接入能力、Agent 执行闭环、SDK 配套和工具链建设。"
          : "重点关注平台如何承接企业场景、合作伙伴交付与流程嵌入。",
        action: developerShare >= 0.4
          ? "优先补齐工作流编排、调用监控、权限治理和示例方案，降低开发者接入成本。"
          : "优先完善行业模板、集成能力和交付协同，提升平台在真实业务中的落地效率。"
      }
    ];
  }

  function buildTrendDecisionSnapshot(items, filters) {
    const windowDays = Number(filters.window || 14);
    const filtered = getFilteredTrendDataByWindow(items, filters);
    const themeMigration = calculateThemeMigration(filtered);
    const companyPatterns = calculateCompanyPatterns(filtered);
    const actionBreakdown = calculateActionBreakdown(filtered);
    const evidenceCards = calculateEvidenceCards(filtered, themeMigration.topThemes);
    const roleAdvice = generateRoleAdvice(filtered, themeMigration, actionBreakdown);
    const keyFacts = calculateKeyFacts(filtered, themeMigration.topThemes, actionBreakdown);
    const avgConfidence = round(average(filtered, (item) => item.confidence), 2);
    return {
      windowDays,
      filtered,
      keyFacts,
      themeMigration,
      companyPatterns,
      actionBreakdown,
      evidenceCards,
      roleAdvice,
      coreJudgement: generateCoreTrendJudgement(filtered, themeMigration, actionBreakdown),
      avgConfidence,
      sampleSize: filtered.length,
      companyCoverage: new Set(filtered.map((item) => item.company)).size,
      domesticCount: filtered.filter((item) => item.region === "国内").length,
      overseasCount: filtered.filter((item) => item.region === "海外").length
    };
  }

  function isApiSdkSignal(item) {
    const text = `${item.title || ""} ${item.summary || ""} ${(item.keywords || []).join(" ")}`.toLowerCase();
    const tags = item.tags || [];
    return item.eventType === "开发者能力"
      || tags.includes("Coding")
      || /api|sdk|developer|开发者|开放平台/.test(text);
  }

  function isPlatformIntegrationSignal(item) {
    const text = `${item.title || ""} ${item.summary || ""} ${(item.keywords || []).join(" ")}`.toLowerCase();
    const tags = item.tags || [];
    return tags.includes("Enterprise")
      || /integration|workflow|platform|enterprise|工作流|接入|平台|企业/.test(text);
  }

  function isAgentExecutionSignal(item) {
    const text = `${item.title || ""} ${item.summary || ""} ${(item.keywords || []).join(" ")}`.toLowerCase();
    const tags = item.tags || [];
    return tags.includes("Agent")
      || /agent|tool use|computer use|workflow|工具调用|执行闭环|自动化/.test(text);
  }

  function isDeveloperToolingSignal(item) {
    const text = `${item.title || ""} ${item.summary || ""} ${(item.keywords || []).join(" ")}`.toLowerCase();
    const tags = item.tags || [];
    return tags.includes("Coding")
      || /sdk|tool|tooling|coding|developer|文档|工具链|调试/.test(text);
  }

  function getApiSignalDirection(item) {
    const directions = [];
    if (isApiSdkSignal(item)) directions.push("API / SDK");
    if (isAgentExecutionSignal(item)) directions.push("Agent");
    if (isDeveloperToolingSignal(item)) directions.push("Coding / Tool Use");
    if (isPlatformIntegrationSignal(item)) directions.push("Integration / Workflow");
    return directions.length ? directions : ["平台能力"];
  }

  function mapApiActionBucket(item) {
    const directions = getApiSignalDirection(item);
    if (item.eventType === "商业化") return "商业化 / 定价动作";
    if (directions.includes("API / SDK") && item.eventType !== "功能更新") return "API / SDK 发布";
    if (directions.includes("Agent")) return "Agent 能力更新";
    if (directions.includes("Integration / Workflow")) return "平台接入";
    return "功能更新";
  }

  function getFilteredApiSignals(items, filters) {
    const filtered = getFilteredTrendDataByWindow(items, filters);
    return filtered.filter((item) => {
      const directions = getApiSignalDirection(item);
      return directions.length > 0 && directions.some((direction) => direction !== "平台能力");
    });
  }

  function calculateApiCapabilityThemes(items) {
    const recent7 = items.filter((item) => daysAgo(item.date) <= 6);
    const grouped = {};
    items.forEach((item) => {
      getApiSignalDirection(item).forEach((direction) => {
        if (!grouped[direction]) grouped[direction] = { direction, items: [], recent7Hits: 0 };
        grouped[direction].items.push(item);
      });
    });
    recent7.forEach((item) => {
      getApiSignalDirection(item).forEach((direction) => {
        if (grouped[direction]) grouped[direction].recent7Hits += 1;
      });
    });
    return Object.values(grouped)
      .map((entry) => ({
        direction: entry.direction,
        count: entry.items.length,
        avgConfidence: round(average(entry.items, (item) => item.confidence), 2),
        companyCount: new Set(entry.items.map((item) => item.company)).size,
        recent7Hits: entry.recent7Hits
      }))
      .sort((a, b) => b.count - a.count || b.avgConfidence - a.avgConfidence)
      .slice(0, 4);
  }

  function calculateApiCompanyPatterns(items) {
    const grouped = {};
    items.forEach((item) => {
      if (!grouped[item.company]) grouped[item.company] = [];
      grouped[item.company].push(item);
    });
    return Object.entries(grouped)
      .map(([company, entries]) => {
        const directionCount = {};
        const actionCount = {};
        entries.forEach((item) => {
          getApiSignalDirection(item).forEach((direction) => {
            directionCount[direction] = (directionCount[direction] || 0) + 1;
          });
          const bucket = mapApiActionBucket(item);
          actionCount[bucket] = (actionCount[bucket] || 0) + 1;
        });
        const topDirection = sortEntries(directionCount)[0];
        const topAction = sortEntries(actionCount)[0];
        const avgConfidence = round(average(entries, (item) => item.confidence), 2);
        const interpretation = getConfidenceWording(
          avgConfidence,
          `${company} 近期动作集中于 ${topDirection ? topDirection[0] : "平台能力"} 与 ${topAction ? topAction[0] : "连续迭代"}，说明其在持续强化开发者执行闭环和平台层能力。`,
          `${company} 近期在 ${topDirection ? topDirection[0] : "平台能力"} 方向动作更密集，并通过 ${topAction ? topAction[0] : "持续更新"} 强化接入和使用门槛。`,
          `${company} 可能正在加强 ${topDirection ? topDirection[0] : "平台能力"}，但当前仍需更多高置信度样本验证其动作是否持续。`
        );
        return {
          company,
          count: entries.length,
          topDirection: topDirection ? topDirection[0] : "暂无",
          topAction: topAction ? topAction[0] : "暂无",
          avgConfidence,
          interpretation
        };
      })
      .sort((a, b) => b.count - a.count || b.avgConfidence - a.avgConfidence)
      .slice(0, 6);
  }

  function calculateApiActionBreakdown(items) {
    const buckets = ["功能更新", "API / SDK 发布", "Agent 能力更新", "平台接入", "商业化 / 定价动作"];
    const counts = buckets.reduce((acc, bucket) => ({ ...acc, [bucket]: 0 }), {});
    items.forEach((item) => {
      counts[mapApiActionBucket(item)] += 1;
    });
    const total = items.length || 1;
    const actions = buckets.map((bucket) => ({
      label: bucket,
      count: counts[bucket],
      ratio: counts[bucket] / total
    })).sort((a, b) => b.count - a.count);
    const leaders = actions.filter((item) => item.count > 0).slice(0, 2).map((item) => item.label);
    const avgConfidence = round(average(items, (item) => item.confidence), 2);
    const summary = leaders.length
      ? getConfidenceWording(
          avgConfidence,
          `当前平台竞争更多表现为 ${leaders.join(" 和 ")} 的高频推进，而非一次性重大能力发布。`,
          `近期 API 竞争重点落在 ${leaders.join(" 和 ")}，说明厂商正通过持续迭代强化开发者生态与接入能力。`,
          `初步看，API 相关动作主要集中在 ${leaders.join(" 和 ")}，但仍需继续观察是否形成稳定平台共识。`
        )
      : "当前窗口内暂无足够 API 动作样本。";
    return { actions, summary };
  }

  function calculateApiEvidenceCards(items, capabilityThemes) {
    return items.slice(0, 8).map((item) => {
      const directions = getApiSignalDirection(item);
      const related = items.filter((entry) => {
        const sharedDirection = getApiSignalDirection(entry).some((direction) => directions.includes(direction));
        return sharedDirection || entry.company === item.company;
      });
      const recent7 = related.filter((entry) => daysAgo(entry.date) <= 6);
      const topDirection = capabilityThemes.find((entry) => directions.includes(entry.direction));
      return {
        id: item.id,
        title: item.title,
        company: item.company,
        tags: directions,
        confidence: item.confidence,
        judgement: topDirection ? `${topDirection.direction} 是当前平台竞争的高频方向之一。` : "该条目支撑平台能力持续强化的判断。",
        recent7Hits: recent7.length,
        companyCount: new Set(related.map((entry) => entry.company)).size,
        domesticCount: related.filter((entry) => entry.region === "国内").length,
        overseasCount: related.filter((entry) => entry.region === "海外").length,
        link: item.link || "./detail.html?id=" + item.id
      };
    });
  }

  function generateApiRoleAdvice(items, capabilityThemes, actionBreakdown) {
    const total = items.length || 1;
    const agentShare = items.filter(isAgentExecutionSignal).length / total;
    const apiShare = items.filter(isApiSdkSignal).length / total;
    const integrationShare = items.filter(isPlatformIntegrationSignal).length / total;
    const consensusStrong = capabilityThemes.length > 0 && capabilityThemes[0].companyCount >= 3 && capabilityThemes[0].count / total >= 0.3;
    return [
      {
        role: "AI 产品经理",
        focus: agentShare >= 0.3 ? "重点关注任务执行闭环、工具调用与结果交付链路是否变成主流产品能力。" : "重点关注 API 能力如何被打包成更易落地的产品场景。",
        action: agentShare >= 0.3 ? "优先验证 Agent / Tool Use 如何进入真实工作流，而不是只停留在能力展示。" : "优先梳理接入链路、调用体验和场景封装，降低产品化落地成本。"
      },
      {
        role: "开发者生态 / 平台负责人",
        focus: apiShare >= 0.35 || integrationShare >= 0.35 ? "重点关注接入门槛、文档质量、SDK 完整度与工具链建设。" : "重点关注平台如何提升调用效率和生态合作伙伴可用性。",
        action: "优先补齐 API 文档、SDK、示例工程、权限治理和集成模板，减少开发者从试用到上线的摩擦。"
      },
      {
        role: "战略研究人员",
        focus: consensusStrong ? "重点观察多家公司在相同方向上的重复推进，判断是否正在形成平台层共识。" : "重点区分短期热点和平台层长期能力建设。",
        action: `结合 ${actionBreakdown.actions.slice(0, 2).map((item) => item.label).join("、")} 的占比，判断竞争是偏能力发布还是偏开发者生态与平台接入。`
      },
      {
        role: "投资 / 行业研究",
        focus: consensusStrong ? "重点关注平台层共识形成，而不是单家公司 API 热度。" : "重点关注哪些公司在开发者能力与企业接入上形成持续动作。",
        action: integrationShare >= 0.35 ? "优先跟踪平台接入、Integration 与商业化动作，判断谁更接近企业级落地。" : "优先跟踪 API / Agent 的重复推进频率，识别谁更可能拿到开发者入口。"
      }
    ];
  }

  function generateApiWorkbenchSummary(snapshot) {
    const topDirections = snapshot.capabilityThemes.slice(0, 2).map((item) => item.direction);
    const avgConfidence = snapshot.avgConfidence;
    if (!snapshot.sampleSize) return "当前筛选条件下暂无足够 API 相关样本，建议放宽时间窗口或标签过滤。";
    return getConfidenceWording(
      avgConfidence,
      `近期平台竞争正在明显转向 ${topDirections.join(" 与 ")}，开发者生态和接入完善正在成为比单点能力发布更重要的竞争抓手。`,
      `近期 API 工作台样本显示，平台竞争更偏向 ${topDirections.join(" 与 ")}，说明厂商正在持续强化开发者生态和接入能力。`,
      `当前样本初步显示 ${topDirections.join(" 与 ")} 正在升温，但仍需更多高置信度来源确认其是否会成为稳定趋势。`
    );
  }

  function buildApiWorkbenchSnapshot(items, filters) {
    const windowDays = Number(filters.window || 14);
    const filtered = getFilteredApiSignals(items, filters);
    const capabilityThemes = calculateApiCapabilityThemes(filtered);
    const companyPatterns = calculateApiCompanyPatterns(filtered);
    const actionBreakdown = calculateApiActionBreakdown(filtered);
    const evidenceCards = calculateApiEvidenceCards(filtered, capabilityThemes);
    const roleAdvice = generateApiRoleAdvice(filtered, capabilityThemes, actionBreakdown);
    const avgConfidence = round(average(filtered, (item) => item.confidence), 2);
    const total = filtered.length || 1;
    const apiSdkCount = filtered.filter(isApiSdkSignal).length;
    const agentCount = filtered.filter(isAgentExecutionSignal).length;
    const integrationCount = filtered.filter(isPlatformIntegrationSignal).length;
    const toolingCount = filtered.filter(isDeveloperToolingSignal).length;
    const domesticCompanies = new Set(filtered.filter((item) => item.region === "国内").map((item) => item.company)).size;
    const overseasCompanies = new Set(filtered.filter((item) => item.region === "海外").map((item) => item.company)).size;
    const factCards = [
      { label: "API / SDK 动态占比", value: formatPercent(apiSdkCount / total), note: "反映开发者入口和开放平台能力是否成为主线。" },
      { label: "Agent 执行链路信号", value: formatPercent(agentCount / total), note: "反映平台竞争是否转向任务执行闭环和 tool use。" },
      { label: "平台接入 / Integration 信号", value: formatPercent(integrationCount / total), note: "反映企业接入、工作流嵌入与平台整合趋势。" },
      { label: "开发者工具链信号", value: formatPercent(toolingCount / total), note: "反映 SDK、文档、工具链和工程化配套是否在增强。" },
      { label: "国内 / 海外 API 生态覆盖", value: `${domesticCompanies} / ${overseasCompanies}`, note: "观察 API 生态是否在跨区域同步推进。" },
      { label: "平均置信度", value: formatPercent(avgConfidence), note: "同步反映在能力方向、公司模式和证据卡判断中。" }
    ];
    return {
      windowDays,
      filtered,
      capabilityThemes,
      companyPatterns,
      actionBreakdown,
      evidenceCards,
      roleAdvice,
      factCards,
      avgConfidence,
      sampleSize: filtered.length,
      companyCoverage: new Set(filtered.map((item) => item.company)).size,
      apiShare: apiSdkCount / total,
      integrationShare: integrationCount / total,
      agentShare: agentCount / total,
      domesticCompanies,
      overseasCompanies,
      summary: generateApiWorkbenchSummary({
        sampleSize: filtered.length,
        capabilityThemes,
        avgConfidence
      })
    };
  }

  const API_CAPABILITY_DIMENSIONS = [
    "API / SDK",
    "Agent",
    "Tool Use / Computer Use",
    "Integration / Workflow",
    "Enterprise / Admin",
    "Pricing / Packaging"
  ];

  function isApiSdkSignal(item) {
    const text = `${item.title || ""} ${item.summary || ""} ${(item.keywords || []).join(" ")}`.toLowerCase();
    const tags = item.tags || [];
    return item.eventType === "开发者能力"
      || tags.includes("Coding")
      || /api|sdk|developer|endpoint|platform|接入|开发者|开放平台/.test(text);
  }

  function isPlatformIntegrationSignal(item) {
    const text = `${item.title || ""} ${item.summary || ""} ${(item.keywords || []).join(" ")}`.toLowerCase();
    const tags = item.tags || [];
    return tags.includes("Enterprise")
      || /integration|workflow|platform|enterprise|admin|workspace|sso|工作流|接入|平台|企业|权限/.test(text);
  }

  function isAgentExecutionSignal(item) {
    const text = `${item.title || ""} ${item.summary || ""} ${(item.keywords || []).join(" ")}`.toLowerCase();
    const tags = item.tags || [];
    return tags.includes("Agent")
      || /agent|tool use|computer use|workflow|orchestration|执行闭环|工具调用|自动化/.test(text);
  }

  function isDeveloperToolingSignal(item) {
    const text = `${item.title || ""} ${item.summary || ""} ${(item.keywords || []).join(" ")}`.toLowerCase();
    const tags = item.tags || [];
    return tags.includes("Coding")
      || /sdk|tool|tooling|coding|developer|cli|ide|eval|文档|工具链|调试/.test(text);
  }

  function getApiCapabilityDimensions(item) {
    const text = `${item.title || ""} ${item.summary || ""} ${(item.keywords || []).join(" ")}`.toLowerCase();
    const tags = item.tags || [];
    const dimensions = [];
    if (isApiSdkSignal(item)) dimensions.push("API / SDK");
    if (isAgentExecutionSignal(item)) dimensions.push("Agent");
    if (isDeveloperToolingSignal(item) || /tool use|computer use|tooling|coding|cli|ide|debug/.test(text)) dimensions.push("Tool Use / Computer Use");
    if (isPlatformIntegrationSignal(item)) dimensions.push("Integration / Workflow");
    if (tags.includes("Enterprise") || /enterprise|admin|workspace|permission|governance|team|seat|企业|管理/.test(text)) dimensions.push("Enterprise / Admin");
    if (item.eventType === "商业化" || /pricing|price|billing|credit|package|plan|套餐|定价|计费/.test(text)) dimensions.push("Pricing / Packaging");
    return dimensions.length ? [...new Set(dimensions)] : [];
  }

  function getApiSignalDirection(item) {
    const directions = getApiCapabilityDimensions(item);
    if (directions.includes("API / SDK")) return ["API / SDK"];
    if (directions.includes("Agent")) return ["Agent"];
    if (directions.includes("Tool Use / Computer Use")) return ["Coding / Tool Use"];
    if (directions.includes("Integration / Workflow")) return ["Integration / Workflow"];
    if (directions.includes("Enterprise / Admin")) return ["Enterprise / Admin"];
    if (directions.includes("Pricing / Packaging")) return ["Pricing / Packaging"];
    return ["平台能力"];
  }

  function mapApiActionBucket(item) {
    const text = `${item.title || ""} ${item.summary || ""}`.toLowerCase();
    const dimensions = getApiCapabilityDimensions(item);
    if (item.eventType === "商业化" || dimensions.includes("Pricing / Packaging")) return "商业化 / 定价动作";
    if (dimensions.includes("Integration / Workflow") || dimensions.includes("Enterprise / Admin")) return "平台接入";
    if (dimensions.includes("Agent")) return "Agent 能力更新";
    if (dimensions.includes("API / SDK") && (item.eventType === "开发者能力" || /api|sdk|endpoint|tool/.test(text))) return "API / SDK 发布";
    return "功能更新";
  }

  function getFilteredApiSignals(items, filters) {
    const filtered = getFilteredTrendDataByWindow(items, filters);
    return filtered.filter((item) => getApiCapabilityDimensions(item).length);
  }

  function getFilteredApiSignalsByWindow(items, filters) {
    return getFilteredApiSignals(items, filters || {});
  }

  function getSourceTypeLabel(item) {
    if (item.sourceCategory === "official" || /官网/.test(item.sourceType || "")) return "官网";
    if (item.sourceCategory === "media") return "媒体";
    if (item.sourceCategory === "creator" || item.sourceCategory === "community") return "博客";
    return "来源站点";
  }

  function getLatestTimestamp(entries) {
    return entries
      .map((item) => new Date(item.date || item.refreshTime || Date.now()).getTime())
      .filter((value) => Number.isFinite(value))
      .sort((a, b) => b - a)[0] || Date.now();
  }

  function formatCountdown(ms) {
    const safe = Math.max(0, ms || 0);
    const hours = Math.floor(safe / 3600000);
    const minutes = Math.floor((safe % 3600000) / 60000);
    const seconds = Math.floor((safe % 60000) / 1000);
    if (hours > 0) return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  function getRefreshFrequencyState(lastRefresh, frequencyMinutes, nowValue) {
    const minutes = Math.max(1, Number(frequencyMinutes || 30));
    const now = new Date(nowValue || Date.now()).getTime();
    const last = lastRefresh ? new Date(lastRefresh).getTime() : now;
    const next = last + minutes * 60000;
    const remaining = Math.max(0, next - now);
    return {
      minutes,
      label: `每${minutes}分钟检查一次`,
      nextRefreshAt: new Date(next).toISOString(),
      countdown: formatCountdown(remaining),
      due: remaining === 0
    };
  }

  function simulateAutoRefresh(lastRefresh, frequencyMinutes, nowValue) {
    return getRefreshFrequencyState(lastRefresh, frequencyMinutes, nowValue).due;
  }

  function calculateEvidenceFreshness(item, refreshTime) {
    const publishTime = String(item.date || "").length <= 10
      ? `${item.date}T10:00:00`
      : item.date;
    const crawlTime = refreshTime || localStorage.getItem(STORAGE_KEYS.refresh) || new Date().toISOString();
    const ageMs = Date.now() - new Date(publishTime).getTime();
    const ageHours = ageMs / 3600000;
    let freshness = "7天以上";
    if (ageHours <= 2) freshness = "2h内";
    else if (ageHours <= 24) freshness = "24h内";
    else if (ageHours <= 72) freshness = "3天内";
    else if (ageHours <= 168) freshness = "7天内";
    return {
      publishTime,
      crawlTime,
      freshness,
      isLatest: ageHours <= 24
    };
  }

  function generateApiFactDescriptions(stats) {
    return {
      apiShare: stats.developerShare >= 0.35
        ? "说明开放接口与开发者入口已经成为近期平台竞争主线，值得优先关注接入门槛与平台层能力。"
        : "说明开放接口仍是重要方向，但当前更像与其他能力维度并行推进，而非单独主战场。",
      agentShare: stats.agentShare >= 0.3
        ? "说明任务执行闭环、tool use 与自动化能力正在升温，市场开始从能力展示转向可执行交付。"
        : "说明 Agent 相关信号仍在积累，当前更适合作为持续观察方向，而不是单点结论。",
      integrationShare: stats.integrationShare >= 0.3
        ? "说明工作流嵌入、企业接入与平台协同正在增强，竞争重心更偏真实业务落地。"
        : "说明平台接入仍在推进，但尚未压倒性成为唯一主线，需要继续观察重复出现频次。",
      toolingShare: stats.toolingShare >= 0.22
        ? "说明 SDK、文档、调试与工程化配套正在补强，平台竞争开始卷开发者完整体验。"
        : "说明工具链仍是辅助性投入，但对生态留存和接入效率的影响正在逐步提升。",
      coverage: stats.domesticCount > 0 && stats.overseasCount > 0
        ? "说明 API 生态信号已形成跨区域同步推进，更适合用来判断平台层共识。"
        : "说明当前信号仍偏单一区域，建议继续跟踪跨区域是否同步跟进。",
      confidence: stats.avgConfidence >= 0.84
        ? "说明当前判断建立在较高质量来源之上，可更明确地用于支撑监测结论。"
        : "说明当前判断仍需结合后续高质量来源持续验证，避免把短期热度误判为稳定方向。"
    };
  }

  function generateCapabilityInterpretation(entry) {
    if (entry.direction === "Integration / Workflow") {
      return entry.companyCount >= 3
        ? "企业工作流嵌入已不再是个别公司动作，而是在向行业共同主战场收敛。"
        : "工作流嵌入开始升温，但仍需继续观察是否会形成跨平台共识。";
    }
    if (entry.direction === "Enterprise / Admin") {
      return entry.recent7Hits >= 3
        ? "企业级治理、权限与部署能力正在持续升温，说明平台开始争夺组织级落地能力。"
        : "企业级治理信号已出现，但当前仍偏早期，应持续跟踪高置信度样本。";
    }
    if (entry.direction === "API / SDK") {
      return entry.count >= 4
        ? "平台层竞争正在强化开发者入口，接入效率与文档完整度会直接影响生态留存。"
        : "API / SDK 方向已形成基础热度，但仍需判断其是能力补齐还是平台主线。";
    }
    if (entry.direction === "Agent" || entry.direction === "Tool Use / Computer Use") {
      return entry.recent7Hits >= 3
        ? "任务执行能力正在持续强化，竞争重点不再只是回答能力，而是闭环交付。"
        : "任务执行信号仍在积累，建议继续关注是否形成稳定重复出现。";
    }
    if (entry.direction === "Pricing / Packaging") {
      return entry.count <= 1
        ? "当前阶段仍偏能力占位而非商业兑现，商业化动作暂未成为主线。"
        : "商业化包装开始抬头，值得关注平台是否进入能力兑现阶段。";
    }
    return entry.avgConfidence >= 0.84 ? "该方向正在持续强化。" : "该方向处于初步升温阶段，建议继续验证。";
  }

  function generateEvidenceJudgement(item, matchedCapability, relatedEntries) {
    const repeated = relatedEntries.filter((entry) => daysAgo(entry.date) <= 6).length;
    const companyCount = new Set(relatedEntries.map((entry) => entry.company)).size;
    if (matchedCapability && matchedCapability.avgConfidence >= 0.84 && companyCount >= 3) {
      return `这条证据支撑“${matchedCapability.direction} 正在持续强化”的判断，且已出现跨公司重复推进，值得持续跟踪。`;
    }
    if (repeated >= 3) {
      return `这条证据支撑“${item.company} 所在方向不是一次性动作，而是近7天重复出现的持续信号”。`;
    }
    return `这条证据更适合作为早期观察样本，用于验证 ${item.capability || matchedCapability?.direction || "该能力方向"} 是否会继续升温。`;
  }

  function dedupeEvidenceItems(items) {
    const map = new Map();
    items.forEach((item) => {
      const key = normalizeEvidenceKey(item);
      const existing = map.get(key);
      const currentScore = (item.sourceCategory === "official" ? 1000 : 0) + Math.round((item.confidence || 0) * 100) + ((item.summary || "").length / 10) + new Date(item.date || 0).getTime() / 1e12;
      const existingScore = existing
        ? (existing.sourceCategory === "official" ? 1000 : 0) + Math.round((existing.confidence || 0) * 100) + ((existing.summary || "").length / 10) + new Date(existing.date || 0).getTime() / 1e12
        : -1;
      if (!existing || currentScore > existingScore) map.set(key, item);
    });
    return [...map.values()];
  }

  function calculateDeveloperCapabilityDistribution(items) {
    const recent7 = items.filter((item) => daysAgo(item.date) <= 6);
    const grouped = {};
    API_CAPABILITY_DIMENSIONS.forEach((dimension) => {
      grouped[dimension] = { direction: dimension, items: [], recent7Hits: 0 };
    });
    items.forEach((item) => {
      getApiCapabilityDimensions(item).forEach((dimension) => {
        grouped[dimension].items.push(item);
      });
    });
    recent7.forEach((item) => {
      getApiCapabilityDimensions(item).forEach((dimension) => {
        grouped[dimension].recent7Hits += 1;
      });
    });
    return Object.values(grouped)
      .map((entry) => ({
        direction: entry.direction,
        count: entry.items.length,
        avgConfidence: round(average(entry.items, (item) => item.confidence), 2),
        companyCount: new Set(entry.items.map((item) => item.company)).size,
        recent7Hits: entry.recent7Hits,
        interpretation: generateCapabilityInterpretation({
          direction: entry.direction,
          count: entry.items.length,
          avgConfidence: round(average(entry.items, (item) => item.confidence), 2),
          companyCount: new Set(entry.items.map((item) => item.company)).size,
          recent7Hits: entry.recent7Hits
        })
      }))
      .filter((entry) => entry.count > 0)
      .sort((a, b) => b.count - a.count || b.avgConfidence - a.avgConfidence);
  }

  function calculatePlatformProfiles(items) {
    const grouped = {};
    items.forEach((item) => {
      if (!grouped[item.company]) grouped[item.company] = [];
      grouped[item.company].push(item);
    });
    return Object.entries(grouped)
      .map(([company, entries]) => {
        const directionCount = {};
        const actionCount = {};
        entries.forEach((item) => {
          getApiCapabilityDimensions(item).forEach((dimension) => {
            directionCount[dimension] = (directionCount[dimension] || 0) + 1;
          });
          const bucket = mapApiActionBucket(item);
          actionCount[bucket] = (actionCount[bucket] || 0) + 1;
        });
        const topDirection = sortEntries(directionCount)[0];
        const topAction = sortEntries(actionCount)[0];
        const avgConfidence = round(average(entries, (item) => item.confidence), 2);
        const latestUpdate = new Date(getLatestTimestamp(entries)).toISOString();
        const interpretation = getConfidenceWording(
          avgConfidence,
          `${company} 近期持续强化 ${topDirection ? topDirection[0] : "平台能力"}，并通过 ${topAction ? topAction[0] : "高频迭代"} 加深开发者闭环。`,
          `${company} 近期在 ${topDirection ? topDirection[0] : "平台能力"} 方向动作更密集，说明其正补强接入与使用体验。`,
          `${company} 近期可能正在加码 ${topDirection ? topDirection[0] : "平台能力"}，但仍需继续跟踪其更新密度与证据质量。`
        );
        return {
          company,
          count: entries.length,
          topDirection: topDirection ? topDirection[0] : "待观察",
          topAction: topAction ? topAction[0] : "待观察",
          avgConfidence,
          latestUpdate,
          interpretation
        };
      })
      .sort((a, b) => b.count - a.count || b.avgConfidence - a.avgConfidence)
      .slice(0, 8);
  }

  function calculatePlatformComparisonTable(items) {
    const profiles = calculatePlatformProfiles(items);
    const topCompanies = new Set(profiles.map((item) => item.company));
    return items
      .filter((item) => topCompanies.has(item.company))
      .reduce((acc, item) => {
        if (!acc[item.company]) {
          acc[item.company] = {
            company: item.company,
            "API / SDK": 0,
            Agent: 0,
            "Tool Use / Computer Use": 0,
            "Workflow Integration": 0,
            Enterprise: 0,
            "商业化动作": 0,
            latestUpdate: item.date
          };
        }
        const row = acc[item.company];
        const dimensions = getApiCapabilityDimensions(item);
        if (dimensions.includes("API / SDK")) row["API / SDK"] += 1;
        if (dimensions.includes("Agent")) row.Agent += 1;
        if (dimensions.includes("Tool Use / Computer Use")) row["Tool Use / Computer Use"] += 1;
        if (dimensions.includes("Integration / Workflow")) row["Workflow Integration"] += 1;
        if (dimensions.includes("Enterprise / Admin")) row.Enterprise += 1;
        if (mapApiActionBucket(item) === "商业化 / 定价动作") row["商业化动作"] += 1;
        if (new Date(item.date).getTime() > new Date(row.latestUpdate).getTime()) row.latestUpdate = item.date;
        return acc;
      }, {});
  }

  function calculateApiActionBreakdown(items) {
    const buckets = ["功能更新", "API / SDK 发布", "Agent 能力更新", "平台接入", "商业化 / 定价动作"];
    const counts = buckets.reduce((acc, bucket) => ({ ...acc, [bucket]: 0 }), {});
    items.forEach((item) => {
      counts[mapApiActionBucket(item)] += 1;
    });
    const total = items.length || 1;
    const actions = buckets.map((bucket) => ({
      label: bucket,
      count: counts[bucket],
      ratio: counts[bucket] / total
    })).sort((a, b) => b.count - a.count);
    const leaders = actions.filter((item) => item.count > 0).slice(0, 2).map((item) => item.label);
    const avgConfidence = round(average(items, (item) => item.confidence), 2);
    const summary = leaders.length
      ? getConfidenceWording(
          avgConfidence,
          `当前平台竞争更多表现为 ${leaders.join(" 与 ")} 的持续强化，而非一次性重大能力发布。`,
          `近期高频动作集中在 ${leaders.join(" 与 ")}，说明平台更重视开发者接入和能力闭环。`,
          `当前样本初步显示 ${leaders.join(" 与 ")} 占比较高，但仍需继续跟踪后续更新节奏。`
        )
      : "当前窗口内暂无足够的开发者生态动态样本。";
    return { actions, summary };
  }

  function calculateApiEvidenceCards(items, capabilityDistribution, refreshTime) {
    return dedupeEvidenceItems(items
      .slice()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .filter((item) => isValidEvidenceTitle(cleanEvidenceTitle(item.title || getEvidenceFallbackTitle(item))))
      .slice(0, 16))
      .map((item) => {
        const dimensions = getApiCapabilityDimensions(item);
        const primaryDimension = dimensions[0] || "API / SDK";
        const related = items.filter((entry) => {
          const overlap = getApiCapabilityDimensions(entry).some((dimension) => dimensions.includes(dimension));
          return overlap || entry.company === item.company;
        });
        const fresh = calculateEvidenceFreshness(item, refreshTime);
        const matchedCapability = capabilityDistribution.find((entry) => entry.direction === primaryDimension);
        const shouldTrack = item.confidence >= 0.82 || (matchedCapability && matchedCapability.companyCount >= 3);
        return {
          id: item.id,
          title: cleanEvidenceTitle(item.title || getEvidenceFallbackTitle(item)),
          company: item.company,
          sourceType: getSourceTypeLabel(item),
          tags: dimensions,
          confidence: item.confidence,
          judgement: generateEvidenceJudgement({ ...item, capability: primaryDimension }, matchedCapability, related),
          recent7Hits: related.filter((entry) => daysAgo(entry.date) <= 6).length,
          companyCount: new Set(related.map((entry) => entry.company)).size,
          domesticCount: related.filter((entry) => entry.region === "国内").length,
          overseasCount: related.filter((entry) => entry.region === "海外").length,
          publishTime: fresh.publishTime,
          crawlTime: fresh.crawlTime,
          freshness: fresh.freshness,
          isLatest: fresh.isLatest,
          capability: primaryDimension,
          shouldTrack,
          link: item.link || `./detail.html?id=${item.id}`
        };
      })
      .slice(0, 10);
  }

  function generateTrackingSuggestions(items, capabilityDistribution, platformProfiles, evidenceCards) {
    const total = items.length || 1;
    const topCapability = capabilityDistribution[0];
    const secondCapability = capabilityDistribution[1];
    const topCompanies = platformProfiles.slice(0, 3).map((item) => item.company);
    const topEvidence = evidenceCards
      .filter((item) => item.shouldTrack)
      .slice(0, 3)
      .map((item) => item.title);
    const consensusStrong = topCapability && topCapability.companyCount >= 3 && topCapability.count / total >= 0.25;
    return [
      {
        title: "推荐优先跟踪的公司",
        body: topCompanies.length ? topCompanies.join("、") : "当前窗口内暂无明显领先公司。",
        note: "优先关注最近更新更密集、能力方向更清晰的平台。"
      },
      {
        title: "推荐重点关注的能力方向",
        body: [topCapability?.direction, secondCapability?.direction].filter(Boolean).join("、") || "等待更多样本",
        note: topCapability ? `当前第一能力方向平均置信度 ${Math.round(topCapability.avgConfidence * 100)}%。` : "等待更多证据支持。"
      },
      {
        title: "推荐纳入竞品监测的动作",
        body: calculateApiActionBreakdown(items).actions.slice(0, 3).map((item) => item.label).join("、") || "功能更新",
        note: "优先跟踪会直接改变接入门槛、执行链路和企业落地效率的动作。"
      },
      {
        title: "推荐点进去看的高价值证据",
        body: topEvidence.length ? topEvidence.join("；") : "当前窗口内暂无建议优先点击的证据。",
        note: "优先查看官网来源、高置信度且可反复验证的平台能力信号。"
      },
      {
        title: "值得继续追踪验证的信号",
        body: consensusStrong
          ? `${topCapability.direction} 已出现跨公司重复推进，建议继续验证其是否形成平台层共识。`
          : "当前更像多平台分散推进，建议继续观察是否会收敛到少数共同方向。",
        note: "低置信度或单点样本只作为线索，不直接视为稳定竞争方向。"
      }
    ];
  }

  function generateApiRoleAdvice(items, capabilityDistribution, actionBreakdown) {
    const total = items.length || 1;
    const agentShare = items.filter(isAgentExecutionSignal).length / total;
    const apiShare = items.filter(isApiSdkSignal).length / total;
    const integrationShare = items.filter(isPlatformIntegrationSignal).length / total;
    const topActions = actionBreakdown.actions.slice(0, 2).map((item) => item.label).join("、");
    return [
      {
        role: "AI 产品经理",
        focus: agentShare >= 0.28 ? "重点关注任务执行闭环、tool use 与工作流嵌入是否正在成为标配。" : "重点关注 API 能力如何被封装成更低门槛的产品体验。",
        action: `优先验证 ${topActions || "高频平台动作"} 如何改变交付效率、产品组合与留存路径。`
      },
      {
        role: "开发者生态 / 平台负责人",
        focus: apiShare >= 0.3 || integrationShare >= 0.3 ? "重点关注接入门槛、文档质量、SDK 完整度和企业权限治理。" : "重点关注试用到上线链路中的摩擦点。",
        action: "优先补齐 API 文档、示例工程、工具链、监控与权限管理，降低开发者部署成本。"
      },
      {
        role: "战略研究人员",
        focus: capabilityDistribution[0] ? `重点关注 ${capabilityDistribution[0].direction} 是否正在形成跨平台共识。` : "重点关注能力方向是否从单点发布转向平台层建设。",
        action: "结合公司动作模式和平台对比表，区分短期热点与稳定的平台能力投入。"
      },
      {
        role: "投资 / 行业研究",
        focus: capabilityDistribution[0] && capabilityDistribution[0].companyCount >= 3 ? "重点关注共识形成，而不只是单平台热度。" : "重点关注哪些平台在持续迭代而非偶发发布。",
        action: "优先追踪高置信度官网来源与重复出现的能力方向，验证其是否具备持续竞争意义。"
      }
    ];
  }

  function generateApiWorkbenchSummary(snapshot) {
    const topDirections = snapshot.capabilityDistribution.slice(0, 2).map((item) => item.direction);
    if (!snapshot.sampleSize) return "当前筛选条件下暂无足够的开发者生态动态样本，可放宽时间窗口或关键词后继续观察。";
    return getConfidenceWording(
      snapshot.avgConfidence,
      `近实时监测显示，平台竞争正在持续强化 ${topDirections.join(" 与 ")}，重点不再只是模型展示，而是开发者闭环和平台接入能力。`,
      `当前样本显示，平台动作更偏向 ${topDirections.join(" 与 ")}，说明开发者生态和企业接入正在成为核心投入方向。`,
      `当前样本初步显示 ${topDirections.join(" 与 ")} 正在升温，但仍需继续结合更多高置信度来源验证。`
    );
  }

  function buildApiWorkbenchSnapshot(items, filters) {
    const windowDays = Number(filters.window || 14);
    const filtered = getFilteredApiSignalsByWindow(items, filters);
    const capabilityDistribution = calculateDeveloperCapabilityDistribution(filtered);
    const platformProfiles = calculatePlatformProfiles(filtered);
    const comparisonRows = Object.values(calculatePlatformComparisonTable(filtered)).map((row) => ({
      ...row,
      avgConfidence: round(average(filtered.filter((item) => item.company === row.company), (item) => item.confidence), 2)
    })).sort((a, b) => (b["API / SDK"] + b.Agent + b["Tool Use / Computer Use"] + b["Workflow Integration"]) - (a["API / SDK"] + a.Agent + a["Tool Use / Computer Use"] + a["Workflow Integration"]));
    const actionBreakdown = calculateApiActionBreakdown(filtered);
    const refreshTime = localStorage.getItem(STORAGE_KEYS.refresh);
    const evidenceCards = calculateApiEvidenceCards(filtered, capabilityDistribution, refreshTime);
    const trackingSuggestions = generateTrackingSuggestions(filtered, capabilityDistribution, platformProfiles, evidenceCards);
    const roleAdvice = generateApiRoleAdvice(filtered, capabilityDistribution, actionBreakdown);
    const avgConfidence = round(average(filtered, (item) => item.confidence), 2);
    const total = filtered.length || 1;
    const developerCount = filtered.filter(isApiSdkSignal).length;
    const integrationCount = filtered.filter(isPlatformIntegrationSignal).length;
    const agentCount = filtered.filter(isAgentExecutionSignal).length;
    const toolingCount = filtered.filter(isDeveloperToolingSignal).length;
    const domesticCount = filtered.filter((item) => item.region === "国内").length;
    const overseasCount = filtered.filter((item) => item.region === "海外").length;
    const factDescriptions = generateApiFactDescriptions({
      developerShare: developerCount / total,
      agentShare: agentCount / total,
      integrationShare: integrationCount / total,
      toolingShare: toolingCount / total,
      domesticCount,
      overseasCount,
      avgConfidence
    });
    const factCards = [
      { label: "API / SDK 动态占比", value: formatPercent(developerCount / total), note: factDescriptions.apiShare },
      { label: "Agent 执行链路信号", value: formatPercent(agentCount / total), note: factDescriptions.agentShare },
      { label: "平台接入 / Integration 信号", value: formatPercent(integrationCount / total), note: factDescriptions.integrationShare },
      { label: "开发者工具链信号", value: formatPercent(toolingCount / total), note: factDescriptions.toolingShare },
      { label: "国内 / 海外 API 生态覆盖", value: `${domesticCount} / ${overseasCount}`, note: factDescriptions.coverage },
      { label: "平均置信度", value: formatPercent(avgConfidence), note: factDescriptions.confidence }
    ];
    return {
      windowDays,
      filtered,
      capabilityDistribution,
      capabilityThemes: capabilityDistribution,
      platformProfiles,
      companyPatterns: platformProfiles,
      comparisonRows,
      actionBreakdown,
      evidenceCards,
      trackingSuggestions,
      roleAdvice,
      factCards,
      avgConfidence,
      sampleSize: filtered.length,
      companyCoverage: new Set(filtered.map((item) => item.company)).size,
      developerShare: developerCount / total,
      apiShare: developerCount / total,
      integrationShare: integrationCount / total,
      agentShare: agentCount / total,
      domesticCompanies: new Set(filtered.filter((item) => item.region === "国内").map((item) => item.company)).size,
      overseasCompanies: new Set(filtered.filter((item) => item.region === "海外").map((item) => item.company)).size,
      summary: generateApiWorkbenchSummary({
        sampleSize: filtered.length,
        capabilityDistribution,
        avgConfidence
      })
    };
  }

  function refreshApiWorkbenchSources(onState, options) {
    return refreshSources(onState, { scope: "api-workbench", ...(options || {}) });
  }

  async function fetchViaProxy(url) {
    const candidates = [
      `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
      `https://r.jina.ai/http://${url.replace(/^https?:\/\//, "")}`,
      url
    ];
    for (const candidate of candidates) {
      try {
        const response = await fetch(candidate);
        if (!response.ok) continue;
        const text = await response.text();
        if (text && text.trim().length > 20) return text;
      } catch {}
    }
    throw new Error(`抓取失败：${url}`);
  }

  // 解决某些源网络响应特别慢导致刷新卡住的问题
  const SOURCE_FETCH_TIMEOUT_MS = 15000;
  async function fetchSourceItemsWithTimeout(source, timeoutMs = SOURCE_FETCH_TIMEOUT_MS) {
    return Promise.race([
      fetchSourceItems(source),
      new Promise((_, reject) => setTimeout(() => reject(new Error(`抓取超时（${timeoutMs / 1000}s）`)), timeoutMs))
    ]);
  }

  function readNodeText(node, selectors) {
    for (const selector of selectors) {
      const target = node.querySelector(selector);
      if (target && target.textContent.trim()) return target.textContent.trim();
    }
    return "";
  }

  async function fetchRssFeed(source) {
    const text = await fetchViaProxy(source.url);
    const xml = new DOMParser().parseFromString(text, "text/xml");
    const nodes = Array.from(xml.querySelectorAll("item, entry")).slice(0, 8);
    if (!nodes.length) throw new Error("未解析到 RSS 条目");
    return nodes.map((node, index) => normalizeItem({
      id: `${source.id}-${index}-${slugify(readNodeText(node, ["title"]) || source.label)}`,
      title: readNodeText(node, ["title"]) || `${source.company} 动态 ${index + 1}`,
      company: source.company || source.label,
      region: source.region || "海外",
      eventType: guessEventType(readNodeText(node, ["title"]), readNodeText(node, ["description", "summary", "content"])),
      tags: guessTags(`${readNodeText(node, ["title"])} ${readNodeText(node, ["description", "summary", "content"])}`),
      keywords: guessTags(`${readNodeText(node, ["title"])} ${readNodeText(node, ["description", "summary", "content"])}`),
      date: normalizeDate(readNodeText(node, ["pubDate", "published", "updated"]) || new Date().toISOString()),
      product: guessProduct(readNodeText(node, ["title"]), source.company || source.label),
      summary: stripHtml(readNodeText(node, ["description", "summary", "content"]) || "该条目来自自动抓取来源，建议进入原文查看完整上下文。").slice(0, 180),
      detail: `${stripHtml(readNodeText(node, ["description", "summary", "content"]) || "").slice(0, 320)} 这条内容来自自动 RSS 抓取，可继续打开原始来源查看全文。`,
      sourceLabel: source.label,
      sourceType: "自动抓取",
      sourceCategory: source.category || "official",
      sourcePriority: source.priority || 70,
      link: readNodeText(node, ["link"]) || node.querySelector("link")?.getAttribute("href") || source.url
    }));
  }

  async function fetchJsonFeed(source) {
    const json = JSON.parse(await fetchViaProxy(source.url));
    const items = Array.isArray(json.items) ? json.items.slice(0, 8) : [];
    if (!items.length) throw new Error("JSON Feed 没有 items");
    return items.map((entry, index) => normalizeItem({
      id: `${source.id}-${index}-${slugify(entry.title || source.label)}`,
      title: entry.title || `${source.label} 动态`,
      company: source.company || source.label,
      region: source.region || "海外",
      eventType: guessEventType(entry.title || "", entry.summary || entry.content_text || ""),
      tags: guessTags(`${entry.title || ""} ${entry.summary || entry.content_text || ""}`),
      keywords: guessTags(`${entry.title || ""} ${entry.summary || entry.content_text || ""}`),
      date: normalizeDate(entry.date_published || entry.date_modified || new Date().toISOString()),
      product: guessProduct(entry.title || "", source.company || source.label),
      summary: stripHtml(entry.summary || entry.content_text || "").slice(0, 180),
      detail: stripHtml(entry.content_text || entry.summary || "").slice(0, 320),
      sourceLabel: source.label,
      sourceType: "自动抓取",
      sourceCategory: source.category || "official",
      sourcePriority: source.priority || 70,
      link: entry.url || source.url
    }));
  }

  async function fetchWebsiteList(source) {
    const text = await fetchViaProxy(source.url);
    const html = new DOMParser().parseFromString(text, "text/html");

    // 优先使用用户配置的 selector，失败后回退到常见的文章列表选择器
    const defaultSelectors = [source.selector || "article a, h2 a, h3 a"];
    const fallbackSelectors = [
      "article a",
      "h2 a",
      "h3 a",
      ".post a",
      ".entry a",
      ".news-item a",
      "a[href*='/news']",
      "a[href*='/blog']",
      "a[href*='/post']",
      "a[href*='/article']"
    ];

    let links = [];
    const trySelectors = [...defaultSelectors, ...fallbackSelectors];

    for (const sel of trySelectors) {
      links = Array.from(html.querySelectorAll(sel))
        .filter((node) => node.textContent.trim().length > 10)
        .slice(0, 6);
      if (links.length) break;
    }

    if (!links.length) throw new Error("官网列表未找到可解析文章");

    return links.map((node, index) => normalizeItem({
      id: `${source.id}-${index}-${slugify(node.textContent.trim())}`,
      title: node.textContent.trim(),
      company: source.company || source.label,
      region: source.region || "海外",
      eventType: guessEventType(node.textContent.trim(), ""),
      tags: guessTags(node.textContent.trim()),
      keywords: guessTags(node.textContent.trim()),
      date: new Date().toISOString().slice(0, 10),
      product: guessProduct(node.textContent.trim(), source.company || source.label),
      summary: "该条目来自官网页面自动解析，建议进入原文补充完整上下文后再做趋势判断。",
      detail: "这是通过官网文章列表自动解析得到的标题卡片。若需更高质量抓取，建议补充更精准的 selector 或改用 RSS/JSON Feed。",
      sourceLabel: source.label,
      sourceType: "自动抓取",
      sourceCategory: source.category || "official",
      sourcePriority: source.priority || 70,
      link: absolutizeUrl(source.url, node.getAttribute("href") || source.url)
    }));
  }

  async function fetchSourceItems(source) {
    if (source.type === "rss") return fetchRssFeed(source);
    if (source.type === "json") return fetchJsonFeed(source);
    if (source.type === "website") return fetchWebsiteList(source);
    return [];
  }

  async function refreshSources(onState, options) {
    const sources = loadSources().filter((source) => source.enabled !== false);
    const fetchedItems = [];
    const statuses = [];
    if (typeof onState === "function") onState({ phase: "start", sources });
    for (const source of sources) {
      try {
        const items = await fetchSourceItemsWithTimeout(source);
        fetchedItems.push(...items);
        statuses.push({
          label: source.label,
          ok: true,
          count: items.length,
          priority: source.priority,
          category: source.category,
          fallback: false,
          lastRun: new Date().toISOString()
        });
      } catch (error) {
        statuses.push({
          label: source.label,
          ok: false,
          count: 0,
          priority: source.priority,
          category: source.category,
          fallback: true,
          error: error.message,
          lastRun: new Date().toISOString()
        });
      }
      if (typeof onState === "function") onState({ phase: "progress", statuses });
    }
    const successCount = statuses.filter((status) => status.ok && status.count > 0).length;
    const merged = dedupeItems(successCount ? fetchedItems.concat(seedItems) : seedItems);
    saveItems(merged);
    localStorage.setItem(STORAGE_KEYS.sourceStatus, JSON.stringify(statuses));
    localStorage.setItem(STORAGE_KEYS.refresh, new Date().toISOString());
    if (typeof onState === "function") onState({ phase: "done", statuses, items: merged, successCount, options: options || {} });
    return { statuses, items: merged, successCount };
  }

  const SOURCE_CONNECT_TIMEOUT_MS = 6000;
  const SOURCE_READ_TIMEOUT_MS = 12000;
  const SOURCE_RETRY_COUNT = 3;
  const SOURCE_CONCURRENCY = 3;

  function createSourceDiagnostic(source, extra) {
    return {
      id: source.id,
      label: source.label,
      url: source.url,
      type: source.type,
      category: source.category,
      company: source.company,
      region: source.region,
      priority: source.priority,
      ok: false,
      count: 0,
      health: "failed",
      health_label: "抓取失败",
      final_url: "",
      status_code: "",
      content_type: "",
      response_time_ms: 0,
      error_type: "",
      error_message: "",
      last_success_at: "",
      fail_count: 0,
      retries: 0,
      fetcher: "",
      fetch_mode: "full",
      used_fallback: false,
      last_run_at: new Date().toISOString(),
      ...extra
    };
  }

  function getSourceFetcherKey(source) {
    const type = String(source.type || "").toLowerCase();
    const category = String(source.category || "").toLowerCase();
    if (type === "rss") return "rss";
    if (type === "json") return "json";
    if (type === "blog" || type === "media") return "blog_media";
    if (["media", "creator", "community", "research"].includes(category)) return "blog_media";
    return "website";
  }

  function getSourceHeaders(kind) {
    return {
      Accept: kind === "rss"
        ? "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, text/html;q=0.7, */*;q=0.5"
        : kind === "json"
          ? "application/feed+json, application/json;q=0.9, text/plain;q=0.6, */*;q=0.5"
          : "text/html, application/xhtml+xml, application/xml;q=0.9, */*;q=0.7",
      "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8"
    };
  }

  function getProxyCandidates(url) {
    const normalized = String(url || "").trim();
    return [
      { url: `https://api.allorigins.win/raw?url=${encodeURIComponent(normalized)}`, via: "allorigins" },
      { url: `https://r.jina.ai/http://${normalized.replace(/^https?:\/\//, "")}`, via: "jina" },
      { url: normalized, via: "direct" }
    ];
  }

  function createTimeoutController(timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    return {
      controller,
      clear() {
        clearTimeout(timer);
      }
    };
  }

  function getStatusLabelFromDiagnostic(diagnostic) {
    if (diagnostic.ok) {
      if (diagnostic.health === "unstable") return "不稳定";
      return "已刷新";
    }
    switch (diagnostic.error_type) {
      case "http_403": return "403 被拦截";
      case "http_404": return "404 地址失效";
      case "http_429": return "429 频率受限";
      case "http_5xx": return "5xx 服务异常";
      case "dns_error": return "DNS 解析失败";
      case "tls_error": return "TLS / SSL 错误";
      case "connect_timeout": return "连接超时";
      case "read_timeout": return "读取超时";
      case "redirect_error": return "跳转异常";
      case "rss_parse_error": return "RSS 解析失败";
      case "html_parse_error": return "页面结构变化";
      case "json_parse_error": return "JSON 解析失败";
      case "empty_content": return "内容为空";
      default: return diagnostic.error_message || "抓取失败";
    }
  }

  function normalizeSourceError(error, stage, diagnostic) {
    const message = String(error && error.message || error || "").trim();
    const lower = message.toLowerCase();
    if (error && error.name === "AbortError") {
      return {
        error_type: stage === "read" ? "read_timeout" : "connect_timeout",
        error_message: stage === "read" ? "读取响应正文超时" : "建立连接超时"
      };
    }
    if (/dns|name not resolved|getaddrinfo|eai_again/i.test(lower)) {
      return { error_type: "dns_error", error_message: message || "DNS 解析失败" };
    }
    if (/ssl|tls|certificate|cert/i.test(lower)) {
      return { error_type: "tls_error", error_message: message || "TLS / SSL 错误" };
    }
    if (/redirect/i.test(lower)) {
      return { error_type: "redirect_error", error_message: message || "重定向失败" };
    }
    if (/rss/i.test(lower)) {
      return { error_type: "rss_parse_error", error_message: message || "RSS 解析失败" };
    }
    if (/html/i.test(lower)) {
      return { error_type: "html_parse_error", error_message: message || "HTML 解析失败" };
    }
    if (/json/i.test(lower)) {
      return { error_type: "json_parse_error", error_message: message || "JSON 解析失败" };
    }
    if (/empty/i.test(lower) || /content/i.test(lower)) {
      return { error_type: "empty_content", error_message: message || "返回内容为空" };
    }
    if (/failed to fetch|networkerror|load failed/i.test(lower)) {
      return { error_type: "dns_error", error_message: "网络请求失败或被浏览器拦截" };
    }
    return {
      error_type: diagnostic && diagnostic.status_code ? `http_${diagnostic.status_code}` : "unknown_error",
      error_message: message || "未知抓取错误"
    };
  }

  async function fetchSourceResponse(url, kind) {
    const headers = getSourceHeaders(kind);
    const candidates = getProxyCandidates(url);
    let lastError = null;
    for (const candidate of candidates) {
      const startedAt = Date.now();
      const connectControl = createTimeoutController(SOURCE_CONNECT_TIMEOUT_MS);
      try {
        const response = await fetch(candidate.url, {
          method: "GET",
          headers,
          redirect: "follow",
          signal: connectControl.controller.signal
        });
        connectControl.clear();
        const diagnostic = {
          final_url: response.url || candidate.url,
          status_code: response.status,
          content_type: response.headers.get("content-type") || "",
          response_time_ms: Date.now() - startedAt,
          proxy_via: candidate.via
        };
        if (!response.ok) {
          lastError = {
            error_type: response.status >= 500 ? "http_5xx" : `http_${response.status}`,
            error_message: `HTTP ${response.status}`,
            diagnostic
          };
          continue;
        }
        const readControl = createTimeoutController(SOURCE_READ_TIMEOUT_MS);
        try {
          const text = await Promise.race([
            response.text(),
            new Promise((_, reject) => {
              readControl.controller.signal.addEventListener("abort", () => reject(new DOMException("Read timeout", "AbortError")), { once: true });
            })
          ]);
          readControl.clear();
          if (!String(text || "").trim()) {
            lastError = {
              error_type: "empty_content",
              error_message: "返回内容为空",
              diagnostic
            };
            continue;
          }
          return { text, diagnostic };
        } catch (error) {
          readControl.clear();
          const normalized = normalizeSourceError(error, "read", diagnostic);
          lastError = { ...normalized, diagnostic };
        }
      } catch (error) {
        connectControl.clear();
        const normalized = normalizeSourceError(error, "connect");
        lastError = {
          ...normalized,
          diagnostic: {
            final_url: candidate.url,
            status_code: "",
            content_type: "",
            response_time_ms: Date.now() - startedAt,
            proxy_via: candidate.via
          }
        };
      }
    }
    const finalError = new Error(lastError?.error_message || "抓取失败");
    finalError.diagnostic = lastError?.diagnostic || {};
    finalError.error_type = lastError?.error_type || "unknown_error";
    throw finalError;
  }

  function getLikelyPageTitle(html) {
    const candidates = [
      html.querySelector("article h1")?.textContent,
      html.querySelector("main h1")?.textContent,
      html.querySelector("h1")?.textContent,
      html.querySelector("meta[property='og:title']")?.getAttribute("content"),
      html.querySelector("meta[name='twitter:title']")?.getAttribute("content"),
      html.querySelector("title")?.textContent
    ];
    return cleanEvidenceTitle(candidates.find((item) => isValidEvidenceTitle(item)) || "");
  }

  function buildWebsiteItemsFromDocument(source, html, limit) {
    const selectors = [
      source.selector || "",
      "article a",
      "main article a",
      "h2 a",
      "h3 a",
      ".post a",
      ".entry a",
      ".news-item a",
      "a[href*='/news/']",
      "a[href*='/blog/']",
      "a[href*='/post/']",
      "a[href*='/article/']"
    ].filter(Boolean);

    const seen = new Set();
    let nodes = [];
    for (const selector of selectors) {
      const matches = Array.from(html.querySelectorAll(selector))
        .filter((node) => {
          const text = cleanEvidenceTitle(node.textContent || "");
          const href = node.getAttribute("href") || "";
          if (!isValidEvidenceTitle(text)) return false;
          if (!href || href.startsWith("#") || href.startsWith("javascript:")) return false;
          const key = `${text}::${href}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
      if (matches.length) {
        nodes = matches.slice(0, limit);
        break;
      }
    }

    if (!nodes.length) {
      const fallbackTitle = getLikelyPageTitle(html) || source.label || "未命名来源";
      return [normalizeItem({
        id: `${source.id}-single-${slugify(fallbackTitle)}`,
        title: fallbackTitle,
        company: source.company || source.label,
        region: source.region || "海外",
        eventType: guessEventType(fallbackTitle, ""),
        tags: guessTags(fallbackTitle),
        keywords: guessTags(fallbackTitle),
        date: normalizeDate(
          html.querySelector("time[datetime]")?.getAttribute("datetime")
          || html.querySelector("meta[property='article:published_time']")?.getAttribute("content")
          || new Date().toISOString()
        ),
        product: guessProduct(fallbackTitle, source.company || source.label),
        summary: "源站未识别到清晰列表结构，已回退到页面主标题作为监测入口。",
        detail: "当前使用页面标题回退策略作为 HTML 抓取结果，建议补充 selector 或优先配置 RSS 源以提高稳定性。",
        sourceLabel: source.label,
        sourceType: "自动抓取",
        sourceCategory: source.category || "official",
        sourcePriority: source.priority || 70,
        link: source.url
      })];
    }

    return nodes.map((node, index) => {
      const title = cleanEvidenceTitle(node.textContent.trim());
      return normalizeItem({
        id: `${source.id}-${index}-${slugify(title)}`,
        title,
        company: source.company || source.label,
        region: source.region || "海外",
        eventType: guessEventType(title, ""),
        tags: guessTags(title),
        keywords: guessTags(title),
        date: normalizeDate(new Date().toISOString()),
        product: guessProduct(title, source.company || source.label),
        summary: "该条目来自 HTML 列表页抓取，适合用于监测最新更新入口，建议必要时打开原文补充上下文。",
        detail: "当前通过 HTML 列表解析生成标题卡片。若此源经常失败，优先检查 selector、重定向链路与页面结构变化。",
        sourceLabel: source.label,
        sourceType: "自动抓取",
        sourceCategory: source.category || "official",
        sourcePriority: source.priority || 70,
        link: absolutizeUrl(source.url, node.getAttribute("href") || source.url)
      });
    });
  }

  async function fetchRssFeed(source, urlOverride) {
    const targetUrl = urlOverride || source.url;
    const transport = await fetchSourceResponse(targetUrl, "rss");
    const xml = new DOMParser().parseFromString(transport.text, "text/xml");
    const parserError = xml.querySelector("parsererror");
    const nodes = Array.from(xml.querySelectorAll("item, entry")).slice(0, 8);

    if (parserError || !nodes.length) {
      // 尝试 RSS 备用地址（/feed、/rss.xml、/atom.xml）以减少因 URL 或代理导致的解析失败
      if (!urlOverride) {
        const fallbackUrls = buildRssFallbackUrls(source).filter((url) => url !== targetUrl);
        for (const fallbackUrl of fallbackUrls) {
          try {
            const fallbackResult = await fetchRssFeed(source, fallbackUrl);
            return { ...fallbackResult, fetcher: "rss fetcher (fallback)" };
          } catch {
            // 继续尝试下一个候选 URL
          }
        }
      }

      const error = new Error("RSS parse error");
      error.error_type = "rss_parse_error";
      error.diagnostic = transport.diagnostic;
      throw error;
    }

    return {
      items: nodes.map((node, index) => normalizeItem({
        id: `${source.id}-${index}-${slugify(readNodeText(node, ["title"]) || source.label)}`,
        title: readNodeText(node, ["title"]) || `${source.company || source.label} 动态 ${index + 1}`,
        company: source.company || source.label,
        region: source.region || "海外",
        eventType: guessEventType(readNodeText(node, ["title"]), readNodeText(node, ["description", "summary", "content"])),
        tags: guessTags(`${readNodeText(node, ["title"])} ${readNodeText(node, ["description", "summary", "content"])}`),
        keywords: guessTags(`${readNodeText(node, ["title"])} ${readNodeText(node, ["description", "summary", "content"])}`),
        date: normalizeDate(readNodeText(node, ["pubDate", "published", "updated"]) || new Date().toISOString()),
        product: guessProduct(readNodeText(node, ["title"]), source.company || source.label),
        summary: stripHtml(readNodeText(node, ["description", "summary", "content"]) || "该条内容来自 RSS 自动抓取。").slice(0, 180),
        detail: stripHtml(readNodeText(node, ["description", "summary", "content"]) || "").slice(0, 320),
        sourceLabel: source.label,
        sourceType: "自动抓取",
        sourceCategory: source.category || "official",
        sourcePriority: source.priority || 70,
        link: readNodeText(node, ["link"]) || node.querySelector("link")?.getAttribute("href") || targetUrl
      })),
      diagnostic: transport.diagnostic,
      fetcher: "rss fetcher"
    };
  }

  async function fetchJsonFeed(source) {
    const transport = await fetchSourceResponse(source.url, "json");
    let json;
    try {
      json = JSON.parse(transport.text);
    } catch (error) {
      const parseError = new Error("JSON parse error");
      parseError.error_type = "json_parse_error";
      parseError.diagnostic = transport.diagnostic;
      throw parseError;
    }
    const items = Array.isArray(json.items) ? json.items.slice(0, 8) : [];
    if (!items.length) {
      const error = new Error("JSON parse error");
      error.error_type = "json_parse_error";
      error.diagnostic = transport.diagnostic;
      throw error;
    }
    return {
      items: items.map((entry, index) => normalizeItem({
        id: `${source.id}-${index}-${slugify(entry.title || source.label)}`,
        title: entry.title || `${source.label} 动态`,
        company: source.company || source.label,
        region: source.region || "海外",
        eventType: guessEventType(entry.title || "", entry.summary || entry.content_text || ""),
        tags: guessTags(`${entry.title || ""} ${entry.summary || entry.content_text || ""}`),
        keywords: guessTags(`${entry.title || ""} ${entry.summary || entry.content_text || ""}`),
        date: normalizeDate(entry.date_published || entry.date_modified || new Date().toISOString()),
        product: guessProduct(entry.title || "", source.company || source.label),
        summary: stripHtml(entry.summary || entry.content_text || "").slice(0, 180),
        detail: stripHtml(entry.content_text || entry.summary || "").slice(0, 320),
        sourceLabel: source.label,
        sourceType: "自动抓取",
        sourceCategory: source.category || "official",
        sourcePriority: source.priority || 70,
        link: entry.url || source.url
      })),
      diagnostic: transport.diagnostic,
      fetcher: "json feed fetcher"
    };
  }

  async function fetchWebsiteList(source) {
    const transport = await fetchSourceResponse(source.url, "html");
    const html = new DOMParser().parseFromString(transport.text, "text/html");
    if (html.querySelector("parsererror")) {
      // parsererror 一般表示 HTML 非标准或代理改写，使用回退策略生成单条监测项，避免失败导致整体无法抓取
      return {
        items: [normalizeItem({
          id: `${source.id}-fallback`,
          title: source.label || "未知网页来源",
          company: source.company || source.label,
          region: source.region || "海外",
          eventType: "功能更新",
          tags: ["未解析"],
          keywords: ["未解析"],
          date: normalizeDate(new Date().toISOString()),
          product: source.company || source.label,
          summary: "页面解析不稳定，已启用回退标题抓取。建议配置 RSS 或更精准的 selector。",
          detail: "页面返回的HTML解析失败，可能由JS渲染、反爬或代理结构改变导致。",
          sourceLabel: source.label,
          sourceType: "自动抓取",
          sourceCategory: source.category || "official",
          sourcePriority: source.priority || 70,
          link: source.url
        })],
        diagnostic: transport.diagnostic,
        fetcher: "html fetcher (parsererror fallback)"
      };
    }

    const items = buildWebsiteItemsFromDocument(source, html, 8);
    if (!items.length) {
      // 进一步降级策略：即便未查到列表，也提供原始 URL 轮廓信息
      return {
        items: [normalizeItem({
          id: `${source.id}-empty-fallback`,
          title: source.label || "未解析来源",
          company: source.company || source.label,
          region: source.region || "海外",
          eventType: "功能更新",
          tags: ["未解析"],
          keywords: ["未解析"],
          date: normalizeDate(new Date().toISOString()),
          product: source.company || source.label,
          summary: "未找到可识别列表节点，建议调整 selector 或切换 RSS 源。",
          detail: "未找到文章列表，已生成空回退项目，避免彻底失败。",
          sourceLabel: source.label,
          sourceType: "自动抓取",
          sourceCategory: source.category || "official",
          sourcePriority: source.priority || 70,
          link: source.url
        })],
        diagnostic: transport.diagnostic,
        fetcher: "html fetcher (empty fallback)"
      };
    }

    return {
      items,
      diagnostic: transport.diagnostic,
      fetcher: "html fetcher"
    };
  }

  function buildRssFallbackUrls(source) {
    const urls = [];
    const pushIfValid = (value) => {
      try {
        if (!value) return;
        const resolved = new URL(value, source.url).toString();
        if (!urls.includes(resolved)) urls.push(resolved);
      } catch {}
    };
    pushIfValid(source.rssUrl);
    pushIfValid("/feed");
    pushIfValid("/rss.xml");
    pushIfValid("/feed.xml");
    pushIfValid("/atom.xml");
    return urls;
  }

  async function fetchBlogMediaList(source) {
    const rssCandidates = buildRssFallbackUrls(source);
    for (const candidate of rssCandidates) {
      try {
        const result = await fetchRssFeed(source, candidate);
        return { ...result, fetcher: "blog/media fallback fetcher (rss)", used_fallback: candidate !== source.url };
      } catch {}
    }
    const htmlResult = await fetchWebsiteList(source);
    return { ...htmlResult, fetcher: "blog/media fallback fetcher (html)", used_fallback: true };
  }

  const sourceFetcherRegistry = {
    rss: fetchRssFeed,
    json: fetchJsonFeed,
    website: fetchWebsiteList,
    blog_media: fetchBlogMediaList
  };

  async function runSourceWithRetries(source, executor) {
    let lastError = null;
    for (let attempt = 1; attempt <= SOURCE_RETRY_COUNT; attempt += 1) {
      try {
        const result = await executor();
        return { ...result, retries: attempt - 1 };
      } catch (error) {
        lastError = error;
        if (attempt >= SOURCE_RETRY_COUNT) break;
      }
    }
    throw lastError;
  }

  function evaluateSourceHealth(diagnostic, itemCount, hadFallback) {
    if (!diagnostic || diagnostic.error_type) return "failed";
    if ((diagnostic.response_time_ms || 0) > 9000 || hadFallback || itemCount <= 1) return "unstable";
    return "healthy";
  }

  function mergeStatusWithPrevious(source, base, previous) {
    const failCount = base.ok ? 0 : Number(previous?.fail_count || 0) + 1;
    return {
      ...base,
      id: source.id,
      label: source.label,
      url: source.url,
      type: source.type,
      category: source.category,
      company: source.company,
      region: source.region,
      priority: source.priority,
      last_success_at: base.ok ? new Date().toISOString() : (previous?.last_success_at || ""),
      fail_count: failCount
    };
  }

  function logSourceDiagnostic(status) {
    console.groupCollapsed(`[source] ${status.label}`);
    console.log({
      source: status.label,
      fetcher: status.fetcher,
      health: status.health,
      ok: status.ok,
      count: status.count,
      status_code: status.status_code,
      final_url: status.final_url,
      content_type: status.content_type,
      response_time_ms: status.response_time_ms,
      error_type: status.error_type,
      error_message: status.error_message,
      retries: status.retries,
      fail_count: status.fail_count
    });
    console.groupEnd();
  }

  async function fetchSourceItems(source) {
    const key = getSourceFetcherKey(source);
    const fetcher = sourceFetcherRegistry[key] || sourceFetcherRegistry.website;
    return fetcher(source);
  }

  async function fetchSingleSourceDetailed(source, mode) {
    const diagnosticSeed = createSourceDiagnostic(source, { fetch_mode: mode || "full" });
    if (mode === "health") {
      try {
        const transport = await fetchSourceResponse(source.url, getSourceFetcherKey(source) === "rss" ? "rss" : "html");
        const health = transport.diagnostic.response_time_ms > 9000 ? "unstable" : "healthy";
        return {
          status: {
            ...diagnosticSeed,
            ok: true,
            health,
            health_label: health,
            final_url: transport.diagnostic.final_url,
            status_code: transport.diagnostic.status_code,
            content_type: transport.diagnostic.content_type,
            response_time_ms: transport.diagnostic.response_time_ms,
            fetcher: "health check",
            error_type: "",
            error_message: ""
          },
          items: []
        };
      } catch (error) {
        const normalized = normalizeSourceError(error, "connect", error.diagnostic || {});
        return {
          status: {
            ...diagnosticSeed,
            ok: false,
            health: "failed",
            health_label: "failed",
            final_url: error?.diagnostic?.final_url || source.url,
            status_code: error?.diagnostic?.status_code || "",
            content_type: error?.diagnostic?.content_type || "",
            response_time_ms: error?.diagnostic?.response_time_ms || 0,
            fetcher: "health check",
            error_type: error.error_type || normalized.error_type,
            error_message: normalized.error_message
          },
          items: []
        };
      }
    }

    try {
      const result = await runSourceWithRetries(source, () => fetchSourceItems(source));
      const health = evaluateSourceHealth(result.diagnostic, result.items.length, result.used_fallback);
      return {
        items: result.items,
        status: {
          ...diagnosticSeed,
          ok: true,
          count: result.items.length,
          health,
          health_label: health,
          final_url: result.diagnostic.final_url,
          status_code: result.diagnostic.status_code,
          content_type: result.diagnostic.content_type,
          response_time_ms: result.diagnostic.response_time_ms,
          fetcher: result.fetcher,
          retries: result.retries || 0,
          used_fallback: !!result.used_fallback,
          error_type: "",
          error_message: ""
        }
      };
    } catch (error) {
      const normalized = normalizeSourceError(error, "connect", error.diagnostic || {});
      return {
        items: [],
        status: {
          ...diagnosticSeed,
          ok: false,
          health: "failed",
          health_label: "failed",
          final_url: error?.diagnostic?.final_url || source.url,
          status_code: error?.diagnostic?.status_code || "",
          content_type: error?.diagnostic?.content_type || "",
          response_time_ms: error?.diagnostic?.response_time_ms || 0,
          fetcher: getSourceFetcherKey(source),
          retries: SOURCE_RETRY_COUNT - 1,
          error_type: error.error_type || normalized.error_type,
          error_message: normalized.error_message
        }
      };
    }
  }

  async function mapWithConcurrency(list, limit, mapper) {
    const results = new Array(list.length);
    let cursor = 0;
    const workers = Array.from({ length: Math.min(limit, list.length) }, async () => {
      while (cursor < list.length) {
        const currentIndex = cursor;
        cursor += 1;
        results[currentIndex] = await mapper(list[currentIndex], currentIndex);
      }
    });
    await Promise.all(workers);
    return results;
  }

  async function testSource(sourceId, options) {
    const source = loadSources().find((item) => item.id === sourceId);
    if (!source) throw new Error("未找到该来源");
    const previous = loadStatuses().find((item) => item.id === source.id || item.label === source.label);
    const result = await fetchSingleSourceDetailed(source, options?.mode || "full");
    const status = mergeStatusWithPrevious(source, {
      ...result.status,
      health_label: getStatusLabelFromDiagnostic(result.status)
    }, previous);
    const currentStatuses = loadStatuses().filter((item) => (item.id || item.label) !== source.id && item.label !== source.label);
    currentStatuses.push(status);
    localStorage.setItem(STORAGE_KEYS.sourceStatus, JSON.stringify(currentStatuses));
    if (status.ok && result.items.length) {
      const merged = dedupeItems(result.items.concat(loadItems()).concat(seedItems));
      saveItems(merged);
      localStorage.setItem(STORAGE_KEYS.refresh, new Date().toISOString());
    }
    logSourceDiagnostic(status);
    return { status, items: result.items };
  }

  async function batchHealthCheck(onState) {
    const sources = loadSources().filter((source) => source.enabled !== false);
    const previousMap = new Map(loadStatuses().map((item) => [item.id || item.label, item]));
    if (typeof onState === "function") onState({ phase: "start", sources, mode: "health" });
    const statuses = await mapWithConcurrency(sources, SOURCE_CONCURRENCY, async (source) => {
      const result = await fetchSingleSourceDetailed(source, "health");
      const status = mergeStatusWithPrevious(source, {
        ...result.status,
        health_label: getStatusLabelFromDiagnostic(result.status)
      }, previousMap.get(source.id) || previousMap.get(source.label));
      logSourceDiagnostic(status);
      if (typeof onState === "function") onState({ phase: "progress", mode: "health", status });
      return status;
    });
    localStorage.setItem(STORAGE_KEYS.sourceStatus, JSON.stringify(statuses));
    localStorage.setItem(STORAGE_KEYS.refresh, new Date().toISOString());
    if (typeof onState === "function") onState({ phase: "done", mode: "health", statuses });
    return { statuses };
  }

  async function refreshSources(onState, options) {
    const sources = loadSources().filter((source) => source.enabled !== false);
    const previousMap = new Map(loadStatuses().map((item) => [item.id || item.label, item]));
    const fetchedItems = [];

    if (typeof onState === "function") onState({ phase: "start", sources, mode: "full" });

    const results = await mapWithConcurrency(sources, SOURCE_CONCURRENCY, async (source) => {
      const result = await fetchSingleSourceDetailed(source, "full");
      const status = mergeStatusWithPrevious(source, {
        ...result.status,
        health_label: getStatusLabelFromDiagnostic(result.status)
      }, previousMap.get(source.id) || previousMap.get(source.label));
      logSourceDiagnostic(status);
      if (typeof onState === "function") onState({ phase: "progress", mode: "full", status });
      return { status, items: result.items };
    });

    const statuses = results.map((entry) => entry.status);
    results.forEach((entry) => {
      if (entry.status.ok && entry.items.length) fetchedItems.push(...entry.items);
    });

    const successCount = statuses.filter((status) => status.ok && status.count > 0).length;
    const merged = dedupeItems(successCount ? fetchedItems.concat(seedItems) : seedItems);
    saveItems(merged);
    localStorage.setItem(STORAGE_KEYS.sourceStatus, JSON.stringify(statuses));
    localStorage.setItem(STORAGE_KEYS.refresh, new Date().toISOString());
    if (typeof onState === "function") onState({ phase: "done", mode: "full", statuses, items: merged, successCount, options: options || {} });
    return { statuses, items: merged, successCount };
  }

  async function generateOpenAISummary(payload) {
    const key = payload.apiKey.trim();
    const model = payload.model.trim() || "gpt-4.1-mini";
    const temperature = Number(payload.temperature || 0.3);
    const count = Number(payload.count || 8);
    const dataset = payload.items.slice(0, count);
    if (!key) throw new Error("请输入 OpenAI API Key");
    if (!dataset.length) throw new Error("当前筛选结果为空");
    localStorage.setItem(STORAGE_KEYS.apiKey, key);
    localStorage.setItem(STORAGE_KEYS.model, model);
    const prompt = [
      "你是一名 AI 行业分析师，请基于以下近14天动态生成中文研究摘要。",
      "输出格式：1）事实概览；2）趋势判断；3）给产品经理/战略研究人员的建议。",
      "风格：专业、结构化、适合投资研究或战略例会使用，不要逐条复述。",
      JSON.stringify(dataset, null, 2)
    ].join("\n");
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`
      },
      body: JSON.stringify({
        model,
        temperature,
        input: prompt
      })
    });
    if (!response.ok) throw new Error(`OpenAI 请求失败：${response.status}`);
    const json = await response.json();
    return json.output_text
      || json.output?.map((item) => item?.content?.map((part) => part.text || "").join("")).join("\n")
      || "没有拿到可展示的摘要内容。";
  }

  window.AIRadar = {
    STORAGE_KEYS,
    defaultSources,
    loadItems,
    loadSources,
    loadStatuses,
    saveSources,
    saveItems,
    refreshSources,
    batchHealthCheck,
    testSource,
    generateOpenAISummary,
    getFilteredItems,
    getFilteredTrendDataByWindow,
    getFilteredApiSignals,
    getFilteredApiSignalsByWindow,
    getItemEvidence,
    buildAnalysisSnapshot,
    buildTrendDecisionSnapshot,
    buildApiWorkbenchSnapshot,
    calculateDeveloperCapabilityDistribution,
    calculatePlatformProfiles,
    calculatePlatformComparisonTable,
    calculateThemeMigration,
    calculateCompanyPatterns,
    calculateActionBreakdown,
    calculateApiCapabilityThemes,
    calculateApiCompanyPatterns,
    calculateApiActionBreakdown,
    calculateApiEvidenceCards,
    calculateEvidenceFreshness,
    calculateEvidenceCards,
    isValidEvidenceTitle,
    cleanEvidenceTitle,
    cleanEvidenceSummary,
    normalizeEvidenceKey,
    dedupeEvidenceItems,
    getEvidenceFallbackTitle,
    generateEvidenceJudgement,
    generateCapabilityInterpretation,
    generateApiFactDescriptions,
    generateRoleAdvice,
    generateCoreTrendJudgement,
    generateApiRoleAdvice,
    generateTrackingSuggestions,
    generateApiWorkbenchSummary,
    refreshApiWorkbenchSources,
    simulateAutoRefresh,
    getRefreshFrequencyState,
    getStatusLabelFromDiagnostic,
    buildRecentDateRange,
    formatDateTime,
    normalizeItem,
    dedupeItems,
    escapeHtml
  };
})();
