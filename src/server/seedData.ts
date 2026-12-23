import type {
  BlogPost,
  FaqItem,
  PricingPackage,
  ProjectItem,
  ServiceItem,
  SiteSettings,
} from '../shared/types.ts';

export const DEFAULT_SETTINGS: SiteSettings = {
  agencyName: 'YouthVerse',
  tagline: 'Technology & Digital Solutions',
  email: 'hello@youthverse.digital',
  phone: '+1 (555) 014-8920',
  whatsappNumber: '15550148920',
  address: 'Digital-First Studio · Serving Global Clients',
  heroHeadline: 'Stay Ahead of the Curve with Future-Ready Digital Solutions.',
  heroSubheadline:
    'We help ambitious businesses build, grow, and transform their digital presence through innovative technology, creative marketing, and powerful digital strategies.',
  socialLinks: {
    linkedin: 'https://linkedin.com',
    instagram: 'https://instagram.com',
    x: 'https://x.com',
    github: 'https://github.com',
  },
  analyticsId: '',
  verifiedStats: {
    projectsCompleted: 0,
    happyClients: 0,
    websitesDeveloped: 0,
    digitalCampaigns: 0,
    lastUpdated: new Date().toISOString().slice(0, 10),
  },
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'srv-web-dev',
    slug: 'web-development',
    index: '01',
    title: 'Web Development',
    shortDescription:
      'High-speed marketing sites, custom web applications, and scalable e-commerce storefronts engineered for reliability.',
    description:
      'We design and engineer fast, accessible, responsive websites and full-stack web applications using modern TypeScript frameworks. Every build prioritizes Core Web Vitals, clean semantic markup, maintainable component architecture, and seamless CMS or API integrations.',
    category: 'Engineering',
    icon: 'Code2',
    startingFrom: 'Custom Scope',
    timeline: '3–8 Weeks',
    deliverables: [
      'Responsive React, Next.js, or headless storefront architecture',
      'Core Web Vitals and technical accessibility baseline',
      'API integrations, analytics instrumentation, and lead capture flows',
      'Staging environment, QA testing, and production deployment handover',
    ],
    outcomes: [
      'Fast page loads across desktop, tablet, and mobile devices',
      'Clean codebase structured for ongoing team iteration',
      'Search-friendly HTML hierarchy and structured schema markup',
    ],
    process: [
      { step: 'Discovery & Architecture', detail: 'Audit requirements, sitemap structure, and integration endpoints.' },
      { step: 'UI Engineering', detail: 'Build responsive layouts with strict design tokens and component reuse.' },
      { step: 'Backend & QA', detail: 'Wire forms, databases, API routes, security validation, and cross-browser tests.' },
      { step: 'Launch & Handover', detail: 'Deploy to production with monitoring readiness and team documentation.' },
    ],
    faqs: [
      {
        question: 'Can you redesign an existing website without losing search rankings?',
        answer: 'Yes. We map URL redirects, preserve high-performing content hierarchy, and validate canonical tags before launch.',
      },
      {
        question: 'Will our team be able to update content after launch?',
        answer: 'Yes. We include structured CMS management or an integrated admin panel tailored to your editorial workflow.',
      },
    ],
    featured: true,
  },
  {
    id: 'srv-digital-marketing',
    slug: 'digital-marketing',
    index: '02',
    title: 'Digital Marketing',
    shortDescription:
      'Full-funnel acquisition strategies uniting content, search, paid media, and conversion tracking under one plan.',
    description:
      'Our digital marketing programs align channel selection, messaging, landing pages, and attribution around measurable business goals. Instead of disconnected campaigns, we coordinate SEO, paid search, paid social, and email capture so every touchpoint compounds.',
    category: 'Marketing',
    icon: 'TrendingUp',
    startingFrom: 'Monthly Retainer',
    timeline: 'Ongoing (90-Day Cycles)',
    deliverables: [
      'Audience segmentation and channel mix roadmap',
      'Landing page conversion audits and copy recommendations',
      'GA4 / Search Console event tracking and reporting templates',
      'Monthly strategy reviews with prioritized test backlogs',
    ],
    outcomes: [
      'Clear visibility into which channels generate qualified enquiries',
      'Consistent message hierarchy across ads, web, and social',
      'Structured experimentation instead of guesswork media spend',
    ],
    process: [
      { step: 'Baseline Audit', detail: 'Review existing traffic sources, conversion funnels, and tracking accuracy.' },
      { step: 'Channel Strategy', detail: 'Prioritize search, social, content, and remarketing investments.' },
      { step: 'Execution Sprints', detail: 'Launch creatives, landing variants, and content assets on a steady cadence.' },
      { step: 'Measure & Refine', detail: 'Track cost per enquiry, pipeline quality, and iterate every cycle.' },
    ],
    faqs: [
      {
        question: 'How soon do digital marketing programs show traction?',
        answer: 'Paid acquisition can generate initial test data within weeks; organic search and content compounding typically mature over 3–6 months.',
      },
    ],
    featured: true,
  },
  {
    id: 'srv-seo',
    slug: 'seo-optimization',
    index: '03',
    title: 'SEO Optimization',
    shortDescription:
      'Technical SEO audits, search architecture, on-page optimization, and editorial content plans built for organic reach.',
    description:
      'We build durable organic visibility by fixing crawlability and indexing bottlenecks first, structuring pages around real buyer intent, implementing rich schema markup, and producing helpful editorial briefs that earn long-term authority.',
    category: 'Marketing',
    icon: 'Search',
    startingFrom: 'Monthly Retainer',
    timeline: 'Ongoing (3–6+ Months)',
    deliverables: [
      'Comprehensive technical SEO and Core Web Vitals audit',
      'Keyword intent mapping and URL taxonomy blueprint',
      'On-page metadata, internal linking, and JSON-LD structured data',
      'XML sitemap, robots.txt hygiene, and monthly rank/traffic reporting',
    ],
    outcomes: [
      'Clean crawl budgets and properly indexed priority service pages',
      'Structured rich-snippet readiness across search engines',
      'Compounding non-paid discovery aligned to customer queries',
    ],
    process: [
      { step: 'Technical Diagnostics', detail: 'Identify crawl errors, speed bottlenecks, duplicate URLs, and schema gaps.' },
      { step: 'Intent Mapping', detail: 'Organize target queries across commercial, local, and informational pages.' },
      { step: 'On-Page & Content', detail: 'Optimize titles, headings, internal links, and editorial briefs.' },
      { step: 'Authority & Review', detail: 'Monitor Search Console impressions, CTR, and refine quarterly.' },
    ],
    faqs: [
      {
        question: 'Do you guarantee number-one Google rankings?',
        answer: 'No ethical agency can guarantee specific algorithm positions. We focus on technical excellence, verified intent mapping, and transparent progress reporting.',
      },
    ],
    featured: true,
  },
  {
    id: 'srv-social-media',
    slug: 'social-media-marketing',
    index: '04',
    title: 'Social Media Marketing',
    shortDescription:
      'Channel-native creative calendars, short-form storytelling, community engagement, and editorial art direction.',
    description:
      'Turn social profiles into coherent brand touchpoints that earn trust before a prospect ever clicks your website. We plan content pillars, produce clean visual templates, manage publishing cadence, and evaluate audience resonance across LinkedIn, Instagram, and X.',
    category: 'Marketing',
    icon: 'Share2',
    startingFrom: 'Monthly Retainer',
    timeline: 'Monthly Sprints',
    deliverables: [
      'Brand voice and platform-specific content pillar guide',
      'Monthly content calendar with copywriting and visual direction',
      'Carousel, story, and short-form video script frameworks',
      'Audience engagement summary and monthly iteration brief',
    ],
    outcomes: [
      'Consistent, recognizable brand presence across active channels',
      'Structured editorial rhythm without last-minute posting scrambles',
      'Creative assets aligned with launch calendars and campaigns',
    ],
    process: [
      { step: 'Channel Audit', detail: 'Assess profile clarity, visual cohesion, and audience engagement patterns.' },
      { step: 'Content Pillars', detail: 'Define educational, proof, culture, and product storytelling themes.' },
      { step: 'Design & Scheduling', detail: 'Produce cohesive graphics and copy for approval prior to publishing.' },
      { step: 'Insights Loop', detail: 'Double down on formats that drive saves, shares, and qualified clicks.' },
    ],
    faqs: [
      {
        question: 'Which platforms do you support?',
        answer: 'We focus primarily on LinkedIn, Instagram, Facebook, and X, selecting channels based on where your buyers actually spend time.',
      },
    ],
    featured: true,
  },
  {
    id: 'srv-paid-ads',
    slug: 'google-meta-advertising',
    index: '05',
    title: 'Google Ads & Meta Ads',
    shortDescription:
      'Targeted paid search and paid social campaigns with disciplined testing, tracking hygiene, and clear spend reporting.',
    description:
      'We structure Google Search, Display, and Meta (Instagram/Facebook) campaigns with clean account taxonomy, server/pixel conversion tracking, focused landing pages, and disciplined budget pacing so ad spend always maps to real enquiries.',
    category: 'Growth',
    icon: 'Target',
    startingFrom: 'Management Fee + Ad Spend',
    timeline: 'Monthly Management',
    deliverables: [
      'Google Ads & Meta Ads account setup or restructuring',
      'Search keyword clusters, negative keyword lists, and audience builds',
      'Ad copy variations and creative testing matrices',
      'Conversion tracking setup and transparent spend/lead reporting',
    ],
    outcomes: [
      'Tighter keyword relevance and reduced wasted ad impressions',
      'Dedicated creative iterations mapped to funnel stages',
      'Direct accountability linking campaign spend to enquiry volume',
    ],
    process: [
      { step: 'Tracking & Readiness', detail: 'Verify conversion events, UTM tagging, and destination page speed.' },
      { step: 'Campaign Architecture', detail: 'Build clean ad sets segmented by intent, geography, and offer.' },
      { step: 'Launch & Test', detail: 'Run structured headline, visual, and audience experiments.' },
      { step: 'Optimize & Scale', detail: 'Reallocate budget toward high-intent converting segments.' },
    ],
    faqs: [
      {
        question: 'Is ad spend included in the management package?',
        answer: 'No. Ad spend is paid directly to Google or Meta from your own billing account for full transparency and ownership.',
      },
    ],
    featured: true,
  },
  {
    id: 'srv-ui-ux',
    slug: 'ui-ux-design',
    index: '06',
    title: 'UI/UX Design',
    shortDescription:
      'User research, wireframing, interactive prototypes, and cohesive design systems built for clarity and conversion.',
    description:
      'Every product and website starts with clear information architecture. We map customer journeys, prototype key interactions, establish accessible color and typographic tokens, and hand off developer-ready Figma systems that remove guesswork.',
    category: 'Design',
    icon: 'Layers',
    startingFrom: 'Custom Scope',
    timeline: '2–6 Weeks',
    deliverables: [
      'User flows, sitemap hierarchy, and low-fidelity wireframes',
      'High-fidelity responsive interface designs for desktop and mobile',
      'Interactive clickable prototypes for stakeholder testing',
      'Reusable component tokens, typography, and spacing documentation',
    ],
    outcomes: [
      'Reduced friction across onboarding, checkout, and enquiry flows',
      'WCAG-aware contrast, legibility, and touch-target consistency',
      'Faster engineering handoff with fewer visual revision cycles',
    ],
    process: [
      { step: 'Journey Mapping', detail: 'Understand user goals, objections, and core task flows.' },
      { step: 'Wireframing', detail: 'Validate layout structure and hierarchy before visual styling.' },
      { step: 'Visual System', detail: 'Apply brand palette, typography, elevation, and responsive grids.' },
      { step: 'Prototype & Handoff', detail: 'Deliver annotated specs and interactive states ready for code.' },
    ],
    faqs: [
      {
        question: 'Do we receive source design files?',
        answer: 'Yes. Upon project completion, your team receives full ownership of all source design files and component libraries.',
      },
    ],
    featured: true,
  },
  {
    id: 'srv-branding',
    slug: 'branding-creative-design',
    index: '07',
    title: 'Branding & Graphics',
    shortDescription:
      'Distinctive visual identities, logo systems, pitch decks, and brand guidelines designed to stand out cleanly.',
    description:
      'We craft enduring brand systems that hold up equally well on a favicon, a keynote deck, and a flagship website. From positioning and typography pairing to color architecture and campaign graphics, every asset works as a cohesive family.',
    category: 'Design',
    icon: 'Palette',
    startingFrom: 'Custom Scope',
    timeline: '2–5 Weeks',
    deliverables: [
      'Primary wordmark, icon mark, and responsive logo lockups',
      'Curated color palette, typography pairing, and layout grid system',
      'Comprehensive PDF/digital brand guidelines book',
      'Social templates, pitch deck master slides, and collateral graphics',
    ],
    outcomes: [
      'Immediate visual credibility across investor, client, and web channels',
      'Repeatable graphic rules any internal teammate can apply',
      'Cohesive positioning that avoids generic template aesthetics',
    ],
    process: [
      { step: 'Brand Positioning', detail: 'Clarify audience, voice, tone, and visual territory.' },
      { step: 'Identity Concepts', detail: 'Explore distinctive wordmark, symbol, and palette directions.' },
      { step: 'System Expansion', detail: 'Apply the chosen identity across web, print, and social templates.' },
      { step: 'Guidelines Handover', detail: 'Package final SVG/PNG/PDF masters and clear usage documentation.' },
    ],
    faqs: [
      {
        question: 'Can you refresh an existing logo instead of starting over?',
        answer: 'Yes. Brand evolution engagements modernize typography, color contrast, and digital scalability while keeping equity intact.',
      },
    ],
    featured: true,
  },
  {
    id: 'srv-growth',
    slug: 'business-growth-solutions',
    index: '08',
    title: 'Business Growth Solutions',
    shortDescription:
      'CRM workflows, lead-capture automation, analytics dashboards, and digital transformation consulting.',
    description:
      'Beyond marketing and design, we help growing teams eliminate manual bottlenecks. We connect enquiry forms to structured pipelines, automate follow-up handoffs, integrate client portals, and deploy AI-assisted enquiry routing where practical.',
    category: 'Growth',
    icon: 'Rocket',
    startingFrom: 'Custom Scope',
    timeline: '3–10 Weeks',
    deliverables: [
      'Lead pipeline design and CRM workflow integration',
      'Automated intake routing, WhatsApp handoff, and notification triggers',
      'Custom client portal or internal admin dashboard implementation',
      'Executive KPI framing and operational handover documentation',
    ],
    outcomes: [
      'Faster response times on incoming enquiries and quote requests',
      'Centralized project and lead visibility across stakeholders',
      'Scalable digital operations prepared for higher inquiry volume',
    ],
    process: [
      { step: 'Workflow Mapping', detail: 'Pinpoint manual bottlenecks across sales, onboarding, and delivery.' },
      { step: 'System Blueprint', detail: 'Select minimal, maintainable tools and integration touchpoints.' },
      { step: 'Implementation', detail: 'Build forms, dashboards, automations, and AI assistants cleanly.' },
      { step: 'Enablement', detail: 'Train your team and establish clear operating procedures.' },
    ],
    faqs: [
      {
        question: 'Do you build custom AI assistants for business websites?',
        answer: 'Yes. We design grounded, brand-aligned chat assistants connected to your real services, pricing, and FAQs.',
      },
    ],
    featured: true,
  },
  {
    id: 'srv-maintenance',
    slug: 'website-maintenance',
    index: '09',
    title: 'Website Maintenance',
    shortDescription:
      'Ongoing updates, security checks, dependency upgrades, backups, and performance tuning for live sites.',
    description:
      'A high-performing website requires consistent care after launch. Our maintenance retainers cover routine framework and security updates, uptime readiness, broken-link sweeps, landing page edits, and technical support whenever your team needs a quick change.',
    category: 'Engineering',
    icon: 'ShieldCheck',
    startingFrom: 'Monthly Care Plan',
    timeline: 'Ongoing',
    deliverables: [
      'Scheduled framework, dependency, and security patch reviews',
      'Backup verification and incident recovery readiness',
      'Routine content updates, banner swaps, and minor layout enhancements',
      'Periodic performance and Core Web Vitals checks',
    ],
    outcomes: [
      'Peace of mind that production pages remain current and responsive',
      'Predictable turnaround for marketing team page updates',
      'Proactive catch of technical regressions before visitors notice',
    ],
    process: [
      { step: 'Site Audit & Onboarding', detail: 'Document hosting setup, repositories, domains, and priority pages.' },
      { step: 'Care Cadence', detail: 'Establish monthly update windows and backup checks.' },
      { step: 'Request Handling', detail: 'Submit edits directly through the YouthVerse Client Portal.' },
      { step: 'Health Summary', detail: 'Receive concise monthly notes on completed updates and recommendations.' },
    ],
    faqs: [
      {
        question: 'Can you maintain a website built by another team?',
        answer: 'Yes. We begin with a short codebase and hosting review to confirm maintainability and establish safe deployment practices.',
      },
    ],
    featured: false,
  },
];

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'prj-commerce-blueprint',
    slug: 'modular-saas-web-platform-blueprint',
    title: 'Modular SaaS & Commerce Platform',
    category: 'Web Development',
    summary:
      'Reference web architecture combining editorial product storytelling, responsive storefront routing, and an integrated lead pipeline.',
    challenge:
      'Growing digital businesses often juggle disconnected landing pages, slow templates, and manual enquiry spreadsheets.',
    approach:
      'We architected a unified React + TypeScript frontend paired with a lightweight Express API, clean component tokens, dynamic sitemap generation, and fast client-side navigation.',
    deliverables: [
      'Responsive multi-page marketing architecture',
      'Server-side API validation & lead routing',
      'Structured SEO metadata & JSON-LD schema',
      'Admin content & lead management console',
    ],
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Express'],
    imageUrl: '/src/assets/images/service_web_platform_1798030013415.jpg',
    visualVariant: 'photo',
    isBlueprint: true,
    published: true,
    year: '2026',
  },
  {
    id: 'prj-brand-system-blueprint',
    slug: 'minimalist-corporate-identity-system',
    title: 'Minimalist Corporate Identity System',
    category: 'Branding',
    summary:
      'Editorial visual identity blueprint built around stark neutral surfaces, high-contrast typography, and disciplined single-accent restraint.',
    challenge:
      'Technology startups frequently look interchangeable when relying on loud gradients and overcrowded icon sets.',
    approach:
      'Built a monochrome typographic system supported by travertine white surfaces, obsidian dark showcase blocks, lime accent triggers, and modular stationery & deck templates.',
    deliverables: [
      'Wordmark & responsive brand mark suite',
      'Typography scale & accessible color palette',
      'Digital & print stationery layout templates',
      'Reusable presentation deck framework',
    ],
    techStack: ['Design Systems', 'Typography', 'Print Specs', 'Figma'],
    imageUrl: '/src/assets/images/service_branding_identity_1798030015176.jpg',
    visualVariant: 'photo',
    isBlueprint: true,
    published: true,
    year: '2026',
  },
  {
    id: 'prj-growth-analytics-blueprint',
    slug: 'integrated-search-acquisition-framework',
    title: 'Integrated Search & Acquisition Framework',
    category: 'Digital Marketing',
    summary:
      'Full-funnel campaign and reporting architecture uniting technical SEO hygiene, paid search segmentation, and mobile conversion UX.',
    challenge:
      'Marketing teams struggle to tie search impressions and social ad clicks to qualified sales conversations.',
    approach:
      'Designed an end-to-end UTM and event-naming taxonomy, high-speed mobile landing templates, and clean executive reporting views tracking enquiry stages from click to proposal.',
    deliverables: [
      'GA4 & Search Console event mapping',
      'Paid search & paid social campaign structure',
      'Landing page wireframe & copy hierarchy',
      'Monthly channel test backlog template',
    ],
    techStack: ['Technical SEO', 'Google Ads', 'Meta Ads', 'Analytics'],
    imageUrl: '/src/assets/images/service_digital_marketing_1798030014385.jpg',
    visualVariant: 'photo',
    isBlueprint: true,
    published: true,
    year: '2026',
  },
  {
    id: 'prj-portal-ux-blueprint',
    slug: 'client-portal-workspace-design',
    title: 'Client Portal & Delivery Workspace',
    category: 'UI/UX Design',
    summary:
      'Self-service client workspace design pattern for tracking milestones, shared documents, notifications, and support requests.',
    challenge:
      'Project updates buried inside long email threads create friction for both agency producers and business stakeholders.',
    approach:
      'Crafted a clean, tabular status workspace with single-elevation cards, clear milestone progress bars, role-separated access, and structured document links.',
    deliverables: [
      'Role-based client & admin flows',
      'Milestone & deliverable tracker UI',
      'Support ticket submission & reply thread',
      'WCAG-aware accessible component specs',
    ],
    techStack: ['UI/UX', 'Information Architecture', 'React', 'Accessibility'],
    imageUrl: '/src/assets/images/service_uiux_workspace_1798030016249.jpg',
    visualVariant: 'photo',
    isBlueprint: true,
    published: true,
    year: '2026',
  },
  {
    id: 'prj-seo-architecture-blueprint',
    slug: 'multi-service-technical-seo-blueprint',
    title: 'Multi-Service Technical SEO Architecture',
    category: 'SEO',
    summary:
      'Structured URL taxonomy, canonical routing, dynamic XML sitemaps, and Schema.org playbook for service businesses.',
    challenge:
      'Service websites often bury core offerings inside single-page PDFs or generic tabs that search engines cannot index cleanly.',
    approach:
      'Separated every core offering into a dedicated, intent-mapped URL with unique title/meta tags, semantic H1–H3 hierarchy, internal cross-linking, and automated sitemap updates.',
    deliverables: [
      'Service URL taxonomy & canonical rules',
      'Automated robots.txt & sitemap.xml endpoints',
      'Organization, Service & FAQPage JSON-LD',
      'Editorial topic cluster roadmap',
    ],
    techStack: ['Technical SEO', 'JSON-LD', 'Core Web Vitals', 'Content Strategy'],
    imageUrl: '/src/assets/images/service_seo_architecture_1798030016161.jpg',
    visualVariant: 'photo',
    isBlueprint: true,
    published: true,
    year: '2026',
  },
];

export const DEFAULT_PACKAGES: PricingPackage[] = [
  {
    id: 'pkg-web-starter',
    name: 'Website Launch',
    serviceGroup: 'Website Development',
    audience: 'For startups & growing businesses',
    priceLabel: 'Starting at $1,800',
    billingCycle: 'one-time project',
    summary: 'A fast, mobile-first multi-page website built with custom visual design, SEO foundations, and enquiry capture.',
    features: [
      'Up to 6 custom responsive pages',
      'Brand-aligned UI/UX design & typography system',
      'On-page SEO metadata, sitemap & schema markup',
      'Validated contact form & WhatsApp quick link',
      '30-day post-launch support window',
    ],
    timeline: '3–5 weeks',
    recommended: true,
  },
  {
    id: 'pkg-seo-foundation',
    name: 'SEO Foundation',
    serviceGroup: 'SEO Services',
    audience: 'For brands building organic search',
    priceLabel: 'Starting at $750',
    billingCycle: 'per month',
    summary: 'Technical diagnostics, intent-based page optimization, and steady editorial guidance to strengthen organic discovery.',
    features: [
      'Full technical SEO & crawlability audit',
      'On-page optimization for priority service pages',
      'Structured data (JSON-LD) & internal linking plan',
      'Monthly editorial topic briefs (2–4 articles)',
      'Search Console performance & action summary',
    ],
    timeline: '90-day initial cycle',
    recommended: false,
  },
  {
    id: 'pkg-social-studio',
    name: 'Social Presence',
    serviceGroup: 'Social Media Marketing',
    audience: 'For teams scaling brand consistency',
    priceLabel: 'Starting at $850',
    billingCycle: 'per month',
    summary: 'Cohesive monthly content calendars, clean graphic design templates, and platform-native copywriting.',
    features: [
      '2 active channels (e.g., LinkedIn & Instagram)',
      '12 planned posts & carousel concepts per month',
      'Brand-consistent visual design & caption copy',
      'Editorial calendar approval via Client Portal',
      'Monthly audience & engagement summary',
    ],
    timeline: 'Monthly sprint',
    recommended: false,
  },
  {
    id: 'pkg-digital-growth',
    name: 'Growth Partner',
    serviceGroup: 'Digital Marketing',
    audience: 'For ambitious teams scaling demand',
    priceLabel: 'Starting at $1,600',
    billingCycle: 'per month + ad spend',
    summary: 'Integrated SEO, Google & Meta advertising management, landing page iteration, and monthly growth reviews.',
    features: [
      'Google Ads & Meta Ads campaign management',
      'Technical & on-page SEO maintenance',
      'Conversion-focused landing page recommendations',
      'Event tracking, UTM hygiene & lead dashboard',
      'Bi-weekly strategy calls & Client Portal tracking',
    ],
    timeline: 'Ongoing partnership',
    recommended: true,
  },
];

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: 'blg-seo-architecture',
    slug: 'building-clean-seo-architecture-for-service-websites',
    title: 'Building Clean SEO Architecture for Modern Service Websites',
    topic: 'SEO Strategies',
    excerpt:
      'Why dedicated service URLs, disciplined internal linking, and accurate structured data outperform bloated keyword-stuffed pages.',
    content: [
      'Search engines reward websites that make their expertise effortless to crawl, understand, and verify. Yet many growing businesses still squeeze six or seven core services onto a single cluttered landing page.',
      'A durable SEO foundation starts with clear URL hierarchy: one dedicated, cleanly written page per primary service, linked naturally from navigation, relevant case studies, and contextual articles.',
      'Pair each URL with a concise, unique title tag, a compelling meta description, semantic H1–H3 heading order, and valid Schema.org JSON-LD markup. Avoid duplicate copy across pages and keep canonical tags aligned to the preferred origin URL.',
      'Finally, prioritize technical speed and mobile usability. Fast-loading layouts, properly sized imagery, clean XML sitemaps, and tidy robots.txt files ensure search crawlers spend their time on pages that actually matter to your customers.',
    ],
    author: 'YouthVerse Editorial',
    publishedAt: '2026-12-10',
    readTime: '4 min read',
    imageUrl: '/src/assets/images/workflow_strategy_session_1798024098825.jpg',
    published: true,
  },
  {
    id: 'blg-web-performance',
    slug: 'why-core-web-vitals-shape-conversion-trust',
    title: 'Why Core Web Vitals Quietly Shape Brand Trust and Conversion',
    topic: 'Web Development',
    excerpt:
      'Fast rendering, stable layouts, and crisp mobile touch targets signal engineering maturity long before a visitor reads your copy.',
    content: [
      'Visitors form an impression of a digital business within seconds of opening a link. Sluggish hero media, jumping layouts, and laggy mobile menus quietly erode trust even when the underlying service is strong.',
      'Improving Core Web Vitals rarely requires exotic infrastructure. Start with properly proportioned imagery, minimal JavaScript dependencies, predictable font loading, and explicit aspect-ratio containers that eliminate layout shifts.',
      'On the interaction side, subtle compositor-only animations (transform and opacity) keep hover states and menus snappy while respecting users who prefer reduced motion.',
      'When your engineering and design systems respect performance budgets, both human visitors and search crawlers reward the experience.',
    ],
    author: 'YouthVerse Engineering',
    publishedAt: '2026-12-04',
    readTime: '5 min read',
    published: true,
  },
  {
    id: 'blg-full-funnel-marketing',
    slug: 'aligning-paid-ads-seo-and-landing-pages',
    title: 'Aligning Paid Ads, SEO, and Landing Pages Under One Funnel',
    topic: 'Digital Marketing',
    excerpt:
      'How small teams stop wasting ad budget by connecting campaign intent directly to focused destination pages and clear lead tracking.',
    content: [
      'Running Google Ads, Meta Ads, and organic SEO in separate silos leads to fragmented messaging and unclear attribution. A visitor who clicks a specific offer expects the landing page to echo that exact promise within the first viewport.',
      'Begin every campaign with a clean tracking sheet: consistent UTM naming, verified form submission events, and a fast path to contact or book a discovery call.',
      'Use paid search to validate high-intent phrasing and landing page conversion hypotheses quickly, then feed those learnings directly into your long-term SEO and content roadmap.',
      'Consistent messaging across every touchpoint makes marketing dollars work harder and gives leadership clearer numbers during monthly reviews.',
    ],
    author: 'YouthVerse Growth Desk',
    publishedAt: '2026-11-26',
    readTime: '4 min read',
    published: true,
  },
  {
    id: 'blg-practical-ai-ops',
    slug: 'practical-ai-assistants-for-business-websites',
    title: 'Practical AI Assistants for Business Websites: Where They Truly Help',
    topic: 'Technology Trends',
    excerpt:
      'Moving past novelty chatbots toward grounded digital assistants that accurately explain services, timelines, and project intake.',
    content: [
      'The most useful website assistants do not try to do everything. Instead, they answer real pre-sales questions accurately using your agency’s verified service catalog, pricing guidance, and FAQs.',
      'Grounding responses in server-managed data prevents hallucinated promises, keeps API keys securely off the browser, and gives prospective clients immediate answers outside normal office hours.',
      'Crucially, an assistant should complement — never replace — clear navigation and a straightforward human contact flow via email, enquiry form, or WhatsApp.',
    ],
    author: 'YouthVerse Studio',
    publishedAt: '2026-11-18',
    readTime: '4 min read',
    published: true,
  },
  {
    id: 'blg-client-portal-trust',
    slug: 'transparent-delivery-workflows-build-long-term-clients',
    title: 'How Transparent Delivery Workflows Build Long-Term Client Trust',
    topic: 'Business Growth',
    excerpt:
      'Replacing scattered email updates with shared milestones, clear document hubs, and predictable weekly checkpoints.',
    content: [
      'Great creative and engineering work can still feel stressful to clients when progress disappears between kickoff and launch day. Clear visibility transforms how stakeholders experience an agency partnership.',
      'Breaking engagements into visible phases — Discover, Strategize, Design, Develop, Launch, and Grow — sets shared expectations around feedback windows, deliverables, and ownership.',
      'A dedicated client portal centralizes milestones, key links, notifications, and support requests so every decision stays documented and easy to revisit months later.',
    ],
    author: 'YouthVerse Strategy',
    publishedAt: '2026-11-08',
    readTime: '3 min read',
    published: true,
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'General',
    question: 'What kind of businesses does YouthVerse partner with?',
    answer:
      'We partner with startups, service companies, D2C brands, and growing organizations looking for integrated web engineering, SEO, branding, paid acquisition, and digital growth systems.',
  },
  {
    id: 'faq-2',
    category: 'Process',
    question: 'How does your Discover-to-Grow workflow operate?',
    answer:
      'Every engagement follows six structured phases: Discover, Strategize, Design, Develop, Launch, and Grow. You receive clear milestones, review checkpoints, and direct progress visibility inside the Client Portal.',
  },
  {
    id: 'faq-3',
    category: 'Pricing',
    question: 'How do pricing and custom quotations work?',
    answer:
      'Our published packages outline transparent starting scopes for websites, SEO, social media, and integrated growth. Because every business has unique goals, we prepare tailored written proposals following a brief discovery call or quote request.',
  },
  {
    id: 'faq-4',
    category: 'Services',
    question: 'Can we engage YouthVerse for a single service first?',
    answer:
      'Yes. Many partners begin with a focused website build, technical SEO audit, or brand identity sprint before expanding into ongoing digital marketing or maintenance retainers.',
  },
  {
    id: 'faq-5',
    category: 'Services',
    question: 'Do we own our website code, brand assets, and ad accounts?',
    answer:
      'Yes. Upon final payment, clients retain full ownership of delivered website code, design files, brand assets, and direct billing access to Google and Meta advertising accounts.',
  },
  {
    id: 'faq-6',
    category: 'Portal',
    question: 'How do I access the YouthVerse Client Portal?',
    answer:
      'Register an account directly on the Client Portal page using your email address. Once signed in, you can track assigned projects, review milestones, share documents, and submit support tickets.',
  },
  {
    id: 'faq-7',
    category: 'General',
    question: 'Do you display verified statistics and genuine client reviews only?',
    answer:
      'Yes. We intentionally publish only verified agency totals and approved client submissions rather than fabricated counters or placeholder testimonials.',
  },
];
