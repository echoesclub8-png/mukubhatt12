import { ArrowUpRight, Mail, MessageCircle, Phone } from 'lucide-react';
import React from 'react';
import { ScrollReveal } from './MotionPrimitives';
import { Link } from '../lib/router';
import type { ServiceItem, SiteSettings } from '../shared/types';

interface FooterProps {
  settings: SiteSettings;
  services: ServiceItem[];
}

export const Footer: React.FC<FooterProps> = ({ settings, services }) => {
  const waNumber = settings.whatsappNumber.replace(/\D/g, '');
  const waUrl = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent('Hello YouthVerse, I would like to discuss a digital project.')}`
    : '';

  return (
    <footer className="bg-[#080A0A] text-white">
      <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:py-20">
        <ScrollReveal>
          <div className="grid gap-12 lg:grid-cols-[1.4fr_0.9fr_1fr_1.1fr]">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-[20px] font-bold tracking-[-0.03em] text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect width="24" height="24" rx="6" fill="#B8F52A" />
                <path d="M6.5 7.5L12 13L17.5 7.5" stroke="#080A0A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 13V17.2" stroke="#080A0A" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              {settings.agencyName}
            </Link>
            <p className="mt-2 text-[13px] font-medium text-[#B8F52A]">{settings.tagline}</p>
            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-[#A3A3A0]">
              Integrated web development, technical SEO, digital marketing, branding, and business growth solutions built for modern organizations.
            </p>
            <div className="mt-6 flex flex-wrap gap-4 text-[13px] text-[#C5C5C1]">
              <a href={settings.socialLinks.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-[#B8F52A] transition-colors">
                LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a href={settings.socialLinks.instagram} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-[#B8F52A] transition-colors">
                Instagram <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a href={settings.socialLinks.x} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-[#B8F52A] transition-colors">
                X <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a href={settings.socialLinks.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-[#B8F52A] transition-colors">
                GitHub <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold text-white">Company</h3>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#A3A3A0]">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/portfolio" className="hover:text-white transition-colors">Portfolio</Link></li>
              <li><Link to="/case-studies" className="hover:text-white transition-colors">Case Studies</Link></li>
              <li><Link to="/pricing" className="hover:text-white transition-colors">Pricing & Packages</Link></li>
              <li><Link to="/blog" className="hover:text-white transition-colors">Blog & Insights</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
              <li><Link to="/portal" className="hover:text-[#B8F52A] transition-colors">Client Portal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold text-white">Services</h3>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#A3A3A0]">
              {services.slice(0, 7).map((srv) => (
                <li key={srv.id}>
                  <Link to={`/services/${srv.slug}`} className="hover:text-white transition-colors">
                    {srv.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/services" className="text-[#B8F52A] hover:underline">
                  All {services.length} services
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold text-white">Contact</h3>
            <ul className="mt-4 space-y-3 text-[14px] text-[#A3A3A0]">
              <li>
                <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2.5 hover:text-white transition-colors">
                  <Mail className="h-4 w-4 text-[#B8F52A]" />
                  {settings.email}
                </a>
              </li>
              {settings.phone && (
                <li>
                  <a href={`tel:${settings.phone}`} className="inline-flex items-center gap-2.5 hover:text-white transition-colors">
                    <Phone className="h-4 w-4 text-[#B8F52A]" />
                    {settings.phone}
                  </a>
                </li>
              )}
              {waUrl && (
                <li>
                  <a href={waUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2.5 hover:text-[#B8F52A] transition-colors">
                    <MessageCircle className="h-4 w-4 text-[#B8F52A]" />
                    Chat on WhatsApp
                  </a>
                </li>
              )}
              <li className="pt-1 text-[13px] text-[#7F7F7C]">{settings.address}</li>
            </ul>
            <div className="mt-6">
              <Link
                to="/contact"
                className="yv-btn-sheen inline-flex items-center justify-center rounded-xl bg-[#B8F52A] px-5 py-2.5 text-[13px] font-semibold text-[#111111] transition-colors hover:bg-[#8FCB18]"
              >
                Start a Conversation
              </Link>
            </div>
          </div>
          </div>
        </ScrollReveal>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-[13px] text-[#8F8F8B] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {settings.agencyName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link>
            <Link to="/admin" className="hover:text-white transition-colors">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
