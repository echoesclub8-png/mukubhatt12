export type ServiceCategory = 'Engineering' | 'Marketing' | 'Design' | 'Growth';

export interface ServiceItem {
  id: string;
  slug: string;
  index: string;
  title: string;
  shortDescription: string;
  description: string;
  category: ServiceCategory;
  icon: string;
  startingFrom: string;
  timeline: string;
  deliverables: string[];
  outcomes: string[];
  process: { step: string; detail: string }[];
  faqs: { question: string; answer: string }[];
  featured: boolean;
}

export type ProjectCategory =
  | 'Web Development'
  | 'UI/UX Design'
  | 'Digital Marketing'
  | 'SEO'
  | 'Branding';

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  summary: string;
  challenge: string;
  approach: string;
  deliverables: string[];
  techStack: string[];
  imageUrl: string;
  visualVariant: 'photo' | 'grid' | 'editorial' | 'signal';
  isBlueprint: boolean;
  published: boolean;
  year: string;
  liveUrl?: string;
}

export interface PricingPackage {
  id: string;
  name: string;
  serviceGroup: 'Website Development' | 'SEO Services' | 'Social Media Marketing' | 'Digital Marketing';
  audience: string;
  priceLabel: string;
  billingCycle: string;
  summary: string;
  features: string[];
  timeline: string;
  recommended: boolean;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  topic: 'SEO Strategies' | 'Digital Marketing' | 'Web Development' | 'Technology Trends' | 'Business Growth';
  excerpt: string;
  content: string[];
  author: string;
  publishedAt: string;
  readTime: string;
  imageUrl?: string;
  published: boolean;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  company: string;
  service: string;
  quote: string;
  status: 'pending' | 'approved';
  createdAt: string;
}

export interface FaqItem {
  id: string;
  category: 'General' | 'Services' | 'Pricing' | 'Process' | 'Portal';
  question: string;
  answer: string;
}

export type LeadStatus = 'New' | 'Contacted' | 'In Review' | 'Proposal Sent' | 'Won' | 'Archived';

export interface LeadItem {
  id: string;
  type: 'Contact' | 'Project Enquiry' | 'Custom Quote';
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  budget: string;
  timeline: string;
  message: string;
  status: LeadStatus;
  notes: string;
  createdAt: string;
}

export interface VerifiedStats {
  projectsCompleted: number;
  happyClients: number;
  websitesDeveloped: number;
  digitalCampaigns: number;
  lastUpdated: string;
}

export interface SiteSettings {
  agencyName: string;
  tagline: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  heroHeadline: string;
  heroSubheadline: string;
  socialLinks: {
    linkedin: string;
    instagram: string;
    x: string;
    github: string;
  };
  analyticsId: string;
  verifiedStats: VerifiedStats;
}

export interface MilestoneItem {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

export interface DocumentItem {
  id: string;
  title: string;
  type: string;
  url: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface ClientProject {
  id: string;
  clientUserId: string;
  clientEmail: string;
  title: string;
  service: string;
  status: 'Discovery' | 'In Design' | 'In Development' | 'Review' | 'Launched';
  progress: number;
  targetLaunch: string;
  summary: string;
  milestones: MilestoneItem[];
  documents: DocumentItem[];
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  clientEmail: string;
  subject: string;
  category: string;
  message: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  adminReply: string;
  createdAt: string;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  company: string;
  role: 'client' | 'admin';
  createdAt: string;
}

export interface BootstrapPayload {
  settings: SiteSettings;
  services: ServiceItem[];
  projects: ProjectItem[];
  packages: PricingPackage[];
  blogPosts: BlogPost[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  liveCounts: {
    servicesCount: number;
    publishedProjectsCount: number;
    publishedArticlesCount: number;
    approvedTestimonialsCount: number;
  };
}
