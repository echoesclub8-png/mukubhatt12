import { ArrowRight } from 'lucide-react';
import React from 'react';
import { ScrollReveal } from '../components/MotionPrimitives';
import { Link } from '../lib/router';
import { useSeo } from '../lib/seo';
import type { SiteSettings } from '../shared/types';
import aboutStudioImg from '../assets/images/youthverse_about_studio_1798029019749.jpg';

export const AboutPage: React.FC<{
  settings: SiteSettings;
  onOpenQuote: (service?: string) => void;
}> = ({ settings, onOpenQuote }) => {
  useSeo({
    title: 'About Us',
    description:
      'Learn how YouthVerse brings together web development, SEO, digital marketing, branding, and growth strategy under one transparent studio.',
    path: '/about',
  });

  return (
    <div className="bg-[#F5F5F3]">
      <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:py-20">
        <p className="text-[13px] font-medium text-[#777777]">About {settings.agencyName}</p>
        <h1 className="mt-3 max-w-3xl text-[clamp(2.2rem,4vw,3.5rem)] font-bold leading-[1.08] text-[#111111]">
          An integrated digital studio built for clarity and momentum.
        </h1>
        <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-[#555555]">
          YouthVerse unites engineering, creative direction, search optimization, and digital marketing inside one collaborative team so businesses no longer have to coordinate disconnected vendors.
        </p>

        <ScrollReveal variant="scale" delay={80}>
          <div className="group mt-12 overflow-hidden rounded-2xl bg-[#080A0A]">
            <img
              src={aboutStudioImg}
              alt="YouthVerse multidisciplinary engineering and design team"
              referrerPolicy="no-referrer"
              className="h-[340px] w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 sm:h-[440px]"
            />
          </div>
        </ScrollReveal>

        <div className="mt-14 grid gap-8 border-t border-[#E7E7E4] pt-10 md:grid-cols-3">
          <ScrollReveal delay={0}>
            <div>
              <h2 className="text-[18px] font-bold text-[#111111]">01. Design with restraint</h2>
              <p className="mt-2.5 text-[14px] leading-relaxed text-[#666666]">
                Strong typography, structured layouts, and honest visual hierarchy outperform noisy templates every time.
              </p>
            </div>
          </ScrollReveal>
          <ScrollReveal delay={80}>
            <div>
              <h2 className="text-[18px] font-bold text-[#111111]">02. Engineer for speed</h2>
              <p className="mt-2.5 text-[14px] leading-relaxed text-[#666666]">
                We deliver clean TypeScript applications tuned for responsiveness, Core Web Vitals, accessibility, and search indexing.
              </p>
            </div>
          </ScrollReveal>
          <ScrollReveal delay={160}>
            <div>
              <h2 className="text-[18px] font-bold text-[#111111]">03. Report with honesty</h2>
              <p className="mt-2.5 text-[14px] leading-relaxed text-[#666666]">
                No fabricated counters, no vanity scorecards, and no unverified reviews — just transparent work tracked in your portal.
              </p>
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal variant="scale" delay={100}>
          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#080A0A] p-8 text-white sm:flex-row sm:items-center sm:p-10">
            <div>
              <h3 className="text-[24px] font-bold">Ready to work with YouthVerse?</h3>
              <p className="mt-1.5 text-[14px] text-[#A3A3A0]">Explore our capabilities or schedule a brief scoping call.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenQuote('General Consultation')}
                className="yv-btn-sheen inline-flex items-center gap-2 rounded-xl bg-[#B8F52A] px-5 py-2.5 text-[13px] font-semibold text-[#111111] hover:bg-[#8FCB18]"
              >
                Schedule a Call
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link to="/services" className="yv-btn-sheen rounded-xl border border-white/20 px-5 py-2.5 text-[13px] font-semibold text-white hover:border-[#B8F52A]">
                Explore Services
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
};
