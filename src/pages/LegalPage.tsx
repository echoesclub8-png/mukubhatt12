import React from 'react';
import { useSeo } from '../lib/seo';

export const LegalPage: React.FC<{ variant: 'privacy' | 'terms'; agencyName: string; email: string }> = ({
  variant,
  agencyName,
  email,
}) => {
  const isPrivacy = variant === 'privacy';
  useSeo({
    title: isPrivacy ? 'Privacy Policy' : 'Terms & Conditions',
    description: isPrivacy
      ? `How ${agencyName} handles enquiry details, portal account data, and privacy protections.`
      : `Terms governing digital services, proposals, ownership, and platform usage for ${agencyName}.`,
    path: isPrivacy ? '/privacy' : '/terms',
  });

  return (
    <div className="bg-[#F5F5F3]">
      <div className="mx-auto max-w-[800px] px-5 py-16 sm:px-8 lg:py-20">
        <p className="text-[13px] font-medium text-[#777777]">Legal</p>
        <h1 className="mt-2 text-[clamp(2rem,3.6vw,3rem)] font-bold text-[#111111]">
          {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
        </h1>
        <p className="mt-2 text-[13px] text-[#777777]">Effective date: December 2026</p>

        <div className="mt-10 space-y-6 rounded-2xl border border-[#E7E7E4] bg-white p-8 text-[15px] leading-[1.7] text-[#333333]">
          {isPrivacy ? (
            <>
              <section>
                <h2 className="text-[18px] font-bold text-[#111111]">1. Information We Collect</h2>
                <p className="mt-2">
                  When you submit an enquiry, request a quotation, leave a review, or register for the {agencyName} Client Portal, we collect only the details you provide — such as your name, email address, company name, phone number, and project brief.
                </p>
              </section>
              <section>
                <h2 className="text-[18px] font-bold text-[#111111]">2. How We Use Information</h2>
                <p className="mt-2">
                  We use submitted information strictly to respond to enquiries, prepare proposals, coordinate project milestones, and provide Client Portal support. We do not sell personal contact details to third parties.
                </p>
              </section>
              <section>
                <h2 className="text-[18px] font-bold text-[#111111]">3. Security & Account Protection</h2>
                <p className="mt-2">
                  Passwords created for Client Portal or Admin access are salted and hashed on our server using scrypt. Session tokens remain in memory and are never written to third-party marketing scripts.
                </p>
              </section>
              <section>
                <h2 className="text-[18px] font-bold text-[#111111]">4. Contact & Removal Requests</h2>
                <p className="mt-2">
                  To update or request deletion of your contact or portal information, email us at{' '}
                  <a href={`mailto:${email}`} className="font-semibold text-[#111111] underline">{email}</a>.
                </p>
              </section>
            </>
          ) : (
            <>
              <section>
                <h2 className="text-[18px] font-bold text-[#111111]">1. Services & Proposals</h2>
                <p className="mt-2">
                  All indicative pricing shown on the website serves as an initial planning reference. Exact deliverables, schedules, and payment milestones are confirmed in a written project proposal signed by both parties.
                </p>
              </section>
              <section>
                <h2 className="text-[18px] font-bold text-[#111111]">2. Intellectual Property</h2>
                <p className="mt-2">
                  Upon completion and final settlement of project fees, clients receive full ownership rights to custom deliverables prepared exclusively for their engagement, excluding pre-existing open-source frameworks and third-party licensed assets.
                </p>
              </section>
              <section>
                <h2 className="text-[18px] font-bold text-[#111111]">3. Client Portal & Acceptable Use</h2>
                <p className="mt-2">
                  Portal credentials are intended solely for authorized client stakeholders. Users agree not to attempt unauthorized access, upload malicious links, or misuse automated chat endpoints.
                </p>
              </section>
              <section>
                <h2 className="text-[18px] font-bold text-[#111111]">4. Contact</h2>
                <p className="mt-2">
                  Questions regarding these terms may be sent to{' '}
                  <a href={`mailto:${email}`} className="font-semibold text-[#111111] underline">{email}</a>.
                </p>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
