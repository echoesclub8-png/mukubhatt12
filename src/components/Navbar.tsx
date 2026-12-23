import { ChevronDown, Menu, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useRouter } from '../lib/router';
import type { ServiceItem } from '../shared/types';

interface NavbarProps {
  services: ServiceItem[];
  onOpenQuote: (context?: string) => void;
}

type DropdownKey = 'services' | 'agency' | 'resources' | null;

export const Navbar: React.FC<NavbarProps> = ({ services, onOpenQuote }) => {
  const { path } = useRouter();
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
  }, [path]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const toggle = (key: Exclude<DropdownKey, null>) => {
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  return (
    <header
      ref={navRef}
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-[#F5F5F3]/95 backdrop-blur-md border-b border-[#E7E7E4]'
          : 'bg-[#F5F5F3] border-b border-[#E7E7E4]/70'
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Clean single-element brand wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-[18px] font-bold tracking-[-0.03em] text-[#111111] whitespace-nowrap shrink-0"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect width="24" height="24" rx="6" fill="#080A0A" />
            <path d="M6.5 7.5L12 13L17.5 7.5" stroke="#B8F52A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 13V17.2" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          YouthVerse
        </Link>

        {/* Zone 2: Concise single-line navigation links with clean dropdowns */}
        <nav className="hidden lg:flex items-center gap-7 text-[14px] font-medium text-[#444444]" aria-label="Main navigation">
          {/* Services Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggle('services')}
              aria-expanded={openDropdown === 'services'}
              className={`inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 transition-colors hover:text-[#111111] ${
                path.startsWith('/services') ? 'text-[#111111] font-semibold' : ''
              }`}
            >
              Services
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openDropdown === 'services' ? 'rotate-180' : ''}`} />
            </button>
            {openDropdown === 'services' && (
              <div className="yv-dropdown-enter absolute left-1/2 top-full mt-2 w-[540px] -translate-x-1/2 rounded-2xl border border-[#E7E7E4] bg-white p-5 shadow-[0_18px_40px_-16px_rgba(8,10,10,0.14)]">
                <div className="mb-3 flex items-center justify-between border-b border-[#E7E7E4] pb-2.5">
                  <span className="text-[12px] font-medium text-[#777777]">Core capabilities</span>
                  <Link to="/services" className="text-[12px] font-semibold text-[#111111] hover:underline">
                    View all services
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {services.map((srv) => (
                    <Link
                      key={srv.id}
                      to={`/services/${srv.slug}`}
                      className="rounded-xl px-3 py-2.5 transition-colors hover:bg-[#F5F5F3]"
                    >
                      <div className="text-[13px] font-semibold text-[#111111]">{srv.title}</div>
                      <div className="mt-0.5 line-clamp-1 text-[12px] text-[#777777]">{srv.shortDescription}</div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Agency Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggle('agency')}
              aria-expanded={openDropdown === 'agency'}
              className={`inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 transition-colors hover:text-[#111111] ${
                path === '/about' || path === '/portfolio' || path === '/pricing' ? 'text-[#111111] font-semibold' : ''
              }`}
            >
              Agency
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openDropdown === 'agency' ? 'rotate-180' : ''}`} />
            </button>
            {openDropdown === 'agency' && (
              <div className="yv-dropdown-enter absolute left-0 top-full mt-2 w-[260px] rounded-2xl border border-[#E7E7E4] bg-white p-2.5 shadow-[0_18px_40px_-16px_rgba(8,10,10,0.14)]">
                <Link to="/about" className="block rounded-xl px-3.5 py-2.5 hover:bg-[#F5F5F3]">
                  <div className="text-[13px] font-semibold text-[#111111]">About YouthVerse</div>
                  <div className="text-[12px] text-[#777777]">Mission, values & approach</div>
                </Link>
                <Link to="/portfolio" className="block rounded-xl px-3.5 py-2.5 hover:bg-[#F5F5F3]">
                  <div className="text-[13px] font-semibold text-[#111111]">Portfolio</div>
                  <div className="text-[12px] text-[#777777]">Visual gallery & blueprints</div>
                </Link>
                <Link to="/pricing" className="block rounded-xl px-3.5 py-2.5 hover:bg-[#F5F5F3]">
                  <div className="text-[13px] font-semibold text-[#111111]">Pricing & Packages</div>
                  <div className="text-[12px] text-[#777777]">Indicative scopes & quotes</div>
                </Link>
                <div className="my-1.5 border-t border-[#E7E7E4]" />
                <Link to="/portal" className="block rounded-xl px-3.5 py-2.5 hover:bg-[#F5F5F3]">
                  <div className="text-[13px] font-semibold text-[#111111]">Client Portal</div>
                  <div className="text-[12px] text-[#777777]">Milestones, files & support</div>
                </Link>
                <Link to="/admin" className="block rounded-xl px-3.5 py-2.5 hover:bg-[#F5F5F3]">
                  <div className="text-[13px] font-semibold text-[#111111]">Admin Dashboard</div>
                  <div className="text-[12px] text-[#777777]">Leads, content & analytics</div>
                </Link>
              </div>
            )}
          </div>

          <Link
            to="/case-studies"
            className={`yv-nav-link py-2 whitespace-nowrap shrink-0 transition-colors hover:text-[#111111] ${
              path.startsWith('/case-studies') ? 'yv-nav-link-active text-[#111111] font-semibold' : ''
            }`}
          >
            Case Studies
          </Link>

          {/* Resources Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggle('resources')}
              aria-expanded={openDropdown === 'resources'}
              className={`inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 transition-colors hover:text-[#111111] ${
                path.startsWith('/blog') || path === '/faq' ? 'text-[#111111] font-semibold' : ''
              }`}
            >
              Resources
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openDropdown === 'resources' ? 'rotate-180' : ''}`} />
            </button>
            {openDropdown === 'resources' && (
              <div className="yv-dropdown-enter absolute left-0 top-full mt-2 w-[240px] rounded-2xl border border-[#E7E7E4] bg-white p-2.5 shadow-[0_18px_40px_-16px_rgba(8,10,10,0.14)]">
                <Link to="/blog" className="block rounded-xl px-3.5 py-2.5 hover:bg-[#F5F5F3]">
                  <div className="text-[13px] font-semibold text-[#111111]">Blog & Insights</div>
                  <div className="text-[12px] text-[#777777]">SEO, web & growth notes</div>
                </Link>
                <Link to="/faq" className="block rounded-xl px-3.5 py-2.5 hover:bg-[#F5F5F3]">
                  <div className="text-[13px] font-semibold text-[#111111]">FAQ</div>
                  <div className="text-[12px] text-[#777777]">Common questions answered</div>
                </Link>
                <Link to="/privacy" className="block rounded-xl px-3.5 py-2.5 hover:bg-[#F5F5F3]">
                  <div className="text-[13px] font-semibold text-[#111111]">Privacy Policy</div>
                </Link>
                <Link to="/terms" className="block rounded-xl px-3.5 py-2.5 hover:bg-[#F5F5F3]">
                  <div className="text-[13px] font-semibold text-[#111111]">Terms & Conditions</div>
                </Link>
              </div>
            )}
          </div>

          <Link
            to="/contact"
            className={`yv-nav-link py-2 whitespace-nowrap shrink-0 transition-colors hover:text-[#111111] ${
              path === '/contact' ? 'yv-nav-link-active text-[#111111] font-semibold' : ''
            }`}
          >
            Contact
          </Link>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenQuote('General Consultation')}
            className="yv-btn-sheen hidden sm:inline-flex items-center justify-center rounded-xl bg-[#B8F52A] px-5 py-2.5 text-[13px] font-semibold text-[#111111] hover:bg-[#8FCB18] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
          >
            Get Started
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E7E7E4] bg-white text-[#111111] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="yv-dropdown-enter border-t border-[#E7E7E4] bg-white px-5 pb-6 pt-4 lg:hidden">
          <div className="grid gap-1">
            {[
              { label: 'Home', to: '/' },
              { label: 'Services', to: '/services' },
              { label: 'About Us', to: '/about' },
              { label: 'Portfolio', to: '/portfolio' },
              { label: 'Case Studies', to: '/case-studies' },
              { label: 'Pricing & Packages', to: '/pricing' },
              { label: 'Blog & Insights', to: '/blog' },
              { label: 'FAQ', to: '/faq' },
              { label: 'Contact', to: '/contact' },
              { label: 'Client Portal', to: '/portal' },
              { label: 'Admin Dashboard', to: '/admin' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`flex min-h-[44px] items-center rounded-xl px-3.5 text-[15px] font-medium ${
                  path === item.to ? 'bg-[#F5F5F3] text-[#111111]' : 'text-[#444444] hover:bg-[#F5F5F3]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenQuote('General Consultation');
            }}
            className="mt-4 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#B8F52A] px-5 text-[14px] font-semibold text-[#111111]"
          >
            Get Started
          </button>
        </div>
      )}
    </header>
  );
};
