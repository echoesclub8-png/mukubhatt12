import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  BlogPost,
  BootstrapPayload,
  ClientProject,
  FaqItem,
  LeadItem,
  NotificationItem,
  PricingPackage,
  ProjectItem,
  SafeUser,
  ServiceItem,
  SiteSettings,
  SupportTicket,
  TestimonialItem,
} from '../shared/types.ts';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_FAQS,
  DEFAULT_PACKAGES,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
} from './seedData.ts';

export interface StoredUser extends SafeUser {
  passwordHash: string;
  salt: string;
}

export interface AdminAuthRecord {
  claimed: boolean;
  email: string;
  name: string;
  passwordHash: string;
  salt: string;
  updatedAt: string;
}

export interface YouthVerseDatabase {
  settings: SiteSettings;
  adminAuth: AdminAuthRecord;
  users: StoredUser[];
  services: ServiceItem[];
  projects: ProjectItem[];
  packages: PricingPackage[];
  blogPosts: BlogPost[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  leads: LeadItem[];
  clientProjects: ClientProject[];
  notifications: NotificationItem[];
  supportTickets: SupportTicket[];
}

const DATA_DIR = process.env['VERCEL']
  ? path.resolve('/tmp', 'youthverse-data')
  : path.resolve(process.cwd(), 'data');
const DATA_FILE = path.resolve(DATA_DIR, 'youthverse-store.json');

function createInitialDb(): YouthVerseDatabase {
  return {
    settings: DEFAULT_SETTINGS,
    adminAuth: {
      claimed: false,
      email: '',
      name: 'YouthVerse Admin',
      passwordHash: '',
      salt: '',
      updatedAt: '',
    },
    users: [],
    services: DEFAULT_SERVICES,
    projects: DEFAULT_PROJECTS,
    packages: DEFAULT_PACKAGES,
    blogPosts: DEFAULT_BLOG_POSTS,
    testimonials: [], // Zero fake testimonials! Approved real client submissions appear here.
    faqs: DEFAULT_FAQS,
    leads: [],
    clientProjects: [],
    notifications: [],
    supportTickets: [],
  };
}

let memoryDb: YouthVerseDatabase | null = null;

function ensureDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadDb(): YouthVerseDatabase {
  if (memoryDb) return memoryDb;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<YouthVerseDatabase>;
      const initial = createInitialDb();
      memoryDb = {
        ...initial,
        ...parsed,
        settings: {
          ...initial.settings,
          ...(parsed.settings ?? {}),
          verifiedStats: {
            ...initial.settings.verifiedStats,
            ...(parsed.settings?.verifiedStats ?? {}),
          },
          socialLinks: {
            ...initial.settings.socialLinks,
            ...(parsed.settings?.socialLinks ?? {}),
          },
        },
        adminAuth: {
          ...initial.adminAuth,
          ...(parsed.adminAuth ?? {}),
        },
      };
      return memoryDb;
    }
  } catch (err) {
    console.error('Failed to read persisted YouthVerse store; initializing clean store.', err);
  }
  memoryDb = createInitialDb();
  persistDb();
  return memoryDb;
}

export function persistDb(): void {
  if (!memoryDb) return;
  try {
    ensureDir();
    const tmpPath = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(memoryDb, null, 2), 'utf8');
    fs.renameSync(tmpPath, DATA_FILE);
  } catch (err) {
    console.error('Failed to persist YouthVerse store:', err);
  }
}

export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export function toSafeUser(user: StoredUser): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    company: user.company,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export function buildBootstrap(): BootstrapPayload {
  const db = loadDb();
  const publishedProjects = db.projects.filter((p) => p.published);
  const publishedArticles = db.blogPosts.filter((b) => b.published);
  const approvedTestimonials = db.testimonials.filter((t) => t.status === 'approved');
  return {
    settings: db.settings,
    services: db.services,
    projects: publishedProjects,
    packages: db.packages,
    blogPosts: publishedArticles,
    testimonials: approvedTestimonials,
    faqs: db.faqs,
    liveCounts: {
      servicesCount: db.services.length,
      publishedProjectsCount: publishedProjects.length,
      publishedArticlesCount: publishedArticles.length,
      approvedTestimonialsCount: approvedTestimonials.length,
    },
  };
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}
