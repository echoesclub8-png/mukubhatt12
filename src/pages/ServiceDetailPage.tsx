import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import React from 'react';
import { ScrollReveal } from '../components/MotionPrimitives';
import { ServiceIcon } from '../components/ServiceIcon';
import { Link } from '../lib/router';
import { useSeo } from '../lib/seo';
import type { ServiceItem } from '../shared/types';

export const ServiceDetailPage: React.FC<{
  slug: string;
  services: ServiceItem[];
  onOpenQuote: (service?: string, type?: 'Project Enquiry' | 'Custom Quote') => void;
}> = ({ slug, services, onOpenQuote }) => {
  const service = services.find((s) => s.slug === slug);

  useSeo({
    title: service ? service.title : 'Service Not Found',
    description: service ? service.shortDescription : 'Explore YouthVerse core digital services.',
    path: `/services/${slug}`,
  });

  if (!service) {
    return (
      <div className="mx-auto max-w-[900px] px-5 py-24 text-center">
        <h1 className="text-[32px] font-bold text-[#111111]">Service not found</h1>
        <Link to="/services" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#080A0A] px-5 py-2.5 text-[13px] font-semibold text-[#B8F52A]">
          Back to Services
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F5F3]">
      <section className="mx-auto max-w-[1160px] px-5 py-14 sm:px-8 lg:py-20">
        <Link to="/services" className="inline-flex items-center gap-2 text-[13px] font-medium text-[#777777] hover:text-[#111111]">
          <ArrowLeft className="h-4 w-4" />
          All Services
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.35fr_0.65fr]">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#080A0A] text-[#B8F52A]">
                <ServiceIcon name={service.icon} className="h-5 w-5" />
              </div>
              <div className="text-[13px] text-[#777777]">
                {service.index} · {service.category} · {service.timeline}
              </div>
            </div>
            <h1 className="mt-5 text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.08] text-[#111111]">
              {service.title}
            </h1>
            <p className="mt-5 text-[16px] leading-[1.7] text-[#444444]">{service.description}</p>

            <ScrollReveal>
              <div className="mt-10 rounded-2xl border border-[#E7E7E4] bg-white p-7">
                <h2 className="text-[20px] font-bold text-[#111111]">What is included</h2>
                <ul className="mt-4 space-y-3">
                  {service.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-3 text-[15px] text-[#333333]">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-[#8FCB18]" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>

            <div className="mt-8">
              <h2 className="text-[20px] font-bold text-[#111111]">Delivery Steps</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {service.process.map((p, i) => (
                  <ScrollReveal key={p.step} delay={i * 60}>
                    <div className="yv-card-lift h-full rounded-2xl border border-[#E7E7E4] bg-white p-5">
                      <div className="font-mono text-[12px] text-[#777777]">0{i + 1}.</div>
                      <h3 className="mt-1.5 text-[16px] font-bold text-[#111111]">{p.step}</h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[#666666]">{p.detail}</p>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </div>

            {service.faqs.length > 0 && (
              <div className="mt-8 space-y-3">
                <h2 className="text-[20px] font-bold text-[#111111]">Service FAQs</h2>
                {service.faqs.map((f, i) => (
                  <ScrollReveal key={f.question} delay={i * 55}>
                    <div className="yv-card-lift rounded-2xl border border-[#E7E7E4] bg-white p-5">
                      <h3 className="text-[15px] font-semibold text-[#111111]">{f.question}</h3>
                      <p className="mt-1.5 text-[14px] text-[#666666]">{f.answer}</p>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            )}
          </div>

          <aside className="space-y-5">
            <div className="rounded-2xl bg-[#080A0A] p-7 text-white">
              <div className="text-[12px] text-[#B8F52A]">Engagement Overview</div>
              <div className="mt-4 space-y-3 border-b border-white/10 pb-5 text-[14px]">
                <div className="flex justify-between">
                  <span className="text-[#A3A3A0]">Model</span>
                  <span className="font-medium">{service.startingFrom}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A3A3A0]">Typical Timeline</span>
                  <span className="font-medium">{service.timeline}</span>
                </div>
              </div>
              <h3 className="mt-5 text-[14px] font-semibold">Target Outcomes</h3>
              <ul className="mt-3 space-y-2 text-[13px] text-[#C8C8C4]">
                {service.outcomes.map((o) => (
                  <li key={o} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B8F52A]" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => onOpenQuote(service.title, 'Custom Quote')}
                className="yv-btn-sheen mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#B8F52A] px-5 py-3 text-[13px] font-semibold text-[#111111] hover:bg-[#8FCB18]"
              >
                Request Custom Quote
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
