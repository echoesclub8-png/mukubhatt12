import {
  Bell,
  CheckCircle2,
  FileText,
  FolderKanban,
  LifeBuoy,
  Loader2,
  LogOut,
  Plus,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { apiRequest, getClientToken, setClientToken } from '../lib/api';
import { useSeo } from '../lib/seo';
import type { ClientProject, NotificationItem, SafeUser, SupportTicket } from '../shared/types';

type Tab = 'projects' | 'documents' | 'notifications' | 'support';

export const ClientPortalPage: React.FC = () => {
  useSeo({
    title: 'Client Portal',
    description: 'Track project milestones, shared documents, notifications, and support requests in the YouthVerse Client Portal.',
    path: '/portal',
  });

  const [user, setUser] = useState<SafeUser | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authErr, setAuthErr] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<Tab>('projects');
  const [projects, setProjects] = useState<ClientProject[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [portalErr, setPortalErr] = useState('');

  // Share document form
  const [docProjectId, setDocProjectId] = useState('');
  const [docTitle, setDocTitle] = useState('');
  const [docUrl, setDocUrl] = useState('');
  const [docBusy, setDocBusy] = useState(false);

  // Support ticket form
  const [tktSubject, setTktSubject] = useState('');
  const [tktCategory, setTktCategory] = useState('General Support');
  const [tktMsg, setTktMsg] = useState('');
  const [tktBusy, setTktBusy] = useState(false);

  const loadOverview = useCallback(async () => {
    setDataLoading(true);
    setPortalErr('');
    try {
      const data = await apiRequest<{
        projects: ClientProject[];
        notifications: NotificationItem[];
        tickets: SupportTicket[];
      }>('/api/portal/overview', { auth: 'client' });
      setProjects(data.projects);
      setNotifications(data.notifications);
      setTickets(data.tickets);
      if (data.projects[0]) setDocProjectId(data.projects[0].id);
    } catch (err: unknown) {
      setPortalErr(err instanceof Error ? err.message : 'Unable to load portal data.');
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getClientToken()) return;
    apiRequest<{ user: SafeUser }>('/api/auth/me', { auth: 'client' })
      .then((res) => {
        setUser(res.user);
        loadOverview();
      })
      .catch(() => setClientToken(null));
  }, [loadOverview]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr('');
    setAuthBusy(true);
    try {
      const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const res = await apiRequest<{ token: string; user: SafeUser }>(endpoint, {
        method: 'POST',
        body: JSON.stringify(
          authMode === 'register' ? { name, company, email, password } : { email, password },
        ),
      });
      setClientToken(res.token);
      setUser(res.user);
      setPassword('');
      await loadOverview();
    } catch (err: unknown) {
      setAuthErr(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = () => {
    setClientToken(null);
    setUser(null);
    setProjects([]);
    setNotifications([]);
    setTickets([]);
  };

  const markAllRead = async () => {
    try {
      await apiRequest('/api/portal/notifications/read', {
        method: 'POST',
        auth: 'client',
        body: JSON.stringify({}),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err: unknown) {
      setPortalErr(err instanceof Error ? err.message : 'Could not update notifications.');
    }
  };

  const addDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docProjectId) return;
    setDocBusy(true);
    setPortalErr('');
    try {
      await apiRequest(`/api/portal/projects/${docProjectId}/documents`, {
        method: 'POST',
        auth: 'client',
        body: JSON.stringify({ title: docTitle, url: docUrl, type: 'Shared Link' }),
      });
      setDocTitle('');
      setDocUrl('');
      await loadOverview();
    } catch (err: unknown) {
      setPortalErr(err instanceof Error ? err.message : 'Unable to attach document.');
    } finally {
      setDocBusy(false);
    }
  };

  const createTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setTktBusy(true);
    setPortalErr('');
    try {
      await apiRequest('/api/portal/tickets', {
        method: 'POST',
        auth: 'client',
        body: JSON.stringify({ subject: tktSubject, category: tktCategory, message: tktMsg }),
      });
      setTktSubject('');
      setTktMsg('');
      await loadOverview();
    } catch (err: unknown) {
      setPortalErr(err instanceof Error ? err.message : 'Unable to submit ticket.');
    } finally {
      setTktBusy(false);
    }
  };

  if (!user) {
    return (
      <div className="bg-[#F5F5F3] py-16 lg:py-24">
        <div className="mx-auto max-w-md px-5">
          <div className="rounded-2xl border border-[#E7E7E4] bg-white p-7 sm:p-9">
            <p className="text-[12px] font-medium text-[#777777]">YouthVerse Client Portal</p>
            <h1 className="mt-1.5 text-[28px] font-bold text-[#111111]">
              {authMode === 'login' ? 'Sign in to your workspace' : 'Create a client account'}
            </h1>
            <p className="mt-1.5 text-[14px] text-[#777777]">
              Track milestones, share project documents, and reach your delivery team.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-[#F5F5F3] p-1">
              <button
                type="button"
                onClick={() => { setAuthMode('login'); setAuthErr(''); }}
                className={`rounded-lg py-2 text-[13px] font-semibold transition-colors ${authMode === 'login' ? 'bg-white text-[#111111] shadow-sm' : 'text-[#777777]'}`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('register'); setAuthErr(''); }}
                className={`rounded-lg py-2 text-[13px] font-semibold transition-colors ${authMode === 'register' ? 'bg-white text-[#111111] shadow-sm' : 'text-[#777777]'}`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleAuth} className="mt-5 space-y-4">
              {authMode === 'register' && (
                <>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name *"
                    className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
                  />
                  <input
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Company / Organization"
                    className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
                  />
                </>
              )}
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address *"
                className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
              />
              <input
                required
                minLength={8}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 8 characters) *"
                className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
              />

              {authErr && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700">
                  {authErr}
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#B8F52A] px-5 py-3 text-[14px] font-semibold text-[#111111] hover:bg-[#8FCB18] disabled:opacity-50"
              >
                {authBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                {authMode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-[75vh] bg-[#F5F5F3] py-10 lg:py-14">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E7E4] pb-6">
          <div>
            <p className="text-[12px] font-medium text-[#777777]">
              Client Portal · {user.company}
            </p>
            <h1 className="mt-1 text-[28px] font-bold text-[#111111]">Welcome, {user.name}</h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E7E7E4] bg-white px-4 py-2 text-[13px] font-medium text-[#111111] hover:border-[#111111]"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { id: 'projects' as const, label: 'Projects & Milestones', icon: FolderKanban },
            { id: 'documents' as const, label: 'Shared Documents', icon: FileText },
            { id: 'notifications' as const, label: `Notifications (${unreadCount})`, icon: Bell },
            { id: 'support' as const, label: 'Support Tickets', icon: LifeBuoy },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-[13px] font-semibold transition-colors ${
                  tab === item.id ? 'bg-[#080A0A] text-[#B8F52A]' : 'border border-[#E7E7E4] bg-white text-[#444444]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {portalErr && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
            {portalErr}
          </div>
        )}

        {dataLoading ? (
          <div className="mt-10 flex items-center gap-2 text-[14px] text-[#777777]">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading workspace...
          </div>
        ) : (
          <div className="mt-8">
            {tab === 'projects' && (
              <div className="space-y-5">
                {projects.length === 0 ? (
                  <div className="rounded-2xl border border-[#E7E7E4] bg-white p-10 text-center">
                    <h2 className="text-[19px] font-bold text-[#111111]">No active projects assigned yet</h2>
                    <p className="mx-auto mt-2 max-w-md text-[14px] text-[#666666]">
                      Once YouthVerse kicks off your engagement, your project status, milestone checklist, and shared links will appear here automatically.
                    </p>
                  </div>
                ) : (
                  projects.map((p) => (
                    <div key={p.id} className="rounded-2xl border border-[#E7E7E4] bg-white p-6 sm:p-7">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="text-[12px] font-medium text-[#777777]">
                            {p.service} · Status: {p.status}
                            {p.targetLaunch ? ` · Target: ${p.targetLaunch}` : ''}
                          </div>
                          <h2 className="mt-1 text-[22px] font-bold text-[#111111]">{p.title}</h2>
                          {p.summary && <p className="mt-1.5 text-[14px] text-[#666666]">{p.summary}</p>}
                        </div>
                        <div className="font-mono text-[22px] font-semibold text-[#111111] tabular-nums">
                          {p.progress}%
                        </div>
                      </div>
                      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#F5F5F3]">
                        <div className="h-full rounded-full bg-[#8FCB18] transition-all" style={{ width: `${p.progress}%` }} />
                      </div>
                      <div className="mt-6 grid gap-3 sm:grid-cols-2">
                        {p.milestones.map((m) => (
                          <div key={m.id} className="flex items-center gap-3 rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-4 py-3 text-[13px]">
                            <CheckCircle2 className={`h-4 w-4 shrink-0 ${m.completed ? 'text-[#8FCB18]' : 'text-[#CCCCCC]'}`} />
                            <div className="min-w-0 flex-1">
                              <div className={`truncate font-medium ${m.completed ? 'text-[#111111]' : 'text-[#555555]'}`}>
                                {m.title}
                              </div>
                              <div className="text-[11px] text-[#777777]">Due: {m.dueDate}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'documents' && (
              <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
                <form onSubmit={addDocument} className="rounded-2xl border border-[#E7E7E4] bg-white p-6 space-y-4">
                  <h2 className="text-[18px] font-bold text-[#111111]">Share a Document Link</h2>
                  <select
                    value={docProjectId}
                    onChange={(e) => setDocProjectId(e.target.value)}
                    disabled={projects.length === 0}
                    className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
                  >
                    {projects.length === 0 && <option value="">No project assigned</option>}
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                  <input
                    required
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="Document title (e.g., Brand Brief PDF)"
                    className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
                  />
                  <input
                    required
                    type="url"
                    value={docUrl}
                    onChange={(e) => setDocUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
                  />
                  <button
                    type="submit"
                    disabled={docBusy || projects.length === 0}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#B8F52A] px-5 py-2.5 text-[13px] font-semibold text-[#111111] disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" /> Attach Link
                  </button>
                </form>

                <div className="rounded-2xl border border-[#E7E7E4] bg-white p-6">
                  <h2 className="text-[18px] font-bold text-[#111111]">Project Files & Links</h2>
                  <div className="mt-4 space-y-3">
                    {projects.flatMap((p) => p.documents.map((d) => ({ ...d, projectTitle: p.title }))).length === 0 ? (
                      <p className="text-[14px] text-[#777777]">No documents shared yet.</p>
                    ) : (
                      projects
                        .flatMap((p) => p.documents.map((d) => ({ ...d, projectTitle: p.title })))
                        .map((doc) => (
                          <div key={doc.id} className="flex items-center justify-between gap-4 border-b border-[#E7E7E4] pb-3 last:border-0">
                            <div>
                              <div className="text-[14px] font-semibold text-[#111111]">{doc.title}</div>
                              <div className="text-[12px] text-[#777777]">
                                {doc.projectTitle} · Shared by {doc.uploadedBy}
                              </div>
                            </div>
                            <a href={doc.url} target="_blank" rel="noreferrer" className="text-[13px] font-semibold text-[#111111] underline shrink-0">
                              Open
                            </a>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {tab === 'notifications' && (
              <div className="rounded-2xl border border-[#E7E7E4] bg-white p-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-[18px] font-bold text-[#111111]">Notifications</h2>
                  {unreadCount > 0 && (
                    <button type="button" onClick={markAllRead} className="text-[13px] font-semibold text-[#111111] underline">
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="mt-5 divide-y divide-[#E7E7E4]">
                  {notifications.length === 0 ? (
                    <p className="py-4 text-[14px] text-[#777777]">No notifications yet.</p>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} className="py-4">
                        <div className="flex items-center justify-between gap-2 text-[14px]">
                          <span className={`font-semibold ${n.read ? 'text-[#555555]' : 'text-[#111111]'}`}>
                            {n.title}
                          </span>
                          <span className="text-[12px] text-[#777777]">{n.read ? 'Read' : 'New'}</span>
                        </div>
                        <p className="mt-1 text-[13px] text-[#666666]">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {tab === 'support' && (
              <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
                <form onSubmit={createTicket} className="rounded-2xl border border-[#E7E7E4] bg-white p-6 space-y-4">
                  <h2 className="text-[18px] font-bold text-[#111111]">Open a Support Ticket</h2>
                  <input
                    required
                    value={tktSubject}
                    onChange={(e) => setTktSubject(e.target.value)}
                    placeholder="Subject *"
                    className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
                  />
                  <select
                    value={tktCategory}
                    onChange={(e) => setTktCategory(e.target.value)}
                    className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
                  >
                    <option value="General Support">General Support</option>
                    <option value="Website Edit">Website Edit</option>
                    <option value="Campaign Question">Campaign Question</option>
                    <option value="Billing & Proposal">Billing & Proposal</option>
                  </select>
                  <textarea
                    required
                    rows={4}
                    value={tktMsg}
                    onChange={(e) => setTktMsg(e.target.value)}
                    placeholder="Describe how our team can help *"
                    className="w-full rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3.5 py-2.5 text-[14px]"
                  />
                  <button
                    type="submit"
                    disabled={tktBusy}
                    className="rounded-xl bg-[#080A0A] px-5 py-2.5 text-[13px] font-semibold text-[#B8F52A] disabled:opacity-50"
                  >
                    {tktBusy ? 'Sending...' : 'Submit Ticket'}
                  </button>
                </form>

                <div className="rounded-2xl border border-[#E7E7E4] bg-white p-6">
                  <h2 className="text-[18px] font-bold text-[#111111]">Your Tickets</h2>
                  <div className="mt-4 space-y-4">
                    {tickets.length === 0 ? (
                      <p className="text-[14px] text-[#777777]">No support tickets opened yet.</p>
                    ) : (
                      tickets.map((t) => (
                        <div key={t.id} className="rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[14px] font-semibold text-[#111111]">{t.subject}</span>
                            <span className="text-[12px] font-medium text-[#555555]">
                              {t.category} · {t.status}
                            </span>
                          </div>
                          <p className="mt-1.5 text-[13px] text-[#555555]">{t.message}</p>
                          {t.adminReply && (
                            <div className="mt-3 rounded-lg border border-[#E7E7E4] bg-white p-3 text-[13px] text-[#111111]">
                              <div className="text-[11px] font-semibold text-[#777777]">YouthVerse Reply</div>
                              <p className="mt-1">{t.adminReply}</p>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
