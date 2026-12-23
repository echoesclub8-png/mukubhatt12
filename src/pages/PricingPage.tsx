import { Check } from 'lucide-react';
import React from 'react';
import { ScrollReveal } from '../components/MotionPrimitives';
import { useSeo } from '../lib/seo';
import type { PricingPackage } from '../shared/types';

export const PricingPage: React.FC<{
  packages: PricingPackage[];
  onOpenQuote: (service?: string, type?: 'Project Enquiry' | 'Custom Quote') => void;
}> = ({ packages, onOpenQuote }) => {
  useSeo({
    title: 'Pricing & Packages',
    description:
      'Transparent starting packages for website development, SEO, social media marketing, and integrated digital marketing from YouthVerse.',
    path: '/pricing',
  });

  return (
    <div className="bg-[#F5F5F3]">
      <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:py-20">
        <p className="text-[13px] font-medium text-[#777777]">Pricing & Packages</p>
        <h1 className="mt-3 max-w-3xl text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.08] text-[#111111]">
          Transparent starting scopes built to fit your stage.
        </h1>
        <p className="mt-4 max-w-2xl text-[16px] text-[#555555]">
          Final pricing depends on page count, integrations, channels, and content volume. Use any package below as a baseline or request a custom quotation.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {packages.map((pkg, idx) => (
            <ScrollReveal key={pkg.id} delay={idx * 70}>
              <div
                className={`flex h-full flex-col justify-between rounded-2xl p-8 ${
                  pkg.recommended
                    ? 'yv-card-lift-dark bg-[#080A0A] text-white'
                    : 'yv-card-lift border border-[#E7E7E4] bg-white text-[#111111]'
                }`}
              >
                <div>
                  <div className={`text-[12px] font-medium ${pkg.recommended ? 'text-[#B8F52A]' : 'text-[#777777]'}`}>
                    {pkg.serviceGroup}
                  </div>
                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-[26px] font-bold">{pkg.name}</h2>
                    <span className="font-mono text-[22px] font-semibold tabular-nums">{pkg.priceLabel}</span>
                  </div>
                  <p className={`mt-1 text-[13px] ${pkg.recommended ? 'text-[#A3A3A0]' : 'text-[#777777]'}`}>
                    {pkg.audience} · {pkg.billingCycle} · {pkg.timeline}
                  </p>
                  <p className={`mt-4 text-[14px] leading-relaxed ${pkg.recommended ? 'text-[#C8C8C4]' : 'text-[#555555]'}`}>
                    {pkg.summary}
                  </p>
                  <ul className={`mt-6 space-y-2.5 border-t pt-6 text-[14px] ${pkg.recommended ? 'border-white/10 text-[#EAEAE6]' : 'border-[#E7E7E4] text-[#333333]'}`}>
                    {pkg.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8FCB18]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenQuote(pkg.serviceGroup, 'Custom Quote')}
                  className={`yv-btn-sheen mt-8 w-full rounded-xl px-5 py-3 text-[14px] font-semibold transition-colors ${
                    pkg.recommended
                      ? 'bg-[#B8F52A] text-[#111111] hover:bg-[#8FCB18]'
                      : 'bg-[#080A0A] text-[#B8F52A] hover:opacity-90'
                  }`}
                >
                  Request Custom Quotation
                </button>
              </div>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal variant="scale" delay={80}>
          <div className="mt-12 rounded-2xl border border-[#E7E7E4] bg-white p-8 text-center sm:p-10">
            <h3 className="text-[22px] font-bold text-[#111111]">Need a combined or enterprise scope?</h3>
            <p className="mx-auto mt-2 max-w-xl text-[14px] text-[#666666]">
              We assemble multi-service retainers blending engineering, SEO, paid acquisition, and design support with single-point Client Portal tracking.
            </p>
            <button
              type="button"
              onClick={() => onOpenQuote('Custom Multi-Service Package', 'Custom Quote')}
              className="yv-btn-sheen mt-5 rounded-xl bg-[#B8F52A] px-6 py-3 text-[14px] font-semibold text-[#111111] hover:bg-[#8FCB18]"
            >
              Build a Custom Quote
            </button>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
};
