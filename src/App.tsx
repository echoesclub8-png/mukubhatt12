import { Loader2 } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { ChatWidget } from './components/ChatWidget';
import { Footer } from './components/Footer';
import { LeadModal } from './components/LeadModal';
import { ScrollProgressBar } from './components/MotionPrimitives';
import { Navbar } from './components/Navbar';
import { apiRequest } from './lib/api';
import { RouterProvider, useRouter } from './lib/router';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { BlogPage } from './pages/BlogPage';
import { CaseStudiesPage } from './pages/CaseStudiesPage';
import { ClientPortalPage } from './pages/ClientPortalPage';
import { ContactPage } from './pages/ContactPage';
import { FaqPage } from './pages/FaqPage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';
import { PricingPage } from './pages/PricingPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { ServicesPage } from './pages/ServicesPage';
import type { BootstrapPayload } from './shared/types';

function AppShell() {
  const { path } = useRouter();
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [error, setError] = useState('');
  const [quoteModal, setQuoteModal] = useState<{
    open: boolean;
    service: string;
    type: 'Project Enquiry' | 'Custom Quote';
  }>({ open: false, service: 'Web Development', type: 'Project Enquiry' });

  const loadBootstrap = useCallback(async () => {
    try {
      const payload = await apiRequest<BootstrapPayload>('/api/bootstrap');
      setData(payload);
      setError('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load YouthVerse.');
    }
  }, []);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  const openQuote = useCallback(
    (service = 'General Consultation', type: 'Project Enquiry' | 'Custom Quote' = 'Project Enquiry') => {
      setQuoteModal({ open: true, service, type });
    },
    [],
  );

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F5F3] px-5 text-center">
        <h1 className="text-[24px] font-bold text-[#111111]">Unable to connect to YouthVerse</h1>
        <p className="mt-2 max-w-md text-[14px] text-[#777777]">{error}</p>
        <button
          type="button"
          onClick={loadBootstrap}
          className="mt-5 rounded-xl bg-[#B8F52A] px-5 py-2.5 text-[13px] font-semibold text-[#111111]"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F5F3] text-[#111111]">
        <div className="flex items-center gap-3 text-[14px] font-medium">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading YouthVerse...
        </div>
      </div>
    );
  }

  let page: React.ReactNode;
  if (path === '/') {
    page = <HomePage data={data} onOpenQuote={openQuote} />;
  } else if (path === '/about') {
    page = <AboutPage settings={data.settings} onOpenQuote={(s) => openQuote(s)} />;
  } else if (path === '/services') {
    page = <ServicesPage services={data.services} onOpenQuote={(s) => openQuote(s, 'Custom Quote')} />;
  } else if (path.startsWith('/services/')) {
    page = (
      <ServiceDetailPage
        slug={path.replace('/services/', '')}
        services={data.services}
        onOpenQuote={openQuote}
      />
    );
  } else if (path === '/portfolio') {
    page = <CaseStudiesPage projects={data.projects} mode="portfolio" onOpenQuote={(s) => openQuote(s)} />;
  } else if (path === '/case-studies') {
    page = <CaseStudiesPage projects={data.projects} mode="case-studies" onOpenQuote={(s) => openQuote(s)} />;
  } else if (path.startsWith('/case-studies/')) {
    page = (
      <CaseStudiesPage
        projects={data.projects}
        slug={path.replace('/case-studies/', '')}
        onOpenQuote={(s) => openQuote(s)}
      />
    );
  } else if (path === '/pricing') {
    page = <PricingPage packages={data.packages} onOpenQuote={openQuote} />;
  } else if (path === '/blog') {
    page = <BlogPage posts={data.blogPosts} />;
  } else if (path.startsWith('/blog/')) {
    page = <BlogPage posts={data.blogPosts} slug={path.replace('/blog/', '')} />;
  } else if (path === '/contact') {
    page = <ContactPage settings={data.settings} services={data.services} />;
  } else if (path === '/faq') {
    page = <FaqPage faqs={data.faqs} />;
  } else if (path === '/privacy') {
    page = <LegalPage variant="privacy" agencyName={data.settings.agencyName} email={data.settings.email} />;
  } else if (path === '/terms') {
    page = <LegalPage variant="terms" agencyName={data.settings.agencyName} email={data.settings.email} />;
  } else if (path === '/portal') {
    page = <ClientPortalPage />;
  } else if (path === '/admin') {
    page = <AdminDashboardPage onRefreshPublic={loadBootstrap} />;
  } else {
    page = <HomePage data={data} onOpenQuote={openQuote} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F3]">
      <ScrollProgressBar />
      <Navbar services={data.services} onOpenQuote={(s) => openQuote(s)} />
      <main className="flex-1 yv-page-enter" key={path}>
        {page}
      </main>
      <Footer settings={data.settings} services={data.services} />
      <LeadModal
        open={quoteModal.open}
        defaultService={quoteModal.service}
        defaultType={quoteModal.type}
        services={data.services}
        onClose={() => setQuoteModal((p) => ({ ...p, open: false }))}
      />
      <ChatWidget />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AppShell />
    </RouterProvider>
  );
}
