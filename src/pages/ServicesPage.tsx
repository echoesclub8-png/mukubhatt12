import { ArrowRight } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { ScrollReveal } from '../components/MotionPrimitives';
import { ServiceIcon } from '../components/ServiceIcon';
import { Link } from '../lib/router';
import { useSeo } from '../lib/seo';
import type { ServiceCategory, ServiceItem } from '../shared/types';

export const ServicesPage: React.FC<{
  services: ServiceItem[];
  onOpenQuote: (service?: string) => void;
}> = ({ services, onOpenQuote }) => {
  useSeo({
    title: 'Digital Services',
    description:
      'Explore YouthVerse core services across web development, SEO, digital marketing, paid ads, UI/UX design, branding, growth systems, and maintenance.',
    path: '/services',
  });

  const [filter, setFilter] = useState<'All' | ServiceCategory>('All');
  const filtered = useMemo(
    () => (filter === 'All' ? services : services.filter((s) => s.category === filter)),
    [services, filter],
  );

  return (
    <div className="bg-[#F5F5F3]">
      <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:py-20">
        <p className="text-[13px] font-medium text-[#777777]">Services</p>
        <h1 className="mt-3 max-w-3xl text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.08] text-[#111111]">
          End-to-end digital capabilities under one roof.
        </h1>
        <p className="mt-4 max-w-2xl text-[16px] text-[#555555]">
          Engage YouthVerse for a focused single sprint or combine web engineering, search, branding, and marketing into a unified roadmap.
        </p>

        <div className="mt-8 flex flex-wrap gap-2">
          {(['All', 'Engineering', 'Marketing', 'Design', 'Growth'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`min-h-[40px] rounded-xl px-4 text-[13px] font-medium transition-colors ${
                filter === cat ? 'bg-[#080A0A] text-[#B8F52A]' : 'bg-white border border-[#E7E7E4] text-[#444444] hover:text-[#111111]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div key={filter} className="yv-panel-swap mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((srv, idx) => (
            <ScrollReveal key={srv.id} delay={idx * 55}>
              <div className="yv-card-lift group flex h-full flex-col justify-between rounded-2xl border border-[#E7E7E4] bg-white p-7 hover:border-[#111111]">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F5F3] text-[#111111] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#B8F52A]">
                      <ServiceIcon name={srv.icon} className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-[12px] text-[#777777] tabular-nums">
                      {srv.index} · {srv.category}
                    </span>
                  </div>
                  <h2 className="mt-5 text-[21px] font-bold text-[#111111]">{srv.title}</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#666666]">{srv.shortDescription}</p>
                  <div className="mt-4 text-[12px] text-[#777777]">
                    {srv.startingFrom} <span aria-hidden="true">·</span> {srv.timeline}
                  </div>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-[#E7E7E4] pt-4">
                  <Link to={`/services/${srv.slug}`} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#111111] hover:underline">
                    View Details
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => onOpenQuote(srv.title)}
                    className="text-[13px] font-medium text-[#555555] transition-colors hover:text-[#111111]"
                  >
                    Request Quote
                  </button>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>
    </div>
  );
};
