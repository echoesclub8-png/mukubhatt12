import { CheckCircle2, Loader2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import React, { useState } from 'react';
import { ScrollReveal } from '../components/MotionPrimitives';
import { apiRequest } from '../lib/api';
import { useSeo } from '../lib/seo';
import type { ServiceItem, SiteSettings } from '../shared/types';

export const ContactPage: React.FC<{
  settings: SiteSettings;
  services: ServiceItem[];
}> = ({ settings, services }) => {
  useSeo({
    title: 'Contact Us',
    description:
      'Start a project enquiry, request a custom quotation, or chat on WhatsApp with YouthVerse – Technology & Digital Solutions.',
    path: '/contact',
  });

  const [type, setType] = useState<'Contact' | 'Project Enquiry' | 'Custom Quote'>('Project Enquiry');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [service, setService] = useState('Web Development');
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ message: string; whatsappUrl: string } | null>(null);

  const waNumber = settings.whatsappNumber.replace(/\D/g, '');
  const directWa = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent('Hello YouthVerse, I would like to discuss a project.')}`
    : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest<{ message: string; whatsappUrl: string }>('/api/leads', {
        method: 'POST',
        body: JSON.stringify({ type, name, email, phone, company, service, budget, message }),
      });
      setResult({ message: data.message, whatsappUrl: data.whatsappUrl });
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setBudget('');
      setMessage('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F5F5F3]">
      <section className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-[13px] font-medium text-[#777777]">Contact YouthVerse</p>
            <h1 className="mt-3 text-[clamp(2.2rem,3.8vw,3.2rem)] font-bold leading-[1.08] text-[#111111]">
              Let’s discuss your next digital move.
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-[#555555]">
              Tell us about your website, SEO roadmap, campaign goals, or custom software requirements. Every enquiry routes directly into our Lead Management workspace.
            </p>

            <div className="mt-8 space-y-4 border-t border-[#E7E7E4] pt-8 text-[14px]">
              <a href={`mailto:${settings.email}`} className="flex items-center gap-3 text-[#111111] hover:underline">
                <Mail className="h-4 w-4 text-[#8FCB18]" />
                {settings.email}
              </a>
              {settings.phone && (
                <a href={`tel:${settings.phone}`} className="flex items-center gap-3 text-[#111111] hover:underline">
                  <Phone className="h-4 w-4 text-[#8FCB18]" />
                  {settings.phone}
                </a>
              )}
              <div className="flex items-center gap-3 text-[#555555]">
                <MapPin className="h-4 w-4 text-[#8FCB18]" />
                {settings.address}
              </div>
            </div>

            {directWa && (
              <a
                href={directWa}
                target="_blank"
                rel="noreferrer"
                className="yv-btn-sheen mt-8 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#080A0A] px-5 py-3 text-[14px] font-semibold text-[#B8F52A] hover:opacity-90"
              >
                <MessageCircle className="h-4 w-4" />
                Chat directly on WhatsApp
              </a>
            )}
          </div>

          <ScrollReveal variant="right" delay={80}>
            <div className="rounded-2xl border border-[#E7E7E4] bg-white p-7 sm:p-9">
              {result ? (
                <div className="yv-panel-swap py-10 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#8FCB18]" />
                <h2 className="mt-4 text-[24px] font-bold text-[#111111]">Message received</h2>
                <p className="mx-auto mt-2 max-w-md text-[14px] text-[#666666]">{result.message}</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {result.whatsappUrl && (
                    <a
                      href={result.whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#B8F52A] px-5 py-2.5 text-[13px] font-semibold text-[#111111]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Follow up on WhatsApp
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setResult(null)}
                    className="rounded-xl border border-[#E7E7E4] px-5 py-2.5 text-[13px] font-semibold text-[#111111]"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(['Project Enquiry', 'Custom Quote', 'Contact'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setType(t)}
                      className={`rounded-xl px-3.5 py-2 text-[12px] font-semibold transition-colors ${
                        type === t ? 'bg-[#080A0A] text-[#B8F52A]' : 'bg-[#F5F5F3] text-[#555555]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name *"
                    className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Work email *"
                    className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone / WhatsApp"
                    className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                  <input
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Company name"
                    className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
                  >
                    <option value="General Consultation">General Consultation</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
                  >
                    <option value="">Estimated budget</option>
                    <option value="Under $1,500">Under $1,500</option>
                    <option value="$1,500 – $5,000">$1,500 – $5,000</option>
                    <option value="$5,000 – $15,000">$5,000 – $15,000</option>
                    <option value="$15,000+">$15,000+</option>
                  </select>
                </div>

                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your goals, timeline, and links to any existing website or channels *"
                  className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px] focus:border-[#111111] focus:bg-white focus:outline-none"
                />

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="yv-btn-sheen inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#B8F52A] px-6 py-3 text-[14px] font-semibold text-[#111111] hover:bg-[#8FCB18] disabled:opacity-50"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Submit Enquiry
                </button>
              </form>
            )}
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
};
