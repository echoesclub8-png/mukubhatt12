import { ChevronDown, Search } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useSeo } from '../lib/seo';
import type { FaqItem } from '../shared/types';

export const FaqPage: React.FC<{ faqs: FaqItem[] }> = ({ faqs }) => {
  useSeo({
    title: 'FAQ',
    description: 'Answers to common questions about YouthVerse digital services, pricing, workflow, ownership, and the Client Portal.',
    path: '/faq',
  });

  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string>(faqs[0]?.id || '');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return faqs;
    return faqs.filter(
      (f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q) || f.category.toLowerCase().includes(q),
    );
  }, [faqs, query]);

  return (
    <div className="bg-[#F5F5F3]">
      <section className="mx-auto max-w-[960px] px-5 py-16 sm:px-8 lg:py-20">
        <p className="text-[13px] font-medium text-[#777777]">Frequently Asked Questions</p>
        <h1 className="mt-3 text-[clamp(2.2rem,3.8vw,3.2rem)] font-bold text-[#111111]">
          Clear answers before we begin.
        </h1>

        <div className="relative mt-8">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions..."
            className="w-full rounded-xl border border-[#E7E7E4] bg-white py-3 pl-11 pr-4 text-[14px] focus:border-[#111111] focus:outline-none"
          />
        </div>

        <div className="mt-8 divide-y divide-[#E7E7E4] rounded-2xl border border-[#E7E7E4] bg-white">
          {filtered.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? '' : faq.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#FAFAF8]"
                >
                  <div>
                    <div className="text-[11px] font-medium text-[#777777]">{faq.category}</div>
                    <div className="mt-0.5 text-[15px] font-semibold text-[#111111]">{faq.question}</div>
                  </div>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-[#777777] transition-transform duration-300 ${isOpen ? 'rotate-180 text-[#111111]' : ''}`} />
                </button>
                {isOpen && <div className="yv-accordion-body px-6 pb-5 text-[14px] leading-relaxed text-[#666666]">{faq.answer}</div>}
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="px-6 py-10 text-center text-[14px] text-[#777777]">No matching questions found.</div>
          )}
        </div>
      </section>
    </div>
  );
};
