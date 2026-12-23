import { ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { CapabilityMarquee, ScrollReveal } from '../components/MotionPrimitives';
import { ProjectVisual } from '../components/ProjectVisual';
import { ServiceIcon } from '../components/ServiceIcon';
import { apiRequest } from '../lib/api';
import { Link } from '../lib/router';
import { useSeo } from '../lib/seo';
import type { BootstrapPayload, ProjectCategory } from '../shared/types';
import { Bot, Sparkles } from 'lucide-react';
import { YouthVerseRobot } from '../components/YouthVerseRobot';
import servicesLimeBanner from '../assets/images/youthverse_services_lime_1798032214130.jpg';

interface HomePageProps {
  data: BootstrapPayload;
  onOpenQuote: (service?: string, type?: 'Project Enquiry' | 'Custom Quote') => void;
}

const WORKFLOW_STEPS = [
  {
    key: 'discover',
    num: '01',
    title: 'Discover',
    summary: 'Audit your current digital presence, audience intent, technical foundation, and business objectives.',
    outputs: ['Stakeholder brief', 'Site & channel audit', 'Goal alignment matrix'],
  },
  {
    key: 'strategize',
    num: '02',
    title: 'Strategize',
    summary: 'Translate research into a sequenced roadmap covering architecture, messaging, SEO, and paid media.',
    outputs: ['Sitemap & URL taxonomy', 'Channel priority plan', 'Milestone schedule'],
  },
  {
    key: 'design',
    num: '03',
    title: 'Design',
    summary: 'Craft clean, responsive interfaces, brand systems, and conversion-oriented user journeys.',
    outputs: ['Interactive wireframes', 'Design system tokens', 'Approved UI prototypes'],
  },
  {
    key: 'develop',
    num: '04',
    title: 'Develop',
    summary: 'Engineer fast, accessible codebases with clean API routes, validation, analytics, and schema markup.',
    outputs: ['Staging build', 'Forms & CMS wiring', 'QA & Core Web Vitals pass'],
  },
  {
    key: 'launch',
    num: '05',
    title: 'Launch',
    summary: 'Deploy smoothly with canonical URL checks, sitemaps, redirect maps, and team handover documentation.',
    outputs: ['Production cutover', 'Indexing verification', 'Client Portal access'],
  },
  {
    key: 'grow',
    num: '06',
    title: 'Grow',
    summary: 'Run disciplined SEO, content, paid acquisition, and maintenance cycles informed by real enquiry data.',
    outputs: ['Campaign iteration', 'Monthly reporting', 'Ongoing site care'],
  },
];

const WHY_CHOOSE = [
  {
    index: '01',
    title: 'Creative & Technical Expertise',
    desc: 'Design directors and full-stack engineers collaborate on every project so visual craft and performance move together.',
  },
  {
    index: '02',
    title: 'Data-Driven Strategies',
    desc: 'Every recommendation ties back to search intent, conversion clarity, and verifiable tracking rather than vanity trends.',
  },
  {
    index: '03',
    title: 'Client-Focused Approach',
    desc: 'Scopes are tailored around your actual stage, internal bandwidth, and commercial priorities without bloated retainers.',
  },
  {
    index: '04',
    title: 'Transparent Communication',
    desc: 'Shared milestones, clear document hubs, and direct status tracking inside the YouthVerse Client Portal.',
  },
  {
    index: '05',
    title: 'Scalable Digital Solutions',
    desc: 'Clean TypeScript architecture, reusable design systems, and modular SEO structures ready to expand as you grow.',
  },
  {
    index: '06',
    title: 'Dedicated Support',
    desc: 'Structured post-launch maintenance, responsive support tickets, and direct human contact via email or WhatsApp.',
  },
];

const PROJECT_FILTERS: Array<'All Work' | ProjectCategory> = [
  'All Work',
  'Web Development',
  'UI/UX Design',
  'Digital Marketing',
  'SEO',
  'Branding',
];

export const HomePage: React.FC<HomePageProps> = ({ data, onOpenQuote }) => {
  const { settings, services, projects, packages, blogPosts, testimonials, faqs, liveCounts } = data;
  useSeo({
    title: 'YouthVerse – Technology & Digital Solutions',
    description:
      'Stay ahead with future-ready web development, SEO, digital marketing, UI/UX design, branding, and business growth solutions from YouthVerse.',
    path: '/',
  });

  const [activePhase, setActivePhase] = useState(0);
  const [projectFilter, setProjectFilter] = useState<'All Work' | ProjectCategory>('All Work');
  const [openFaqId, setOpenFaqId] = useState<string>(faqs[0]?.id || '');
  const [slideIdx, setSlideIdx] = useState(0);
  const [heroVisualMode, setHeroVisualMode] = useState<'banner' | 'robot'>('banner');

  // Genuine client review submission form state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revName, setRevName] = useState('');
  const [revRole, setRevRole] = useState('');
  const [revCompany, setRevCompany] = useState('');
  const [revService, setRevService] = useState('Web Development');
  const [revQuote, setRevQuote] = useState('');
  const [revBusy, setRevBusy] = useState(false);
  const [revMsg, setRevMsg] = useState('');
  const [revErr, setRevErr] = useState('');

  const featuredServices = useMemo(() => services.filter((s) => s.featured).slice(0, 8), [services]);

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'All Work') return projects;
    return projects.filter((p) => p.category === projectFilter);
  }, [projects, projectFilter]);

  const currentPhase = WORKFLOW_STEPS[activePhase] ?? WORKFLOW_STEPS[0];
  const hasVerifiedStats =
    settings.verifiedStats.projectsCompleted > 0 ||
    settings.verifiedStats.happyClients > 0 ||
    settings.verifiedStats.websitesDeveloped > 0 ||
    settings.verifiedStats.digitalCampaigns > 0;

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevErr('');
    setRevMsg('');
    setRevBusy(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/testimonials/submit', {
        method: 'POST',
        body: JSON.stringify({
          name: revName,
          role: revRole,
          company: revCompany,
          service: revService,
          quote: revQuote,
        }),
      });
      setRevMsg(res.message);
      setRevName('');
      setRevRole('');
      setRevCompany('');
      setRevQuote('');
    } catch (err: unknown) {
      setRevErr(err instanceof Error ? err.message : 'Unable to submit feedback.');
    } finally {
      setRevBusy(false);
    }
  };

  return (
    <div className="bg-[#F5F5F3]">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden mx-auto max-w-[1280px] px-5 pb-16 pt-10 sm:px-8 lg:pb-24 lg:pt-14">
        <div className="grid items-stretch gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
          <div className="flex flex-col justify-between py-2 lg:py-6">
            <div>
              <p className="yv-hero-in text-[13px] font-medium text-[#777777]">
                {settings.agencyName} <span aria-hidden="true">·</span> {settings.tagline}
              </p>
              <h1
                className="yv-hero-in mt-5 text-[clamp(2.35rem,4.4vw,4rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#111111]"
                style={{ animationDelay: '90ms' }}
              >
                {settings.heroHeadline}
              </h1>
              <p
                className="yv-hero-in mt-6 max-w-xl text-[16px] leading-[1.65] text-[#555555] sm:text-[17px]"
                style={{ animationDelay: '170ms' }}
              >
                {settings.heroSubheadline}
              </p>
              <div
                className="yv-hero-in mt-8 flex flex-wrap items-center gap-3.5"
                style={{ animationDelay: '250ms' }}
              >
                <button
                  type="button"
                  onClick={() => onOpenQuote('General Consultation', 'Project Enquiry')}
                  className="yv-btn-sheen inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#B8F52A] px-6 py-3 text-[14px] font-semibold text-[#111111] transition-colors hover:bg-[#8FCB18] whitespace-nowrap"
                >
                  Schedule a Call
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#services"
                  className="yv-btn-sheen inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#D4D4CF] bg-white px-6 py-3 text-[14px] font-semibold text-[#111111] transition-colors hover:border-[#111111] whitespace-nowrap"
                >
                  Explore Our Services
                </a>
              </div>
            </div>

            <div
              className="yv-hero-in mt-10 grid grid-cols-3 gap-6 border-t border-[#E7E7E4] pt-6"
              style={{ animationDelay: '340ms' }}
            >
              <div>
                <div className="font-mono text-[22px] font-semibold text-[#111111] tabular-nums">
                  {liveCounts.servicesCount}
                </div>
                <div className="mt-0.5 text-[12px] text-[#777777]">Core digital services</div>
              </div>
              <div>
                <div className="font-mono text-[22px] font-semibold text-[#111111] tabular-nums">6</div>
                <div className="mt-0.5 text-[12px] text-[#777777]">Delivery phases</div>
              </div>
              <div>
                <div className="font-mono text-[22px] font-semibold text-[#111111] tabular-nums">
                  {liveCounts.publishedProjectsCount}
                </div>
                <div className="mt-0.5 text-[12px] text-[#777777]">Published blueprints</div>
              </div>
            </div>
          </div>

          {/* Right hero showcase: recolored YouthVerse Services banner + YV-BOT toggle */}
          <div className="relative min-h-[400px] lg:min-h-[480px]">
            <div
              aria-hidden="true"
              className="yv-ambient-glow pointer-events-none absolute -right-8 -top-8 h-56 w-56 rounded-full bg-[#B8F52A] blur-[76px]"
            />
            {heroVisualMode === 'robot' ? (
              <div className="relative h-full">
                <button
                  type="button"
                  onClick={() => setHeroVisualMode('banner')}
                  className="mb-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[#E7E7E4] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#111111] transition-colors hover:border-[#111111]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#8FCB18]" />
                  Back to Services Visual
                </button>
                <YouthVerseRobot data={data} onOpenQuote={onOpenQuote} />
              </div>
            ) : (
              <div className="yv-hero-visual relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#080A0A] p-3 text-white shadow-[0_24px_60px_-28px_rgba(8,10,10,0.45)] sm:p-4">
                <div className="flex flex-1 items-center justify-center overflow-hidden rounded-xl bg-[#080A0A]">
                  <img
                    src={servicesLimeBanner}
                    alt="YouthVerse Technology & Digital Solutions — Web Development, Digital Marketing, SEO, and Branding"
                    referrerPolicy="no-referrer"
                    className="h-auto max-h-[420px] w-full rounded-xl object-contain transition-transform duration-500 ease-out hover:scale-[1.015]"
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-white/10 bg-[#101414] px-4 py-3">
                  <div className="text-[12px] text-[#C8C8C4]">
                    <span className="font-semibold text-[#B8F52A]">YouthVerse Studio</span>
                    <span className="mx-1.5 text-white/30">·</span>
                    <span>Web · Marketing · SEO · Branding</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHeroVisualMode('robot')}
                    className="yv-btn-sheen inline-flex items-center gap-1.5 rounded-lg bg-[#B8F52A] px-3 py-1.5 text-[12px] font-semibold text-[#111111] hover:bg-[#8FCB18]"
                  >
                    <Bot className="h-3.5 w-3.5" />
                    Talk to YV-BOT
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. TRUST & VERIFIED STATISTICS SECTION (Black Band) */}
      <section className="bg-[#080A0A] text-white">
        <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:py-20">
          <ScrollReveal>
            <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 md:flex-row md:items-end">
              <div>
                <p className="text-[12px] font-medium text-[#B8F52A]">Verified Agency Totals</p>
                <h2 className="mt-2 text-[28px] font-bold tracking-[-0.025em] text-white sm:text-[34px]">
                  Transparent records, updated directly by our team.
                </h2>
              </div>
              <p className="max-w-sm text-[13px] leading-relaxed text-[#A3A3A0]">
                {hasVerifiedStats
                  ? `Verified metrics last updated ${settings.verifiedStats.lastUpdated}.`
                  : 'No fabricated counters. These totals reflect verified records managed in YouthVerse Admin.'}
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-2 gap-8 lg:grid-cols-4">
            {[
              { label: 'Projects Completed', value: settings.verifiedStats.projectsCompleted },
              { label: 'Happy Clients', value: settings.verifiedStats.happyClients },
              { label: 'Websites Developed', value: settings.verifiedStats.websitesDeveloped },
              { label: 'Digital Campaigns', value: settings.verifiedStats.digitalCampaigns },
            ].map((stat, idx) => (
              <ScrollReveal key={stat.label} delay={idx * 70}>
                <div className="border-t border-white/10 pt-5 transition-colors hover:border-[#B8F52A]/50">
                  <div className="font-mono text-[38px] font-semibold tracking-tight text-white sm:text-[46px]">
                    <AnimatedCounter value={stat.value} />
                  </div>
                  <div className="mt-1 text-[14px] text-[#A3A3A0]">{stat.label}</div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
        <CapabilityMarquee items={services.map((s) => s.title)} />
      </section>

      {/* 3. SERVICES SECTION */}
      <section id="services" className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:py-24">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#777777]">Capabilities</p>
              <h2 className="mt-2 text-[clamp(1.9rem,3.3vw,2.9rem)] font-bold leading-[1.1] text-[#111111]">
                Provide the Best Digital Services with Out-of-the-Box Ideas.
              </h2>
            </div>
            <Link
              to="/services"
              className="group inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#111111] hover:underline whitespace-nowrap shrink-0"
            >
              View all {services.length} services
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {featuredServices.map((srv, idx) => (
            <ScrollReveal
              key={srv.id}
              delay={idx * 55}
              className={idx === 0 ? 'lg:col-span-2' : ''}
            >
              <Link
                to={`/services/${srv.slug}`}
                className="yv-card-lift group flex h-full flex-col justify-between rounded-2xl border border-[#E7E7E4] bg-white p-6 hover:border-[#111111]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F5F3] text-[#111111] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#B8F52A]">
                      <ServiceIcon name={srv.icon} className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-[12px] text-[#777777] tabular-nums">{srv.index}</span>
                  </div>
                  <h3 className="mt-6 text-[20px] font-bold text-[#111111]">{srv.title}</h3>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-[#666666]">{srv.shortDescription}</p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-[#E7E7E4] pt-4 text-[13px]">
                  <span className="text-[#777777]">{srv.timeline}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#111111]">
                    Learn More
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 4. HOW WE WORK SECTION */}
      <section className="border-y border-[#E7E7E4] bg-white">
        <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:py-24">
          <ScrollReveal>
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#777777]">How We Work</p>
              <h2 className="mt-2 text-[clamp(1.9rem,3.2vw,2.75rem)] font-bold leading-[1.1] text-[#111111]">
                Discover to Grow — a disciplined six-phase rhythm.
              </h2>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={80}>
            <div className="mt-8 flex flex-wrap gap-2">
              {WORKFLOW_STEPS.map((step, i) => (
                <button
                  key={step.key}
                  type="button"
                  onClick={() => setActivePhase(i)}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-[13px] font-semibold transition-all duration-200 whitespace-nowrap ${
                    activePhase === i
                      ? 'bg-[#080A0A] text-[#B8F52A] scale-[1.02]'
                      : 'bg-[#F5F5F3] text-[#444444] hover:text-[#111111]'
                  }`}
                >
                  <span className="font-mono text-[11px] tabular-nums opacity-75">{step.num}</span>
                  {step.title}
                </button>
              ))}
            </div>
          </ScrollReveal>

          <div className="mt-8 grid items-stretch gap-8 lg:grid-cols-[0.95fr_1.05fr]">
            <ScrollReveal variant="left" delay={120}>
              <div
                key={activePhase}
                className="yv-panel-swap flex h-full flex-col justify-between rounded-2xl border border-[#E7E7E4] bg-[#F5F5F3] p-7 sm:p-9"
              >
                <div>
                  <div className="font-mono text-[13px] font-medium text-[#777777]">
                    Phase {currentPhase.num} of 06
                  </div>
                  <h3 className="mt-3 text-[30px] font-bold text-[#111111]">{currentPhase.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#555555]">{currentPhase.summary}</p>
                </div>
                <div className="mt-8 border-t border-[#E7E7E4] pt-6">
                  <div className="text-[12px] font-semibold text-[#777777]">Key phase deliverables</div>
                  <ul className="mt-3 space-y-2.5">
                    {currentPhase.outputs.map((out) => (
                      <li key={out} className="flex items-center gap-2.5 text-[14px] font-medium text-[#111111]">
                        <Check className="h-4 w-4 text-[#8FCB18]" />
                        {out}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="right" delay={160}>
              <div className="group relative h-full min-h-[300px] overflow-hidden rounded-2xl bg-[#111111]">
                <img
                  src="/src/assets/images/workflow_strategy_session_1798024098825.jpg"
                  alt="YouthVerse strategy and design workshop"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080A0A]/75 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                  <div className="text-white">
                    <div className="text-[12px] text-[#B8F52A]">Inside the Process</div>
                    <div className="mt-0.5 text-[16px] font-semibold">
                      Collaborative sprints tracked live in your Client Portal
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenQuote('Discovery Call', 'Project Enquiry')}
                    aria-label="Book walkthrough call"
                    className="yv-btn-sheen inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#B8F52A] text-[#111111] transition-colors hover:bg-[#8FCB18]"
                  >
                    <Play className="h-4 w-4 fill-current" />
                  </button>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 5. FEATURED PROJECTS / CASE STUDIES (Black Section) */}
      <section className="bg-[#080A0A] text-white">
        <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:py-24">
          <ScrollReveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-[13px] font-medium text-[#B8F52A]">Featured Work & Studio Blueprints</p>
                <h2 className="mt-2 text-[clamp(1.9rem,3.3vw,2.9rem)] font-bold leading-[1.1] text-white">
                  Real-World Digital Solutions That Create Real Impact.
                </h2>
              </div>
              <Link
                to="/case-studies"
                className="group inline-flex items-center gap-1.5 text-[14px] font-semibold text-white hover:text-[#B8F52A] whitespace-nowrap shrink-0"
              >
                Browse all case studies
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={70}>
            <div className="mt-8 flex flex-wrap gap-2">
              {PROJECT_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setProjectFilter(cat)}
                  className={`min-h-[40px] rounded-xl px-4 text-[13px] font-medium transition-all duration-200 whitespace-nowrap ${
                    projectFilter === cat
                      ? 'bg-[#B8F52A] text-[#111111] font-semibold scale-[1.02]'
                      : 'bg-white/8 text-[#C8C8C4] hover:bg-white/14 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </ScrollReveal>

          <div key={projectFilter} className="yv-panel-swap mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project, idx) => (
              <ScrollReveal key={project.id} delay={idx * 65}>
                <Link
                  to={`/case-studies/${project.slug}`}
                  className="yv-card-lift-dark group flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#101313] p-5 hover:border-[#B8F52A]/60"
                >
                  <div>
                    <ProjectVisual project={project} />
                    <div className="mt-5 flex flex-wrap items-center gap-2 text-[12px] text-[#A3A3A0]">
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{project.year}</span>
                      {project.isBlueprint && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#B8F52A]">Studio Blueprint</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-2 text-[20px] font-bold text-white">{project.title}</h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#A3A3A0]">{project.summary}</p>
                  </div>
                  <div className="mt-6 inline-flex items-center gap-1.5 border-t border-white/10 pt-4 text-[13px] font-semibold text-white group-hover:text-[#B8F52A]">
                    View Case Study
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
          {filteredProjects.length === 0 && (
            <div className="yv-panel-swap mt-8 rounded-2xl border border-white/10 bg-[#101313] p-10 text-center text-[14px] text-[#A3A3A0]">
              No published entries in this category yet.
            </div>
          )}
        </div>
      </section>

      {/* 6. WHY CHOOSE YOUTHVERSE */}
      <section className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:py-24">
        <ScrollReveal>
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#777777]">Why Choose YouthVerse</p>
            <h2 className="mt-2 text-[clamp(1.9rem,3vw,2.6rem)] font-bold leading-[1.12] text-[#111111]">
              Built for clarity, durability, and measurable momentum.
            </h2>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid gap-x-10 gap-y-10 border-t border-[#E7E7E4] pt-10 md:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE.map((item, idx) => (
            <ScrollReveal key={item.index} delay={idx * 60}>
              <div className="group transition-transform duration-300 hover:-translate-y-0.5">
                <div className="font-mono text-[13px] text-[#777777] tabular-nums transition-colors group-hover:text-[#8FCB18]">
                  {item.index}.
                </div>
                <h3 className="mt-2 text-[19px] font-bold text-[#111111]">{item.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#666666]">{item.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 7. VERIFIED TESTIMONIALS SLIDER */}
      <section className="border-y border-[#E7E7E4] bg-white">
        <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:py-24">
          <ScrollReveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[13px] font-medium text-[#777777]">Client Perspectives</p>
                <h2 className="mt-2 text-[clamp(1.85rem,3vw,2.5rem)] font-bold text-[#111111]">
                  Verified client reviews only.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewForm((prev) => !prev)}
                className="yv-btn-sheen inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-4 text-[13px] font-semibold text-[#111111] transition-colors hover:border-[#111111] whitespace-nowrap shrink-0"
              >
                {showReviewForm ? 'Hide Review Form' : 'Submit Client Review'}
              </button>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={80}>
            {testimonials.length > 0 ? (
              <div key={slideIdx % testimonials.length} className="yv-panel-swap mt-10 rounded-2xl border border-[#E7E7E4] bg-[#F5F5F3] p-8 sm:p-10">
                <p className="max-w-3xl text-[20px] font-medium leading-relaxed text-[#111111] sm:text-[23px]">
                  “{testimonials[slideIdx % testimonials.length].quote}”
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E7E7E4] pt-5">
                  <div className="text-[14px]">
                    <span className="font-semibold text-[#111111]">
                      {testimonials[slideIdx % testimonials.length].name}
                    </span>
                    <span className="text-[#777777]">
                      {' '}· {testimonials[slideIdx % testimonials.length].role}, {testimonials[slideIdx % testimonials.length].company}
                    </span>
                  </div>
                  {testimonials.length > 1 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Previous review"
                        onClick={() => setSlideIdx((p) => (p - 1 + testimonials.length) % testimonials.length)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7E7E4] bg-white text-[#111111] transition-all hover:border-[#111111] hover:-translate-x-0.5"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next review"
                        onClick={() => setSlideIdx((p) => (p + 1) % testimonials.length)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7E7E4] bg-white text-[#111111] transition-all hover:border-[#111111] hover:translate-x-0.5"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-10 rounded-2xl border border-[#E7E7E4] bg-[#F5F5F3] p-8 sm:p-10">
                <p className="max-w-2xl text-[16px] leading-relaxed text-[#444444]">
                  YouthVerse publishes only genuine, moderated client feedback — never placeholder quotes. Once a client review is verified by our administrator, it appears live inside this slider.
                </p>
              </div>
            )}
          </ScrollReveal>

          {showReviewForm && (
            <form onSubmit={submitReview} className="yv-accordion-body mt-6 grid gap-4 rounded-2xl border border-[#E7E7E4] bg-[#F5F5F3] p-6 sm:grid-cols-2">
              <input
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Your full name *"
                className="rounded-xl border border-[#E7E7E4] bg-white px-3.5 py-2.5 text-[14px]"
              />
              <input
                value={revRole}
                onChange={(e) => setRevRole(e.target.value)}
                placeholder="Role / Title"
                className="rounded-xl border border-[#E7E7E4] bg-white px-3.5 py-2.5 text-[14px]"
              />
              <input
                required
                value={revCompany}
                onChange={(e) => setRevCompany(e.target.value)}
                placeholder="Company *"
                className="rounded-xl border border-[#E7E7E4] bg-white px-3.5 py-2.5 text-[14px]"
              />
              <select
                value={revService}
                onChange={(e) => setRevService(e.target.value)}
                className="rounded-xl border border-[#E7E7E4] bg-white px-3.5 py-2.5 text-[14px]"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.title}>
                    {s.title}
                  </option>
                ))}
              </select>
              <textarea
                required
                rows={3}
                value={revQuote}
                onChange={(e) => setRevQuote(e.target.value)}
                placeholder="Share your honest experience working with YouthVerse (min 20 characters) *"
                className="sm:col-span-2 rounded-xl border border-[#E7E7E4] bg-white px-3.5 py-2.5 text-[14px]"
              />
              <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                <button
                  type="submit"
                  disabled={revBusy}
                  className="yv-btn-sheen rounded-xl bg-[#080A0A] px-5 py-2.5 text-[13px] font-semibold text-[#B8F52A] disabled:opacity-50"
                >
                  {revBusy ? 'Submitting...' : 'Send for Verification'}
                </button>
                {revMsg && <span className="text-[13px] font-medium text-[#2F6A00]">{revMsg}</span>}
                {revErr && <span className="text-[13px] text-red-600">{revErr}</span>}
              </div>
            </form>
          )}
        </div>
      </section>

      {/* 8. PRICING & PACKAGES */}
      <section className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:py-24">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#777777]">Pricing & Packages</p>
              <h2 className="mt-2 text-[clamp(1.9rem,3vw,2.6rem)] font-bold text-[#111111]">
                Indicative scopes with custom quotations.
              </h2>
            </div>
            <Link to="/pricing" className="text-[14px] font-semibold text-[#111111] hover:underline whitespace-nowrap shrink-0">
              Compare all packages
            </Link>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {packages.map((pkg, idx) => (
            <ScrollReveal key={pkg.id} delay={idx * 65}>
              <div
                className={`flex h-full flex-col justify-between rounded-2xl p-6 ${
                  pkg.recommended
                    ? 'yv-card-lift-dark bg-[#080A0A] text-white'
                    : 'yv-card-lift border border-[#E7E7E4] bg-white text-[#111111]'
                }`}
              >
                <div>
                  <div className={`text-[12px] font-medium ${pkg.recommended ? 'text-[#B8F52A]' : 'text-[#777777]'}`}>
                    {pkg.serviceGroup}
                  </div>
                  <h3 className="mt-1.5 text-[21px] font-bold">{pkg.name}</h3>
                  <p className={`mt-1 text-[13px] ${pkg.recommended ? 'text-[#A3A3A0]' : 'text-[#777777]'}`}>
                    {pkg.audience}
                  </p>
                  <div className="mt-5 font-mono text-[22px] font-semibold tabular-nums">{pkg.priceLabel}</div>
                  <div className={`text-[12px] ${pkg.recommended ? 'text-[#A3A3A0]' : 'text-[#777777]'}`}>
                    {pkg.billingCycle} · {pkg.timeline}
                  </div>
                  <ul className={`mt-5 space-y-2 border-t pt-5 text-[13px] ${pkg.recommended ? 'border-white/10 text-[#E4E4E0]' : 'border-[#E7E7E4] text-[#444444]'}`}>
                    {pkg.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8FCB18]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenQuote(pkg.serviceGroup, 'Custom Quote')}
                  className={`yv-btn-sheen mt-6 w-full rounded-xl px-4 py-2.5 text-[13px] font-semibold transition-colors ${
                    pkg.recommended
                      ? 'bg-[#B8F52A] text-[#111111] hover:bg-[#8FCB18]'
                      : 'bg-[#F5F5F3] text-[#111111] hover:bg-[#111111] hover:text-white'
                  }`}
                >
                  Request Quote
                </button>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 9. BLOG & INSIGHTS */}
      <section className="border-t border-[#E7E7E4] bg-white">
        <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:py-24">
          <ScrollReveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[13px] font-medium text-[#777777]">Blog & Insights</p>
                <h2 className="mt-2 text-[clamp(1.85rem,3vw,2.5rem)] font-bold text-[#111111]">
                  Practical notes on SEO, web & digital growth.
                </h2>
              </div>
              <Link to="/blog" className="group inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#111111] hover:underline whitespace-nowrap shrink-0">
                All articles
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {blogPosts.slice(0, 3).map((post, idx) => (
              <ScrollReveal key={post.id} delay={idx * 70}>
                <Link
                  to={`/blog/${post.slug}`}
                  className="yv-card-lift group flex h-full flex-col justify-between rounded-2xl border border-[#E7E7E4] bg-[#F5F5F3] p-6 hover:border-[#111111] hover:bg-white"
                >
                  <div>
                    <div className="text-[12px] text-[#777777]">
                      {post.topic} <span aria-hidden="true">·</span> {post.readTime}
                    </div>
                    <h3 className="mt-3 text-[19px] font-bold leading-snug text-[#111111] group-hover:underline">
                      {post.title}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-[#666666]">{post.excerpt}</p>
                  </div>
                  <div className="mt-5 text-[12px] font-medium text-[#777777] tabular-nums">
                    {post.publishedAt} <span aria-hidden="true">·</span> {post.author}
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 10. FAQ ACCORDION */}
      <section className="mx-auto max-w-[1000px] px-5 py-20 sm:px-8 lg:py-24">
        <ScrollReveal>
          <div className="text-center">
            <p className="text-[13px] font-medium text-[#777777]">FAQ</p>
            <h2 className="mt-2 text-[clamp(1.85rem,3vw,2.5rem)] font-bold text-[#111111]">
              Common questions before we kick off.
            </h2>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={90}>
          <div className="mt-10 divide-y divide-[#E7E7E4] rounded-2xl border border-[#E7E7E4] bg-white">
            {faqs.slice(0, 6).map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-[15px] font-semibold text-[#111111] transition-colors hover:bg-[#FAFAF8]"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#777777] transition-transform duration-300 ${isOpen ? 'rotate-180 text-[#111111]' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="yv-accordion-body px-6 pb-5 text-[14px] leading-relaxed text-[#666666]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </section>

      {/* 11. FINAL CTA */}
      <section className="mx-auto max-w-[1280px] px-5 pb-20 sm:px-8 lg:pb-24">
        <ScrollReveal variant="scale">
          <div className="relative overflow-hidden rounded-3xl bg-[#080A0A] px-7 py-16 text-center text-white sm:px-14 lg:py-20">
            <div
              aria-hidden="true"
              className="yv-ambient-glow pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[#B8F52A] blur-[95px]"
            />
            <div className="relative z-10">
              <p className="text-[13px] font-medium text-[#B8F52A]">Start Building</p>
              <h2 className="mx-auto mt-3 max-w-2xl text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.08] text-white">
                Ready to Transform Your Digital Presence?
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-[16px] text-[#A3A3A0]">
                Let’s build something extraordinary together.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onOpenQuote('New Project', 'Project Enquiry')}
                  className="yv-btn-sheen inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#B8F52A] px-7 py-3 text-[14px] font-semibold text-[#111111] transition-colors hover:bg-[#8FCB18]"
                >
                  Start Your Project
                  <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  to="/contact"
                  className="yv-btn-sheen inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/20 px-7 py-3 text-[14px] font-semibold text-white transition-colors hover:border-[#B8F52A] hover:text-[#B8F52A]"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
};
