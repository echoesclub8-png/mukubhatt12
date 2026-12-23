import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  hashPassword,
  isValidHttpUrl,
  requireAdmin,
  requireAuth,
  safeEqualString,
  signToken,
  verifyPassword,
  type AuthedRequest,
} from './src/server/auth.ts';
import {
  buildBootstrap,
  loadDb,
  newId,
  persistDb,
  slugify,
  toSafeUser,
} from './src/server/store.ts';
import type {
  BlogPost,
  ClientProject,
  LeadItem,
  LeadStatus,
  PricingPackage,
  ProjectCategory,
  ProjectItem,
  ServiceCategory,
  ServiceItem,
  SupportTicket,
  TestimonialItem,
} from './src/shared/types.ts';

dotenv.config();

const PORT = Number(process.env['PORT'] || 3000);
const isProduction = process.env['NODE_ENV'] === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env['GEMINI_API_KEY'],
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

function cleanStr(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function cleanStrArray(value: unknown, maxItems = 20, maxItemLen = 240): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => cleanStr(item, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getBaseUrl(req: Request): string {
  const configured = process.env['APP_URL'];
  if (configured && isValidHttpUrl(configured)) {
    return configured.replace(/\/+$/, '');
  }
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function getAdminEnvPasscode(): string {
  return (process.env['ADMIN_PASSCODE'] || '').trim();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Dynamic SEO endpoints
  app.get('/robots.txt', (req, res) => {
    const base = getBaseUrl(req);
    res
      .type('text/plain')
      .send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /portal\nSitemap: ${base}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const base = getBaseUrl(req);
    const db = loadDb();
    const today = new Date().toISOString().slice(0, 10);
    const urls: string[] = [
      '/',
      '/about',
      '/services',
      '/portfolio',
      '/case-studies',
      '/pricing',
      '/blog',
      '/contact',
      '/faq',
      '/privacy',
      '/terms',
      ...db.services.map((s) => `/services/${s.slug}`),
      ...db.projects.filter((p) => p.published).map((p) => `/case-studies/${p.slug}`),
      ...db.blogPosts.filter((b) => b.published).map((b) => `/blog/${b.slug}`),
    ];
    const body = urls
      .map(
        (route) =>
          `  <url>\n    <loc>${base}${route}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n  </url>`,
      )
      .join('\n');
    res
      .type('application/xml')
      .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`);
  });

  // Public bootstrap
  app.get('/api/bootstrap', (_req, res) => {
    res.json(buildBootstrap());
  });

  // Lead / Contact / Custom Quote submission
  app.post('/api/leads', (req, res) => {
    const typeRaw = cleanStr(req.body?.type, 40);
    const type: LeadItem['type'] =
      typeRaw === 'Project Enquiry' || typeRaw === 'Custom Quote' ? typeRaw : 'Contact';
    const name = cleanStr(req.body?.name, 120);
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    const phone = cleanStr(req.body?.phone, 40);
    const company = cleanStr(req.body?.company, 140);
    const service = cleanStr(req.body?.service, 120) || 'General Consultation';
    const budget = cleanStr(req.body?.budget, 80);
    const timeline = cleanStr(req.body?.timeline, 80);
    const message = cleanStr(req.body?.message, 2000);

    if (!name || !isValidEmail(email) || !message) {
      res.status(400).json({ error: 'Please provide your name, a valid email address, and project details.' });
      return;
    }

    const db = loadDb();
    const lead: LeadItem = {
      id: newId('lead'),
      type,
      name,
      email,
      phone,
      company,
      service,
      budget,
      timeline,
      message,
      status: 'New',
      notes: '',
      createdAt: new Date().toISOString(),
    };
    db.leads.unshift(lead);
    persistDb();

    const waText = encodeURIComponent(
      `Hello YouthVerse! I submitted a ${type} for ${service}. Name: ${name}${company ? ` (${company})` : ''}.`,
    );
    const waNumber = db.settings.whatsappNumber.replace(/\D/g, '');
    res.status(201).json({
      id: lead.id,
      status: lead.status,
      whatsappUrl: waNumber ? `https://wa.me/${waNumber}?text=${waText}` : '',
      message: 'Enquiry received. The YouthVerse team will review your details and respond shortly.',
    });
  });

  // Public genuine client testimonial submission (pending moderation)
  app.post('/api/testimonials/submit', (req, res) => {
    const name = cleanStr(req.body?.name, 100);
    const role = cleanStr(req.body?.role, 100);
    const company = cleanStr(req.body?.company, 120);
    const service = cleanStr(req.body?.service, 120);
    const quote = cleanStr(req.body?.quote, 900);

    if (!name || !company || !quote || quote.length < 20) {
      res.status(400).json({ error: 'Please enter your name, company, and a brief verified review (at least 20 characters).' });
      return;
    }

    const db = loadDb();
    const entry: TestimonialItem = {
      id: newId('tst'),
      name,
      role: role || 'Client',
      company,
      service: service || 'Digital Solutions',
      quote,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    db.testimonials.unshift(entry);
    persistDb();
    res.status(201).json({
      id: entry.id,
      message: 'Thank you for sharing your feedback. Once verified by our team, it will appear on the website.',
    });
  });

  // Server-side Gemini AI Chatbot using Interactions API (gemini-helium)
  app.post('/api/chat', async (req, res) => {
    const message = cleanStr(req.body?.message, 1200);
    const historyRaw = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
    if (!message) {
      res.status(400).json({ error: 'Please enter a message.' });
      return;
    }
    if (!process.env['GEMINI_API_KEY']) {
      res.status(503).json({ error: 'The AI assistant is currently unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.' });
      return;
    }

    const db = loadDb();
    const servicesSummary = db.services
      .map((s) => `- ${s.title} (${s.timeline}, ${s.startingFrom}): ${s.shortDescription}`)
      .join('\n');
    const packagesSummary = db.packages
      .map((p) => `- ${p.name} [${p.serviceGroup}]: ${p.priceLabel} (${p.billingCycle}) — ${p.summary}`)
      .join('\n');
    const projectsSummary = db.projects
      .filter((p) => p.published)
      .map((p) => `- ${p.title} (${p.category}${p.isBlueprint ? ', Studio Blueprint' : ''}): ${p.summary}`)
      .join('\n');
    const faqsSummary = db.faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n');

    const systemInstruction = `You are the YouthVerse Concierge, a sharp, concise, helpful assistant for YouthVerse – Technology & Digital Solutions.
Use ONLY the verified YouthVerse catalog information below. NEVER invent fake statistics, fake client reviews, fake client names, or guaranteed SEO rankings.
Keep replies concise, clear, warm, and well-structured (2–4 sentences or short bullet lists when listing services/pricing). Suggest scheduling a discovery call, requesting a custom quote on /contact or /pricing, or reaching out via WhatsApp when relevant.

Agency Info:
Name: ${db.settings.agencyName} — ${db.settings.tagline}
Email: ${db.settings.email}
Phone: ${db.settings.phone}
Workflow: Discover -> Strategize -> Design -> Develop -> Launch -> Grow

Core Services:
${servicesSummary}

Indicative Starting Packages:
${packagesSummary}

Published Studio Blueprints & Projects:
${projectsSummary}

Frequently Asked Questions:
${faqsSummary}`;

    try {
      const priorSteps = historyRaw
        .map((turn: { role?: string; text?: string }) => {
          const text = cleanStr(turn?.text, 800);
          if (!text) return null;
          if (turn?.role === 'assistant') {
            return { type: 'model_output' as const, content: [{ type: 'text' as const, text }] };
          }
          return { type: 'user_input' as const, content: [{ type: 'text' as const, text }] };
        })
        .filter(Boolean);

      const inputPayload =
        priorSteps.length > 0
          ? [
              ...priorSteps,
              { type: 'user_input' as const, content: [{ type: 'text' as const, text: message }] },
            ]
          : message;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: inputPayload as never,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'The assistant returned an empty response. Please try again.' });
        return;
      }
      res.json({ reply });
    } catch (err: unknown) {
      const errObj = err as { status?: number; message?: string };
      console.error('Gemini chat error:', err);
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      if (status === 401 || status === 403) {
        res.status(status).json({
          error: 'Please check your API key configuration in Settings > Secrets to enable the assistant.',
        });
        return;
      }
      res.status(502).json({
        error: 'Unable to reach the assistant right now. Please try again or use our Contact form.',
      });
    }
  });

  // Auth status & Admin one-time claim / login
  app.get('/api/auth/admin-status', (_req, res) => {
    const db = loadDb();
    res.json({
      configuredViaEnv: Boolean(getAdminEnvPasscode()),
      claimed: db.adminAuth.claimed,
      adminEmail: db.adminAuth.email || undefined,
    });
  });

  app.post('/api/auth/admin-claim', (req, res) => {
    if (getAdminEnvPasscode()) {
      res.status(409).json({ error: 'Admin access is already configured via environment settings.' });
      return;
    }
    const db = loadDb();
    if (db.adminAuth.claimed) {
      res.status(409).json({ error: 'An administrator account has already been claimed. Please sign in.' });
      return;
    }
    const email = cleanStr(req.body?.email, 160).toLowerCase() || 'admin@youthverse.digital';
    const name = cleanStr(req.body?.name, 100) || 'YouthVerse Admin';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid admin email address.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Admin password must be at least 8 characters long.' });
      return;
    }
    const { salt, hash } = hashPassword(password);
    db.adminAuth = {
      claimed: true,
      email,
      name,
      salt,
      passwordHash: hash,
      updatedAt: new Date().toISOString(),
    };
    persistDb();
    const token = signToken({ sub: 'admin-root', email, name, role: 'admin' });
    res.status(201).json({
      token,
      user: { id: 'admin-root', email, name, company: 'YouthVerse', role: 'admin', createdAt: db.adminAuth.updatedAt },
    });
  });

  app.post('/api/auth/admin-login', (req, res) => {
    const db = loadDb();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const envPasscode = getAdminEnvPasscode();

    if (envPasscode) {
      if (!safeEqualString(password, envPasscode)) {
        res.status(401).json({ error: 'Invalid administrator credentials.' });
        return;
      }
      const email = cleanStr(req.body?.email, 160).toLowerCase() || db.adminAuth.email || 'admin@youthverse.digital';
      const token = signToken({ sub: 'admin-root', email, name: 'YouthVerse Admin', role: 'admin' });
      res.json({
        token,
        user: { id: 'admin-root', email, name: 'YouthVerse Admin', company: 'YouthVerse', role: 'admin', createdAt: new Date().toISOString() },
      });
      return;
    }

    if (!db.adminAuth.claimed) {
      res.status(400).json({ error: 'No administrator account has been set up yet. Complete the initial setup first.' });
      return;
    }
    if (!verifyPassword(password, db.adminAuth.salt, db.adminAuth.passwordHash)) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }
    const token = signToken({
      sub: 'admin-root',
      email: db.adminAuth.email,
      name: db.adminAuth.name,
      role: 'admin',
    });
    res.json({
      token,
      user: {
        id: 'admin-root',
        email: db.adminAuth.email,
        name: db.adminAuth.name,
        company: 'YouthVerse',
        role: 'admin',
        createdAt: db.adminAuth.updatedAt,
      },
    });
  });

  // Client Portal auth
  app.post('/api/auth/register', (req, res) => {
    const name = cleanStr(req.body?.name, 100);
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    const company = cleanStr(req.body?.company, 140);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!name || !isValidEmail(email) || password.length < 8) {
      res.status(400).json({ error: 'Provide your name, a valid email, and a password of at least 8 characters.' });
      return;
    }
    const db = loadDb();
    if (db.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }
    const { salt, hash } = hashPassword(password);
    const user = {
      id: newId('usr'),
      name,
      email,
      company: company || 'Independent',
      role: 'client' as const,
      salt,
      passwordHash: hash,
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    db.notifications.unshift({
      id: newId('ntf'),
      userId: user.id,
      title: 'Welcome to YouthVerse Client Portal',
      message: 'Your account is active. Once your engagement kicks off, project milestones and files will appear here.',
      read: false,
      createdAt: new Date().toISOString(),
    });
    persistDb();
    const safeUser = toSafeUser(user);
    const token = signToken({ sub: user.id, email: user.email, name: user.name, role: 'client' });
    res.status(201).json({ token, user: safeUser });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const db = loadDb();
    const found = db.users.find((u) => u.email === email);
    if (!found || !verifyPassword(password, found.salt, found.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const safeUser = toSafeUser(found);
    const token = signToken({ sub: found.id, email: found.email, name: found.name, role: found.role });
    res.json({ token, user: safeUser });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const s = req.session!;
    if (s.role === 'admin') {
      res.json({
        user: { id: s.sub, name: s.name, email: s.email, company: 'YouthVerse', role: 'admin', createdAt: '' },
      });
      return;
    }
    const db = loadDb();
    const found = db.users.find((u) => u.id === s.sub);
    if (!found) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }
    res.json({ user: toSafeUser(found) });
  });

  // Client Portal endpoints
  app.get('/api/portal/overview', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const userId = req.session!.sub;
    const isAdmin = req.session!.role === 'admin';
    const projects = isAdmin
      ? db.clientProjects
      : db.clientProjects.filter((p) => p.clientUserId === userId);
    const notifications = isAdmin
      ? db.notifications
      : db.notifications.filter((n) => n.userId === userId);
    const tickets = isAdmin
      ? db.supportTickets
      : db.supportTickets.filter((t) => t.userId === userId);
    res.json({ projects, notifications, tickets });
  });

  app.post('/api/portal/tickets', requireAuth, (req: AuthedRequest, res) => {
    const subject = cleanStr(req.body?.subject, 160);
    const category = cleanStr(req.body?.category, 60) || 'General Support';
    const message = cleanStr(req.body?.message, 1500);
    if (!subject || !message) {
      res.status(400).json({ error: 'Please include both a subject and message for your request.' });
      return;
    }
    const db = loadDb();
    const ticket: SupportTicket = {
      id: newId('tkt'),
      userId: req.session!.sub,
      clientEmail: req.session!.email,
      subject,
      category,
      message,
      status: 'Open',
      adminReply: '',
      createdAt: new Date().toISOString(),
    };
    db.supportTickets.unshift(ticket);
    persistDb();
    res.status(201).json({ ticket });
  });

  app.post('/api/portal/notifications/read', requireAuth, (req: AuthedRequest, res) => {
    const id = cleanStr(req.body?.id, 80);
    const db = loadDb();
    const userId = req.session!.sub;
    for (const n of db.notifications) {
      if ((n.userId === userId || req.session!.role === 'admin') && (!id || n.id === id)) {
        n.read = true;
      }
    }
    persistDb();
    res.json({ ok: true });
  });

  app.post('/api/portal/projects/:id/documents', requireAuth, (req: AuthedRequest, res) => {
    const projectId = cleanStr(req.params['id'], 80);
    const title = cleanStr(req.body?.title, 140);
    const type = cleanStr(req.body?.type, 40) || 'Link';
    const url = cleanStr(req.body?.url, 500);
    if (!title || !isValidHttpUrl(url)) {
      res.status(400).json({ error: 'Provide a document title and a valid https:// or http:// link.' });
      return;
    }
    const db = loadDb();
    const project = db.clientProjects.find((p) => p.id === projectId);
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    if (req.session!.role !== 'admin' && project.clientUserId !== req.session!.sub) {
      res.status(403).json({ error: 'You do not have permission to attach files to this project.' });
      return;
    }
    const docItem = {
      id: newId('doc'),
      title,
      type,
      url,
      uploadedBy: req.session!.name,
      uploadedAt: new Date().toISOString(),
    };
    project.documents.unshift(docItem);
    project.updatedAt = new Date().toISOString();
    persistDb();
    res.status(201).json({ document: docItem, project });
  });

  // Admin Dashboard endpoints
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const db = loadDb();
    const leadBreakdown = db.leads.reduce<Record<string, number>>((acc, lead) => {
      acc[lead.status] = (acc[lead.status] || 0) + 1;
      return acc;
    }, {});
    res.json({
      settings: db.settings,
      clients: db.users.map(toSafeUser),
      leads: db.leads,
      services: db.services,
      projects: db.projects,
      packages: db.packages,
      blogPosts: db.blogPosts,
      testimonials: db.testimonials,
      faqs: db.faqs,
      clientProjects: db.clientProjects,
      tickets: db.supportTickets,
      analytics: {
        totalLeads: db.leads.length,
        newLeads: leadBreakdown['New'] || 0,
        totalClients: db.users.length,
        activeClientProjects: db.clientProjects.filter((p) => p.status !== 'Launched').length,
        pendingTestimonials: db.testimonials.filter((t) => t.status === 'pending').length,
        openTickets: db.supportTickets.filter((t) => t.status !== 'Resolved').length,
        leadBreakdown,
      },
    });
  });

  // Settings & Verified Stats
  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const db = loadDb();
    const body = req.body ?? {};
    const nextStats = body.verifiedStats ?? {};
    db.settings = {
      ...db.settings,
      agencyName: cleanStr(body.agencyName, 120) || db.settings.agencyName,
      tagline: cleanStr(body.tagline, 140) || db.settings.tagline,
      email: cleanStr(body.email, 160) || db.settings.email,
      phone: cleanStr(body.phone, 40),
      whatsappNumber: cleanStr(body.whatsappNumber, 30).replace(/\D/g, ''),
      address: cleanStr(body.address, 200),
      heroHeadline: cleanStr(body.heroHeadline, 200) || db.settings.heroHeadline,
      heroSubheadline: cleanStr(body.heroSubheadline, 400) || db.settings.heroSubheadline,
      analyticsId: cleanStr(body.analyticsId, 80),
      socialLinks: {
        linkedin: isValidHttpUrl(cleanStr(body.socialLinks?.linkedin, 300))
          ? cleanStr(body.socialLinks?.linkedin, 300)
          : db.settings.socialLinks.linkedin,
        instagram: isValidHttpUrl(cleanStr(body.socialLinks?.instagram, 300))
          ? cleanStr(body.socialLinks?.instagram, 300)
          : db.settings.socialLinks.instagram,
        x: isValidHttpUrl(cleanStr(body.socialLinks?.x, 300))
          ? cleanStr(body.socialLinks?.x, 300)
          : db.settings.socialLinks.x,
        github: isValidHttpUrl(cleanStr(body.socialLinks?.github, 300))
          ? cleanStr(body.socialLinks?.github, 300)
          : db.settings.socialLinks.github,
      },
      verifiedStats: {
        projectsCompleted: Math.max(0, Math.floor(Number(nextStats.projectsCompleted ?? db.settings.verifiedStats.projectsCompleted) || 0)),
        happyClients: Math.max(0, Math.floor(Number(nextStats.happyClients ?? db.settings.verifiedStats.happyClients) || 0)),
        websitesDeveloped: Math.max(0, Math.floor(Number(nextStats.websitesDeveloped ?? db.settings.verifiedStats.websitesDeveloped) || 0)),
        digitalCampaigns: Math.max(0, Math.floor(Number(nextStats.digitalCampaigns ?? db.settings.verifiedStats.digitalCampaigns) || 0)),
        lastUpdated: new Date().toISOString().slice(0, 10),
      },
    };
    persistDb();
    res.json({ settings: db.settings });
  });

  // Lead status updates
  app.patch('/api/admin/leads/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const lead = db.leads.find((l) => l.id === req.params['id']);
    if (!lead) {
      res.status(404).json({ error: 'Lead not found.' });
      return;
    }
    const allowed: LeadStatus[] = ['New', 'Contacted', 'In Review', 'Proposal Sent', 'Won', 'Archived'];
    if (allowed.includes(req.body?.status)) {
      lead.status = req.body.status;
    }
    if (typeof req.body?.notes === 'string') {
      lead.notes = cleanStr(req.body.notes, 1000);
    }
    persistDb();
    res.json({ lead });
  });

  app.delete('/api/admin/leads/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    db.leads = db.leads.filter((l) => l.id !== req.params['id']);
    persistDb();
    res.json({ ok: true });
  });

  // Portfolio Projects CRUD
  app.post('/api/admin/projects', requireAdmin, (req, res) => {
    const db = loadDb();
    const title = cleanStr(req.body?.title, 140);
    if (!title) {
      res.status(400).json({ error: 'Project title is required.' });
      return;
    }
    const allowedCats: ProjectCategory[] = ['Web Development', 'UI/UX Design', 'Digital Marketing', 'SEO', 'Branding'];
    const category: ProjectCategory = allowedCats.includes(req.body?.category)
      ? req.body.category
      : 'Web Development';
    const rawImg = cleanStr(req.body?.imageUrl, 400);
    const safeImg = rawImg && (rawImg.startsWith('/src/') || isValidHttpUrl(rawImg)) ? rawImg : '';
    const project: ProjectItem = {
      id: newId('prj'),
      slug: `${slugify(title)}-${Math.floor(Math.random() * 900 + 100)}`,
      title,
      category,
      summary: cleanStr(req.body?.summary, 400) || 'Custom digital solution delivered by YouthVerse.',
      challenge: cleanStr(req.body?.challenge, 800),
      approach: cleanStr(req.body?.approach, 800),
      deliverables: cleanStrArray(req.body?.deliverables),
      techStack: cleanStrArray(req.body?.techStack),
      imageUrl: safeImg,
      visualVariant: safeImg ? 'photo' : 'grid',
      isBlueprint: Boolean(req.body?.isBlueprint),
      published: req.body?.published !== false,
      year: cleanStr(req.body?.year, 10) || String(new Date().getFullYear()),
      liveUrl: isValidHttpUrl(cleanStr(req.body?.liveUrl, 300)) ? cleanStr(req.body?.liveUrl, 300) : undefined,
    };
    db.projects.unshift(project);
    persistDb();
    res.status(201).json({ project });
  });

  app.delete('/api/admin/projects/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    db.projects = db.projects.filter((p) => p.id !== req.params['id']);
    persistDb();
    res.json({ ok: true });
  });

  // Services CRUD
  app.post('/api/admin/services', requireAdmin, (req, res) => {
    const db = loadDb();
    const title = cleanStr(req.body?.title, 120);
    const shortDescription = cleanStr(req.body?.shortDescription, 320);
    if (!title || !shortDescription) {
      res.status(400).json({ error: 'Service title and short description are required.' });
      return;
    }
    const allowedCats: ServiceCategory[] = ['Engineering', 'Marketing', 'Design', 'Growth'];
    const category: ServiceCategory = allowedCats.includes(req.body?.category)
      ? req.body.category
      : 'Engineering';
    const service: ServiceItem = {
      id: newId('srv'),
      slug: slugify(title) || newId('service'),
      index: String(db.services.length + 1).padStart(2, '0'),
      title,
      shortDescription,
      description: cleanStr(req.body?.description, 1600) || shortDescription,
      category,
      icon: 'Code2',
      startingFrom: cleanStr(req.body?.startingFrom, 60) || 'Custom Scope',
      timeline: cleanStr(req.body?.timeline, 60) || '3–6 Weeks',
      deliverables: cleanStrArray(req.body?.deliverables),
      outcomes: cleanStrArray(req.body?.outcomes),
      process: [{ step: 'Discover & Plan', detail: 'Align objectives, scope, and milestones.' }],
      faqs: [],
      featured: true,
    };
    db.services.push(service);
    persistDb();
    res.status(201).json({ service });
  });

  app.delete('/api/admin/services/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    db.services = db.services.filter((s) => s.id !== req.params['id']);
    persistDb();
    res.json({ ok: true });
  });

  // Pricing packages CRUD
  app.post('/api/admin/packages', requireAdmin, (req, res) => {
    const db = loadDb();
    const name = cleanStr(req.body?.name, 100);
    const priceLabel = cleanStr(req.body?.priceLabel, 80);
    if (!name || !priceLabel) {
      res.status(400).json({ error: 'Package name and price label are required.' });
      return;
    }
    const pkg: PricingPackage = {
      id: newId('pkg'),
      name,
      serviceGroup: req.body?.serviceGroup || 'Website Development',
      audience: cleanStr(req.body?.audience, 120) || 'For growing businesses',
      priceLabel,
      billingCycle: cleanStr(req.body?.billingCycle, 60) || 'per project',
      summary: cleanStr(req.body?.summary, 320),
      features: cleanStrArray(req.body?.features),
      timeline: cleanStr(req.body?.timeline, 60) || '4 weeks',
      recommended: Boolean(req.body?.recommended),
    };
    db.packages.push(pkg);
    persistDb();
    res.status(201).json({ package: pkg });
  });

  app.delete('/api/admin/packages/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    db.packages = db.packages.filter((p) => p.id !== req.params['id']);
    persistDb();
    res.json({ ok: true });
  });

  // Blog CRUD
  app.post('/api/admin/blog', requireAdmin, (req, res) => {
    const db = loadDb();
    const title = cleanStr(req.body?.title, 180);
    const excerpt = cleanStr(req.body?.excerpt, 360);
    const contentRaw = cleanStr(req.body?.content, 8000);
    if (!title || !contentRaw) {
      res.status(400).json({ error: 'Article title and content are required.' });
      return;
    }
    const paragraphs = contentRaw
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    const post: BlogPost = {
      id: newId('blg'),
      slug: `${slugify(title)}-${Math.floor(Math.random() * 900 + 100)}`,
      title,
      topic: req.body?.topic || 'Digital Marketing',
      excerpt: excerpt || paragraphs[0]?.slice(0, 180) || '',
      content: paragraphs.length ? paragraphs : [contentRaw],
      author: cleanStr(req.body?.author, 80) || 'YouthVerse Editorial',
      publishedAt: new Date().toISOString().slice(0, 10),
      readTime: `${Math.max(2, Math.round(contentRaw.split(/\s+/).length / 200))} min read`,
      published: req.body?.published !== false,
    };
    db.blogPosts.unshift(post);
    persistDb();
    res.status(201).json({ post });
  });

  app.delete('/api/admin/blog/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    db.blogPosts = db.blogPosts.filter((b) => b.id !== req.params['id']);
    persistDb();
    res.json({ ok: true });
  });

  // Testimonials moderation
  app.patch('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const tst = db.testimonials.find((t) => t.id === req.params['id']);
    if (!tst) {
      res.status(404).json({ error: 'Testimonial not found.' });
      return;
    }
    if (req.body?.status === 'approved' || req.body?.status === 'pending') {
      tst.status = req.body.status;
    }
    persistDb();
    res.json({ testimonial: tst });
  });

  app.delete('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    db.testimonials = db.testimonials.filter((t) => t.id !== req.params['id']);
    persistDb();
    res.json({ ok: true });
  });

  // Client Portal projects management
  app.post('/api/admin/client-projects', requireAdmin, (req, res) => {
    const db = loadDb();
    const clientEmail = cleanStr(req.body?.clientEmail, 160).toLowerCase();
    const title = cleanStr(req.body?.title, 160);
    const service = cleanStr(req.body?.service, 100) || 'Web Development';
    const targetLaunch = cleanStr(req.body?.targetLaunch, 40) || '';
    const summary = cleanStr(req.body?.summary, 500);

    const clientUser = db.users.find((u) => u.email === clientEmail);
    if (!clientUser || !title) {
      res.status(400).json({ error: 'Select a registered client email and provide a project title.' });
      return;
    }

    const project: ClientProject = {
      id: newId('cprj'),
      clientUserId: clientUser.id,
      clientEmail: clientUser.email,
      title,
      service,
      status: 'Discovery',
      progress: 10,
      targetLaunch,
      summary,
      milestones: [
        { id: newId('ms'), title: 'Discovery & Requirements Alignment', dueDate: targetLaunch || 'TBD', completed: false },
        { id: newId('ms'), title: 'Strategy & Design Sign-off', dueDate: targetLaunch || 'TBD', completed: false },
        { id: newId('ms'), title: 'Development & QA Review', dueDate: targetLaunch || 'TBD', completed: false },
        { id: newId('ms'), title: 'Production Launch & Handover', dueDate: targetLaunch || 'TBD', completed: false },
      ],
      documents: [],
      updatedAt: new Date().toISOString(),
    };
    db.clientProjects.unshift(project);
    db.notifications.unshift({
      id: newId('ntf'),
      userId: clientUser.id,
      title: `Project created: ${title}`,
      message: `Your ${service} engagement is now tracked in the Client Portal.`,
      read: false,
      createdAt: new Date().toISOString(),
    });
    persistDb();
    res.status(201).json({ project });
  });

  app.patch('/api/admin/client-projects/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const project = db.clientProjects.find((p) => p.id === req.params['id']);
    if (!project) {
      res.status(404).json({ error: 'Client project not found.' });
      return;
    }
    const allowed: ClientProject['status'][] = ['Discovery', 'In Design', 'In Development', 'Review', 'Launched'];
    if (allowed.includes(req.body?.status)) {
      project.status = req.body.status;
    }
    if (typeof req.body?.progress === 'number') {
      project.progress = Math.max(0, Math.min(100, Math.round(req.body.progress)));
    }
    if (typeof req.body?.milestoneId === 'string') {
      const ms = project.milestones.find((m) => m.id === req.body.milestoneId);
      if (ms) {
        ms.completed = !ms.completed;
        const doneCount = project.milestones.filter((m) => m.completed).length;
        if (project.milestones.length > 0) {
          project.progress = Math.round((doneCount / project.milestones.length) * 100);
        }
      }
    }
    project.updatedAt = new Date().toISOString();
    persistDb();
    res.json({ project });
  });

  // Support tickets update
  app.patch('/api/admin/tickets/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const ticket = db.supportTickets.find((t) => t.id === req.params['id']);
    if (!ticket) {
      res.status(404).json({ error: 'Ticket not found.' });
      return;
    }
    if (req.body?.status === 'Open' || req.body?.status === 'In Progress' || req.body?.status === 'Resolved') {
      ticket.status = req.body.status;
    }
    if (typeof req.body?.adminReply === 'string') {
      ticket.adminReply = cleanStr(req.body.adminReply, 1200);
      db.notifications.unshift({
        id: newId('ntf'),
        userId: ticket.userId,
        title: `Support reply: ${ticket.subject}`,
        message: ticket.adminReply.slice(0, 140),
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
    persistDb();
    res.json({ ticket });
  });

  // Mount Vite in dev or serve dist/ in production
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      const indexHtml = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`YouthVerse server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start YouthVerse server:', err);
  process.exit(1);
});
