import { CheckCircle2, Loader2, MessageCircle, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import type { ServiceItem } from '../shared/types';

interface LeadModalProps {
  open: boolean;
  defaultService?: string;
  defaultType?: 'Project Enquiry' | 'Custom Quote';
  services: ServiceItem[];
  onClose: () => void;
}

export const LeadModal: React.FC<LeadModalProps> = ({
  open,
  defaultService = 'Web Development',
  defaultType = 'Project Enquiry',
  services,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [service, setService] = useState(defaultService);
  const [budget, setBudget] = useState('');
  const [timeline, setTimeline] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState<{ message: string; whatsappUrl: string } | null>(null);

  useEffect(() => {
    setService(defaultService || 'Web Development');
    setError('');
    setSuccess(null);
  }, [defaultService, open]);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in your name, email address, and project goals.');
      return;
    }
    setLoading(true);
    try {
      const data = await apiRequest<{ message: string; whatsappUrl: string }>('/api/leads', {
        method: 'POST',
        body: JSON.stringify({
          type: defaultType,
          name,
          email,
          phone,
          company,
          service,
          budget,
          timeline,
          message,
        }),
      });
      setSuccess({ message: data.message, whatsappUrl: data.whatsappUrl });
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setBudget('');
      setTimeline('');
      setMessage('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to submit enquiry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="yv-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#080A0A]/65 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={defaultType}
        className="yv-modal-enter relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E7E7E4] bg-white p-6 sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E7E7E4] text-[#444444] hover:text-[#111111]"
        >
          <X className="h-4 w-4" />
        </button>

        {success ? (
          <div className="py-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#B8F52A]/30 text-[#111111]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="text-[24px] font-bold text-[#111111]">Enquiry received</h3>
            <p className="mx-auto mt-2 max-w-md text-[15px] text-[#777777]">{success.message}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {success.whatsappUrl && (
                <a
                  href={success.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#B8F52A] px-5 py-2.5 text-[14px] font-semibold text-[#111111] hover:bg-[#8FCB18]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Continue on WhatsApp
                </a>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#E7E7E4] px-5 py-2.5 text-[14px] font-medium text-[#111111] hover:bg-[#F5F5F3]"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-[12px] font-medium text-[#777777]">
              YouthVerse · {defaultType}
            </p>
            <h3 className="mt-1 text-[26px] font-bold text-[#111111]">
              {defaultType === 'Custom Quote' ? 'Request a Custom Quotation' : 'Schedule a Discovery Call'}
            </h3>
            <p className="mt-1.5 text-[14px] text-[#777777]">
              Share your goals, timeline, and service scope. We respond with a clear plan and transparent estimate.
            </p>

            <form onSubmit={submit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[13px] font-medium text-[#111111]">Full Name *</span>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[13px] font-medium text-[#111111]">Work Email *</span>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="mt-1.5 w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[13px] font-medium text-[#111111]">Company</span>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Organization name"
                    className="mt-1.5 w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[13px] font-medium text-[#111111]">Phone / WhatsApp</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 ..."
                    className="mt-1.5 w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block sm:col-span-1">
                  <span className="text-[13px] font-medium text-[#111111]">Service</span>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3 py-2.5 text-[14px] focus:border-[#111111] focus:bg-white focus:outline-none"
                  >
                    <option value="General Consultation">General Consultation</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[13px] font-medium text-[#111111]">Est. Budget</span>
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3 py-2.5 text-[14px] focus:border-[#111111] focus:bg-white focus:outline-none"
                  >
                    <option value="">Select range</option>
                    <option value="Under $1,500">Under $1,500</option>
                    <option value="$1,500 – $5,000">$1,500 – $5,000</option>
                    <option value="$5,000 – $15,000">$5,000 – $15,000</option>
                    <option value="$15,000+">$15,000+</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-[13px] font-medium text-[#111111]">Timeline</span>
                  <select
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3 py-2.5 text-[14px] focus:border-[#111111] focus:bg-white focus:outline-none"
                  >
                    <option value="">Flexible</option>
                    <option value="Immediate (2–4 wks)">Immediate (2–4 wks)</option>
                    <option value="1–2 Months">1–2 Months</option>
                    <option value="Quarterly Planning">Quarterly Planning</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="text-[13px] font-medium text-[#111111]">Project Brief *</span>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your website, campaign, or business goals..."
                  className="mt-1.5 w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </label>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#B8F52A] px-6 py-3 text-[14px] font-semibold text-[#111111] transition-colors hover:bg-[#8FCB18] disabled:opacity-50"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Enquiry
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
