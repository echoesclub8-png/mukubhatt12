import {
  BarChart3,
  Briefcase,
  Check,
  Download,
  FileText,
  FolderKanban,
  Inbox,
  Layers,
  LifeBuoy,
  Loader2,
  LogOut,
  MessageSquareQuote,
  Package,
  Settings,
  Trash2,
  Users,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { apiRequest, getAdminToken, setAdminToken } from '../lib/api';
import { useSeo } from '../lib/seo';
import type {
  BlogPost,
  ClientProject,
  LeadItem,
  LeadStatus,
  PricingPackage,
  ProjectCategory,
  ProjectItem,
  SafeUser,
  ServiceItem,
  SiteSettings,
  SupportTicket,
  TestimonialItem,
} from '../shared/types';

interface AdminOverview {
  settings: SiteSettings;
  clients: SafeUser[];
  leads: LeadItem[];
  services: ServiceItem[];
  projects: ProjectItem[];
  packages: PricingPackage[];
  blogPosts: BlogPost[];
  testimonials: TestimonialItem[];
  clientProjects: ClientProject[];
  tickets: SupportTicket[];
  analytics: {
    totalLeads: number;
    newLeads: number;
    totalClients: number;
    activeClientProjects: number;
    pendingTestimonials: number;
    openTickets: number;
    leadBreakdown: Record<string, number>;
  };
}

type AdminSection =
  | 'overview'
  | 'leads'
  | 'clients'
  | 'projects'
  | 'services'
  | 'packages'
  | 'blog'
  | 'testimonials'
  | 'tickets'
  | 'settings';

export const AdminDashboardPage: React.FC<{ onRefreshPublic: () => void }> = ({ onRefreshPublic }) => {
  useSeo({
    title: 'Admin Dashboard',
    description: 'YouthVerse agency administration console for leads, clients, projects, blog content, testimonials, and verified site settings.',
    path: '/admin',
  });

  const [adminStatus, setAdminStatus] = useState<{ configuredViaEnv: boolean; claimed: boolean } | null>(null);
  const [authed, setAuthed] = useState(Boolean(getAdminToken()));
  const [authEmail, setAuthEmail] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [section, setSection] = useState<AdminSection>('overview');
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Form states
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjCat, setNewProjCat] = useState<ProjectCategory>('Web Development');
  const [newProjSummary, setNewProjSummary] = useState('');
  const [newProjImg, setNewProjImg] = useState('');
  const [newProjBlueprint, setNewProjBlueprint] = useState(false);

  const [newSrvTitle, setNewSrvTitle] = useState('');
  const [newSrvDesc, setNewSrvDesc] = useState('');
  const [newSrvTimeline, setNewSrvTimeline] = useState('3–6 Weeks');

  const [newPkgName, setNewPkgName] = useState('');
  const [newPkgGroup, setNewPkgGroup] = useState<PricingPackage['serviceGroup']>('Website Development');
  const [newPkgPrice, setNewPkgPrice] = useState('');
  const [newPkgSummary, setNewPkgSummary] = useState('');

  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostTopic, setNewPostTopic] = useState<BlogPost['topic']>('SEO Strategies');
  const [newPostExcerpt, setNewPostExcerpt] = useState('');
  const [newPostBody, setNewPostBody] = useState('');

  const [newCprjEmail, setNewCprjEmail] = useState('');
  const [newCprjTitle, setNewCprjTitle] = useState('');
  const [newCprjService, setNewCprjService] = useState('Web Development');
  const [newCprjLaunch, setNewCprjLaunch] = useState('');

  const [settingsDraft, setSettingsDraft] = useState<SiteSettings | null>(null);
  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});

  const flash = (msg: string) => {
    setFeedback(msg);
    setError('');
    setTimeout(() => setFeedback(''), 3200);
  };

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<AdminOverview>('/api/admin/overview', { auth: 'admin' });
      setData(res);
      setSettingsDraft(res.settings);
      if (!newCprjEmail && res.clients[0]) {
        setNewCprjEmail(res.clients[0].email);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load admin overview.');
      if (err instanceof Error && err.message.toLowerCase().includes('session')) {
        setAdminToken(null);
        setAuthed(false);
      }
    } finally {
      setLoading(false);
    }
  }, [newCprjEmail]);

  useEffect(() => {
    apiRequest<{ configuredViaEnv: boolean; claimed: boolean }>('/api/auth/admin-status')
      .then(setAdminStatus)
      .catch(() => {});
    if (getAdminToken()) {
      loadOverview();
    }
  }, [loadOverview]);

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    const isClaim = adminStatus && !adminStatus.configuredViaEnv && !adminStatus.claimed;
    try {
      const res = await apiRequest<{ token: string }>(
        isClaim ? '/api/auth/admin-claim' : '/api/auth/admin-login',
        {
          method: 'POST',
          body: JSON.stringify(
            isClaim
              ? { name: authName || 'YouthVerse Admin', email: authEmail, password: authPassword }
              : { email: authEmail, password: authPassword },
          ),
        },
      );
      setAdminToken(res.token);
      setAuthed(true);
      setAuthPassword('');
      if (isClaim) setAdminStatus({ configuredViaEnv: false, claimed: true });
      await loadOverview();
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const exportLeadsCsv = () => {
    if (!data || data.leads.length === 0) return;
    const escape = (v: string) => `"${(v || '').replace(/"/g, '""')}"`;
    const header = ['ID', 'Type', 'Name', 'Email', 'Phone', 'Company', 'Service', 'Budget', 'Status', 'Created', 'Message'];
    const rows = data.leads.map((l) => [
      l.id, l.type, l.name, l.email, l.phone, l.company, l.service, l.budget, l.status, l.createdAt, l.message,
    ].map(escape).join(','));
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `youthverse-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authed) {
    const isClaimMode = adminStatus && !adminStatus.configuredViaEnv && !adminStatus.claimed;
    return (
      <div className="bg-[#F5F5F3] py-16 lg:py-24">
        <div className="mx-auto max-w-md px-5">
          <div className="rounded-2xl border border-[#E7E7E4] bg-white p-7 sm:p-9">
            <p className="text-[12px] font-medium text-[#777777]">YouthVerse Administration</p>
            <h1 className="mt-1.5 text-[26px] font-bold text-[#111111]">
              {isClaimMode ? 'Initial Admin Setup' : 'Admin Sign In'}
            </h1>
            <p className="mt-1.5 text-[14px] text-[#777777]">
              {isClaimMode
                ? 'Claim your administrator account once to lock dashboard access. You can also configure ADMIN_PASSCODE in Settings > Secrets.'
                : 'Enter your administrator credentials to manage leads, projects, content, and verified stats.'}
            </p>
            <form onSubmit={handleAdminAuth} className="mt-6 space-y-4">
              {isClaimMode && (
                <input
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Admin name"
                  className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
                />
              )}
              {(!adminStatus?.configuredViaEnv) && (
                <input
                  required={Boolean(isClaimMode)}
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="Admin email"
                  className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
                />
              )}
              <input
                required
                minLength={isClaimMode ? 8 : 1}
                type="password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder={isClaimMode ? 'Choose password (min 8 chars)' : 'Admin password'}
                className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
              />
              {authError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700">
                  {authError}
                </div>
              )}
              <button
                type="submit"
                disabled={authBusy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#080A0A] px-5 py-3 text-[14px] font-semibold text-[#B8F52A] disabled:opacity-50"
              >
                {authBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                {isClaimMode ? 'Create Admin Account' : 'Sign In'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Analytics & Overview', icon: BarChart3 },
    { id: 'leads', label: `Leads (${data?.analytics.totalLeads ?? 0})`, icon: Inbox },
    { id: 'clients', label: 'Clients & Portal', icon: Users },
    { id: 'projects', label: 'Portfolio Projects', icon: FolderKanban },
    { id: 'services', label: 'Services', icon: Briefcase },
    { id: 'packages', label: 'Pricing Packages', icon: Package },
    { id: 'blog', label: 'Blog Articles', icon: FileText },
    { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
    { id: 'tickets', label: 'Support Tickets', icon: LifeBuoy },
    { id: 'settings', label: 'Settings & Stats', icon: Settings },
  ];

  return (
    <div className="min-h-[80vh] bg-[#F5F5F3] py-8 lg:py-10">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E7E4] pb-5">
          <div>
            <p className="text-[12px] font-medium text-[#777777]">YouthVerse Console</p>
            <h1 className="text-[26px] font-bold text-[#111111]">Agency Admin Dashboard</h1>
          </div>
          <button
            type="button"
            onClick={() => { setAdminToken(null); setAuthed(false); setData(null); }}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E7E7E4] bg-white px-4 py-2 text-[13px] font-medium text-[#111111]"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-[13px] font-semibold transition-colors ${
                    section === item.id ? 'bg-[#080A0A] text-[#B8F52A]' : 'text-[#444444] hover:bg-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </aside>

          <main className="min-w-0">
            {feedback && (
              <div className="mb-4 rounded-xl border border-[#8FCB18]/40 bg-[#B8F52A]/25 px-4 py-2.5 text-[13px] font-medium text-[#111111]">
                {feedback}
              </div>
            )}
            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-[13px] text-red-700">
                {error}
              </div>
            )}

            {loading && !data ? (
              <div className="flex items-center gap-2 py-12 text-[14px] text-[#777777]">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading dashboard...
              </div>
            ) : data ? (
              <>
                {section === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        { label: 'Total Leads', value: data.analytics.totalLeads },
                        { label: 'New Enquiries', value: data.analytics.newLeads },
                        { label: 'Registered Clients', value: data.analytics.totalClients },
                        { label: 'Active Client Projects', value: data.analytics.activeClientProjects },
                        { label: 'Pending Reviews', value: data.analytics.pendingTestimonials },
                        { label: 'Open Support Tickets', value: data.analytics.openTickets },
                      ].map((kpi) => (
                        <div key={kpi.label} className="rounded-2xl border border-[#E7E7E4] bg-white p-5">
                          <div className="text-[12px] text-[#777777]">{kpi.label}</div>
                          <div className="mt-1 font-mono text-[30px] font-semibold text-[#111111] tabular-nums">
                            {kpi.value}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-2xl border border-[#E7E7E4] bg-white p-6">
                      <h2 className="text-[17px] font-bold text-[#111111]">Lead Pipeline Breakdown</h2>
                      <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        {(['New', 'Contacted', 'In Review', 'Proposal Sent', 'Won', 'Archived'] as LeadStatus[]).map((st) => (
                          <div key={st} className="flex items-center justify-between rounded-xl bg-[#F5F5F3] px-4 py-3 text-[13px]">
                            <span className="text-[#444444]">{st}</span>
                            <span className="font-mono font-semibold text-[#111111] tabular-nums">
                              {data.analytics.leadBreakdown[st] || 0}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {section === 'leads' && (
                  <div className="rounded-2xl border border-[#E7E7E4] bg-white p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-[19px] font-bold text-[#111111]">Enquiries & Leads</h2>
                      {data.leads.length > 0 && (
                        <button
                          type="button"
                          onClick={exportLeadsCsv}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E7E4] px-3.5 py-2 text-[12px] font-semibold text-[#111111]"
                        >
                          <Download className="h-3.5 w-3.5" /> Export CSV
                        </button>
                      )}
                    </div>
                    <div className="mt-5 space-y-3">
                      {data.leads.length === 0 ? (
                        <p className="py-8 text-center text-[14px] text-[#777777]">No leads submitted yet.</p>
                      ) : (
                        data.leads.map((lead) => (
                          <div key={lead.id} className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] p-4">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <div className="text-[14px] font-bold text-[#111111]">
                                  {lead.name} {lead.company ? `· ${lead.company}` : ''}
                                </div>
                                <div className="text-[12px] text-[#666666]">
                                  {lead.type} · {lead.service} · {lead.email}
                                  {lead.phone ? ` · ${lead.phone}` : ''}
                                  {lead.budget ? ` · ${lead.budget}` : ''}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <select
                                  value={lead.status}
                                  onChange={async (e) => {
                                    await apiRequest(`/api/admin/leads/${lead.id}`, {
                                      method: 'PATCH',
                                      auth: 'admin',
                                      body: JSON.stringify({ status: e.target.value }),
                                    });
                                    flash('Lead status updated.');
                                    loadOverview();
                                  }}
                                  className="rounded-lg border border-[#E7E7E4] bg-white px-2.5 py-1.5 text-[12px] font-medium"
                                >
                                  {(['New', 'Contacted', 'In Review', 'Proposal Sent', 'Won', 'Archived'] as LeadStatus[]).map((s) => (
                                    <option key={s} value={s}>{s}</option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  aria-label="Delete lead"
                                  onClick={async () => {
                                    await apiRequest(`/api/admin/leads/${lead.id}`, { method: 'DELETE', auth: 'admin' });
                                    flash('Lead deleted.');
                                    loadOverview();
                                  }}
                                  className="rounded-lg border border-[#E7E7E4] bg-white p-1.5 text-[#777777] hover:text-red-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                            <p className="mt-2.5 text-[13px] text-[#333333]">{lead.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {section === 'clients' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        try {
                          await apiRequest('/api/admin/client-projects', {
                            method: 'POST',
                            auth: 'admin',
                            body: JSON.stringify({
                              clientEmail: newCprjEmail,
                              title: newCprjTitle,
                              service: newCprjService,
                              targetLaunch: newCprjLaunch,
                            }),
                          });
                          setNewCprjTitle('');
                          setNewCprjLaunch('');
                          flash('Client project assigned.');
                          loadOverview();
                        } catch (err: unknown) {
                          setError(err instanceof Error ? err.message : 'Unable to assign project.');
                        }
                      }}
                      className="rounded-2xl border border-[#E7E7E4] bg-white p-6 space-y-4"
                    >
                      <h2 className="text-[18px] font-bold text-[#111111]">Assign Portal Project</h2>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <select
                          required
                          value={newCprjEmail}
                          onChange={(e) => setNewCprjEmail(e.target.value)}
                          className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
                        >
                          <option value="">Select registered client</option>
                          {data.clients.map((c) => (
                            <option key={c.id} value={c.email}>{c.name} ({c.email})</option>
                          ))}
                        </select>
                        <input
                          required
                          value={newCprjTitle}
                          onChange={(e) => setNewCprjTitle(e.target.value)}
                          placeholder="Project title"
                          className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
                        />
                        <input
                          value={newCprjService}
                          onChange={(e) => setNewCprjService(e.target.value)}
                          placeholder="Service"
                          className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
                        />
                        <input
                          value={newCprjLaunch}
                          onChange={(e) => setNewCprjLaunch(e.target.value)}
                          placeholder="Target launch (e.g., Feb 2027)"
                          className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
                        />
                      </div>
                      <button type="submit" className="rounded-xl bg-[#B8F52A] px-5 py-2.5 text-[13px] font-semibold text-[#111111]">
                        Create Client Project
                      </button>
                    </form>

                    <div className="rounded-2xl border border-[#E7E7E4] bg-white p-6">
                      <h2 className="text-[18px] font-bold text-[#111111]">Active Client Projects</h2>
                      <div className="mt-4 space-y-4">
                        {data.clientProjects.length === 0 ? (
                          <p className="text-[14px] text-[#777777]">No client projects yet. Register a client in /portal first.</p>
                        ) : (
                          data.clientProjects.map((cp) => (
                            <div key={cp.id} className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] p-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <div className="text-[15px] font-bold text-[#111111]">{cp.title}</div>
                                  <div className="text-[12px] text-[#666666]">{cp.clientEmail} · {cp.service} · {cp.progress}%</div>
                                </div>
                                <select
                                  value={cp.status}
                                  onChange={async (e) => {
                                    await apiRequest(`/api/admin/client-projects/${cp.id}`, {
                                      method: 'PATCH',
                                      auth: 'admin',
                                      body: JSON.stringify({ status: e.target.value }),
                                    });
                                    loadOverview();
                                  }}
                                  className="rounded-lg border border-[#E7E7E4] bg-white px-2.5 py-1.5 text-[12px]"
                                >
                                  {['Discovery', 'In Design', 'In Development', 'Review', 'Launched'].map((s) => (
                                    <option key={s} value={s}>{s}</option>
                                  ))}
                                </select>
                              </div>
                              <div className="mt-3 flex flex-wrap gap-2">
                                {cp.milestones.map((m) => (
                                  <button
                                    key={m.id}
                                    type="button"
                                    onClick={async () => {
                                      await apiRequest(`/api/admin/client-projects/${cp.id}`, {
                                        method: 'PATCH',
                                        auth: 'admin',
                                        body: JSON.stringify({ milestoneId: m.id }),
                                      });
                                      loadOverview();
                                    }}
                                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12px] ${
                                      m.completed ? 'border-[#8FCB18] bg-[#B8F52A]/30 text-[#111111]' : 'border-[#E7E7E4] bg-white text-[#555555]'
                                    }`}
                                  >
                                    <Check className="h-3 w-3" /> {m.title}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {section === 'projects' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await apiRequest('/api/admin/projects', {
                          method: 'POST',
                          auth: 'admin',
                          body: JSON.stringify({
                            title: newProjTitle,
                            category: newProjCat,
                            summary: newProjSummary,
                            imageUrl: newProjImg,
                            isBlueprint: newProjBlueprint,
                            deliverables: ['Strategy & Architecture', 'Design & Engineering', 'QA & Launch'],
                            techStack: ['React', 'TypeScript'],
                          }),
                        });
                        setNewProjTitle('');
                        setNewProjSummary('');
                        setNewProjImg('');
                        flash('Project published.');
                        loadOverview();
                        onRefreshPublic();
                      }}
                      className="rounded-2xl border border-[#E7E7E4] bg-white p-6 space-y-4"
                    >
                      <h2 className="text-[18px] font-bold text-[#111111]">Publish Portfolio Project</h2>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input required value={newProjTitle} onChange={(e) => setNewProjTitle(e.target.value)} placeholder="Project title *" className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]" />
                        <select value={newProjCat} onChange={(e) => setNewProjCat(e.target.value as ProjectCategory)} className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]">
                          {(['Web Development', 'UI/UX Design', 'Digital Marketing', 'SEO', 'Branding'] as ProjectCategory[]).map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <input value={newProjImg} onChange={(e) => setNewProjImg(e.target.value)} placeholder="Optional image URL (https://...)" className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]" />
                        <label className="flex items-center gap-2 text-[13px] text-[#444444]">
                          <input type="checkbox" checked={newProjBlueprint} onChange={(e) => setNewProjBlueprint(e.target.checked)} />
                          Label as Studio Blueprint
                        </label>
                      </div>
                      <textarea required value={newProjSummary} onChange={(e) => setNewProjSummary(e.target.value)} rows={2} placeholder="Short summary *" className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]" />
                      <button type="submit" className="rounded-xl bg-[#B8F52A] px-5 py-2.5 text-[13px] font-semibold text-[#111111]">Add Project</button>
                    </form>

                    <div className="rounded-2xl border border-[#E7E7E4] bg-white p-6 space-y-3">
                      {data.projects.map((p) => (
                        <div key={p.id} className="flex items-center justify-between gap-4 border-b border-[#E7E7E4] pb-3 last:border-0">
                          <div>
                            <div className="text-[14px] font-bold text-[#111111]">{p.title}</div>
                            <div className="text-[12px] text-[#777777]">{p.category} · {p.isBlueprint ? 'Studio Blueprint' : 'Client Project'}</div>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await apiRequest(`/api/admin/projects/${p.id}`, { method: 'DELETE', auth: 'admin' });
                              flash('Project removed.');
                              loadOverview();
                              onRefreshPublic();
                            }}
                            className="rounded-lg border border-[#E7E7E4] p-2 text-[#777777] hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section === 'services' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await apiRequest('/api/admin/services', {
                          method: 'POST',
                          auth: 'admin',
                          body: JSON.stringify({ title: newSrvTitle, shortDescription: newSrvDesc, timeline: newSrvTimeline }),
                        });
                        setNewSrvTitle('');
                        setNewSrvDesc('');
                        flash('Service added.');
                        loadOverview();
                        onRefreshPublic();
                      }}
                      className="rounded-2xl border border-[#E7E7E4] bg-white p-6 space-y-3"
                    >
                      <h2 className="text-[18px] font-bold text-[#111111]">Add Service</h2>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input required value={newSrvTitle} onChange={(e) => setNewSrvTitle(e.target.value)} placeholder="Service title *" className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]" />
                        <input value={newSrvTimeline} onChange={(e) => setNewSrvTimeline(e.target.value)} placeholder="Timeline" className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]" />
                      </div>
                      <input required value={newSrvDesc} onChange={(e) => setNewSrvDesc(e.target.value)} placeholder="Short description *" className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]" />
                      <button type="submit" className="rounded-xl bg-[#B8F52A] px-5 py-2.5 text-[13px] font-semibold text-[#111111]">Create Service</button>
                    </form>
                    <div className="rounded-2xl border border-[#E7E7E4] bg-white p-6 space-y-3">
                      {data.services.map((s) => (
                        <div key={s.id} className="flex items-center justify-between gap-4 border-b border-[#E7E7E4] pb-3 last:border-0">
                          <div>
                            <div className="text-[14px] font-bold text-[#111111]">{s.index}. {s.title}</div>
                            <div className="text-[12px] text-[#777777]">{s.category} · {s.timeline}</div>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await apiRequest(`/api/admin/services/${s.id}`, { method: 'DELETE', auth: 'admin' });
                              flash('Service removed.');
                              loadOverview();
                              onRefreshPublic();
                            }}
                            className="rounded-lg border border-[#E7E7E4] p-2 text-[#777777] hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section === 'packages' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await apiRequest('/api/admin/packages', {
                          method: 'POST',
                          auth: 'admin',
                          body: JSON.stringify({
                            name: newPkgName,
                            serviceGroup: newPkgGroup,
                            priceLabel: newPkgPrice,
                            summary: newPkgSummary,
                            features: ['Discovery & Strategy', 'Client Portal Tracking', 'Dedicated Support'],
                          }),
                        });
                        setNewPkgName('');
                        setNewPkgPrice('');
                        setNewPkgSummary('');
                        flash('Package added.');
                        loadOverview();
                        onRefreshPublic();
                      }}
                      className="rounded-2xl border border-[#E7E7E4] bg-white p-6 space-y-3"
                    >
                      <h2 className="text-[18px] font-bold text-[#111111]">Add Pricing Package</h2>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <input required value={newPkgName} onChange={(e) => setNewPkgName(e.target.value)} placeholder="Package name *" className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]" />
                        <select value={newPkgGroup} onChange={(e) => setNewPkgGroup(e.target.value as PricingPackage['serviceGroup'])} className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]">
                          <option value="Website Development">Website Development</option>
                          <option value="SEO Services">SEO Services</option>
                          <option value="Social Media Marketing">Social Media Marketing</option>
                          <option value="Digital Marketing">Digital Marketing</option>
                        </select>
                        <input required value={newPkgPrice} onChange={(e) => setNewPkgPrice(e.target.value)} placeholder="e.g. Starting at $1,200" className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]" />
                      </div>
                      <input value={newPkgSummary} onChange={(e) => setNewPkgSummary(e.target.value)} placeholder="Package summary" className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]" />
                      <button type="submit" className="rounded-xl bg-[#B8F52A] px-5 py-2.5 text-[13px] font-semibold text-[#111111]">Add Package</button>
                    </form>
                    <div className="rounded-2xl border border-[#E7E7E4] bg-white p-6 space-y-3">
                      {data.packages.map((p) => (
                        <div key={p.id} className="flex items-center justify-between gap-4 border-b border-[#E7E7E4] pb-3 last:border-0">
                          <div>
                            <div className="text-[14px] font-bold text-[#111111]">{p.name} · {p.priceLabel}</div>
                            <div className="text-[12px] text-[#777777]">{p.serviceGroup} · {p.billingCycle}</div>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await apiRequest(`/api/admin/packages/${p.id}`, { method: 'DELETE', auth: 'admin' });
                              flash('Package removed.');
                              loadOverview();
                              onRefreshPublic();
                            }}
                            className="rounded-lg border border-[#E7E7E4] p-2 text-[#777777] hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section === 'blog' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await apiRequest('/api/admin/blog', {
                          method: 'POST',
                          auth: 'admin',
                          body: JSON.stringify({ title: newPostTitle, topic: newPostTopic, excerpt: newPostExcerpt, content: newPostBody }),
                        });
                        setNewPostTitle('');
                        setNewPostExcerpt('');
                        setNewPostBody('');
                        flash('Article published.');
                        loadOverview();
                        onRefreshPublic();
                      }}
                      className="rounded-2xl border border-[#E7E7E4] bg-white p-6 space-y-3"
                    >
                      <h2 className="text-[18px] font-bold text-[#111111]">Publish Blog Article</h2>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input required value={newPostTitle} onChange={(e) => setNewPostTitle(e.target.value)} placeholder="Article headline *" className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]" />
                        <select value={newPostTopic} onChange={(e) => setNewPostTopic(e.target.value as BlogPost['topic'])} className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]">
                          <option value="SEO Strategies">SEO Strategies</option>
                          <option value="Digital Marketing">Digital Marketing</option>
                          <option value="Web Development">Web Development</option>
                          <option value="Technology Trends">Technology Trends</option>
                          <option value="Business Growth">Business Growth</option>
                        </select>
                      </div>
                      <input value={newPostExcerpt} onChange={(e) => setNewPostExcerpt(e.target.value)} placeholder="Short excerpt" className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]" />
                      <textarea required rows={4} value={newPostBody} onChange={(e) => setNewPostBody(e.target.value)} placeholder="Article body (separate paragraphs with blank lines) *" className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]" />
                      <button type="submit" className="rounded-xl bg-[#B8F52A] px-5 py-2.5 text-[13px] font-semibold text-[#111111]">Publish Article</button>
                    </form>
                    <div className="rounded-2xl border border-[#E7E7E4] bg-white p-6 space-y-3">
                      {data.blogPosts.map((b) => (
                        <div key={b.id} className="flex items-center justify-between gap-4 border-b border-[#E7E7E4] pb-3 last:border-0">
                          <div>
                            <div className="text-[14px] font-bold text-[#111111]">{b.title}</div>
                            <div className="text-[12px] text-[#777777]">{b.topic} · {b.publishedAt}</div>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await apiRequest(`/api/admin/blog/${b.id}`, { method: 'DELETE', auth: 'admin' });
                              flash('Article removed.');
                              loadOverview();
                              onRefreshPublic();
                            }}
                            className="rounded-lg border border-[#E7E7E4] p-2 text-[#777777] hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section === 'testimonials' && (
                  <div className="rounded-2xl border border-[#E7E7E4] bg-white p-6">
                    <h2 className="text-[18px] font-bold text-[#111111]">Client Testimonial Moderation</h2>
                    <div className="mt-4 space-y-3">
                      {data.testimonials.length === 0 ? (
                        <p className="py-6 text-[14px] text-[#777777]">No client reviews submitted yet. Verified submissions appear here for approval.</p>
                      ) : (
                        data.testimonials.map((t) => (
                          <div key={t.id} className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="text-[14px] font-bold text-[#111111]">
                                {t.name} · {t.company} <span className="font-normal text-[#777777]">({t.status})</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await apiRequest(`/api/admin/testimonials/${t.id}`, {
                                      method: 'PATCH',
                                      auth: 'admin',
                                      body: JSON.stringify({ status: t.status === 'approved' ? 'pending' : 'approved' }),
                                    });
                                    flash('Testimonial status updated.');
                                    loadOverview();
                                    onRefreshPublic();
                                  }}
                                  className="rounded-lg bg-[#080A0A] px-3 py-1.5 text-[12px] font-semibold text-[#B8F52A]"
                                >
                                  {t.status === 'approved' ? 'Unpublish' : 'Approve & Publish'}
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await apiRequest(`/api/admin/testimonials/${t.id}`, { method: 'DELETE', auth: 'admin' });
                                    loadOverview();
                                    onRefreshPublic();
                                  }}
                                  className="rounded-lg border border-[#E7E7E4] bg-white p-1.5 text-[#777777] hover:text-red-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                            <p className="mt-2 text-[13px] text-[#333333]">“{t.quote}”</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {section === 'tickets' && (
                  <div className="rounded-2xl border border-[#E7E7E4] bg-white p-6 space-y-4">
                    <h2 className="text-[18px] font-bold text-[#111111]">Client Support Tickets</h2>
                    {data.tickets.length === 0 ? (
                      <p className="text-[14px] text-[#777777]">No client support tickets open.</p>
                    ) : (
                      data.tickets.map((t) => (
                        <div key={t.id} className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <div className="text-[14px] font-bold text-[#111111]">{t.subject}</div>
                              <div className="text-[12px] text-[#777777]">{t.clientEmail} · {t.category} · {t.status}</div>
                            </div>
                            <select
                              value={t.status}
                              onChange={async (e) => {
                                await apiRequest(`/api/admin/tickets/${t.id}`, {
                                  method: 'PATCH',
                                  auth: 'admin',
                                  body: JSON.stringify({ status: e.target.value }),
                                });
                                loadOverview();
                              }}
                              className="rounded-lg border border-[#E7E7E4] bg-white px-2.5 py-1.5 text-[12px]"
                            >
                              <option value="Open">Open</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Resolved">Resolved</option>
                            </select>
                          </div>
                          <p className="text-[13px] text-[#333333]">{t.message}</p>
                          <div className="flex gap-2">
                            <input
                              value={ticketReplies[t.id] ?? t.adminReply ?? ''}
                              onChange={(e) => setTicketReplies((p) => ({ ...p, [t.id]: e.target.value }))}
                              placeholder="Write reply to client..."
                              className="flex-1 rounded-lg border border-[#E7E7E4] bg-white px-3 py-2 text-[13px]"
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                await apiRequest(`/api/admin/tickets/${t.id}`, {
                                  method: 'PATCH',
                                  auth: 'admin',
                                  body: JSON.stringify({ adminReply: ticketReplies[t.id] ?? '', status: 'Resolved' }),
                                });
                                flash('Reply sent to client portal.');
                                loadOverview();
                              }}
                              className="rounded-lg bg-[#080A0A] px-4 py-2 text-[12px] font-semibold text-[#B8F52A]"
                            >
                              Reply
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {section === 'settings' && settingsDraft && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await apiRequest('/api/admin/settings', {
                        method: 'PUT',
                        auth: 'admin',
                        body: JSON.stringify(settingsDraft),
                      });
                      flash('Website settings & verified stats updated.');
                      loadOverview();
                      onRefreshPublic();
                    }}
                    className="rounded-2xl border border-[#E7E7E4] bg-white p-6 space-y-6"
                  >
                    <div>
                      <h2 className="text-[18px] font-bold text-[#111111]">Verified Agency Statistics</h2>
                      <p className="mt-1 text-[13px] text-[#777777]">
                        Enter only verified totals. These update the public counters on the homepage immediately.
                      </p>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                          { key: 'projectsCompleted' as const, label: 'Projects Completed' },
                          { key: 'happyClients' as const, label: 'Happy Clients' },
                          { key: 'websitesDeveloped' as const, label: 'Websites Developed' },
                          { key: 'digitalCampaigns' as const, label: 'Digital Campaigns' },
                        ].map((s) => (
                          <label key={s.key} className="block">
                            <span className="text-[12px] font-medium text-[#555555]">{s.label}</span>
                            <input
                              type="number"
                              min={0}
                              value={settingsDraft.verifiedStats[s.key]}
                              onChange={(e) =>
                                setSettingsDraft({
                                  ...settingsDraft,
                                  verifiedStats: { ...settingsDraft.verifiedStats, [s.key]: Number(e.target.value) || 0 },
                                })
                              }
                              className="mt-1 w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3 py-2 font-mono text-[14px] tabular-nums"
                            />
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-[#E7E7E4] pt-6 space-y-4">
                      <h3 className="text-[16px] font-bold text-[#111111]">Brand & Contact Settings</h3>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block">
                          <span className="text-[12px] text-[#555555]">Contact Email</span>
                          <input value={settingsDraft.email} onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })} className="mt-1 w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3 py-2 text-[14px]" />
                        </label>
                        <label className="block">
                          <span className="text-[12px] text-[#555555]">Phone Number</span>
                          <input value={settingsDraft.phone} onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })} className="mt-1 w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3 py-2 text-[14px]" />
                        </label>
                        <label className="block">
                          <span className="text-[12px] text-[#555555]">WhatsApp Number (digits only)</span>
                          <input value={settingsDraft.whatsappNumber} onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })} className="mt-1 w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3 py-2 text-[14px]" />
                        </label>
                        <label className="block">
                          <span className="text-[12px] text-[#555555]">Analytics Measurement ID</span>
                          <input value={settingsDraft.analyticsId} onChange={(e) => setSettingsDraft({ ...settingsDraft, analyticsId: e.target.value })} placeholder="G-XXXXXXXXXX" className="mt-1 w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3 py-2 text-[14px]" />
                        </label>
                      </div>
                      <label className="block">
                        <span className="text-[12px] text-[#555555]">Hero Headline</span>
                        <input value={settingsDraft.heroHeadline} onChange={(e) => setSettingsDraft({ ...settingsDraft, heroHeadline: e.target.value })} className="mt-1 w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3 py-2 text-[14px]" />
                      </label>
                    </div>

                    <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#B8F52A] px-6 py-3 text-[13px] font-semibold text-[#111111] hover:bg-[#8FCB18]">
                      <Layers className="h-4 w-4" /> Save Settings
                    </button>
                  </form>
                )}
              </>
            ) : null}
          </main>
        </div>
      </div>
    </div>
  );
};
