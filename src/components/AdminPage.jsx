import { useCallback, useEffect, useState } from 'react';
import emailjs from '@emailjs/browser';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  FileEdit,
  Inbox,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MailCheck,
  MailOpen,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
  Settings,
  ShieldCheck,
  Trash2,
} from 'lucide-react';

function StatusBanner({ banner, onClose }) {
  if (!banner) return null;
  const isSuccess = banner.type === 'success';
  return (
    <div
      role={isSuccess ? 'status' : 'alert'}
      className={`animate-form-toast mb-6 flex items-start justify-between gap-3 rounded-xl border p-4 text-sm ${
        isSuccess
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100'
          : 'border-rose-500/30 bg-rose-500/10 text-rose-100'
      }`}
    >
      <div className="flex items-start gap-3">
        {isSuccess ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
        ) : (
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
        )}
        <div>
          <p className="font-semibold">{banner.title}</p>
          {banner.detail && (
            <p className="mt-0.5 text-xs opacity-90">{banner.detail}</p>
          )}
        </div>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-2 py-1 text-xs opacity-75 hover:bg-white/10 hover:opacity-100"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}

const DELIVERY_BADGE = {
  sent: {
    label: 'Email Sent',
    style: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  },
  failed: {
    label: 'Delivery Failed',
    style: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  },
  pending: {
    label: 'Pending',
    style: 'border-blue-500/30 bg-blue-500/10 text-blue-300',
  },
  not_configured: {
    label: 'Email Not Configured',
    style: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  },
};

export default function AdminPage({
  portfolio,
  onPortfolioUpdated,
  onBackToPortfolio,
}) {
  const [authState, setAuthState] = useState({
    loading: true,
    authenticated: false,
    setupRequired: false,
    user: null,
  });
  const [authForm, setAuthForm] = useState({
    email: 'varshanvs06@gmail.com',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState('messages');
  const [banner, setBanner] = useState(null);

  // Messages state
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);

  // Email config state
  const [emailConfig, setEmailConfig] = useState({
    provider: 'none',
    recipientEmail: 'varshanvs06@gmail.com',
    smtpReady: false,
    emailjsReady: false,
    smtp: {
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      user: 'varshanvs06@gmail.com',
      hasPassword: false,
      pass: '',
    },
    emailjs: {
      serviceId: '',
      templateId: '',
      publicKey: '',
    },
  });
  const [savingEmail, setSavingEmail] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);

  // Portfolio editor state
  const [draftPortfolio, setDraftPortfolio] = useState(portfolio);
  const [savingPortfolio, setSavingPortfolio] = useState(false);

  const loadAdminData = useCallback(async () => {
    setMessagesLoading(true);
    try {
      const [msgRes, emailRes, portRes] = await Promise.all([
        fetch('/api/admin/messages', { credentials: 'include' }),
        fetch('/api/admin/email-config', { credentials: 'include' }),
        fetch('/api/admin/portfolio', { credentials: 'include' }),
      ]);

      if (msgRes.status === 401 || emailRes.status === 401) {
        setAuthState((prev) => ({ ...prev, authenticated: false, user: null }));
        return;
      }

      if (msgRes.ok) {
        const m = await msgRes.json();
        setMessages(m.messages || []);
      }
      if (emailRes.ok) {
        const e = await emailRes.json();
        setEmailConfig((prev) => ({
          ...e,
          smtp: { ...e.smtp, pass: prev.smtp.pass ? '' : '' },
        }));
      }
      if (portRes.ok) {
        const p = await portRes.json();
        setDraftPortfolio(p);
        onPortfolioUpdated?.(p);
      }
    } catch {
      setBanner({
        type: 'error',
        title: 'Failed to load admin data',
        detail: 'Check that the backend API server is running.',
      });
    } finally {
      setMessagesLoading(false);
    }
  }, [onPortfolioUpdated]);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session', { credentials: 'include' })
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error('NO_BACKEND');
        }
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setAuthState({
          loading: false,
          authenticated: Boolean(data.authenticated),
          setupRequired: Boolean(data.setupRequired),
          user: data.user || null,
        });
      })
      .catch((err) => {
        if (!active) return;
        setAuthState({
          loading: false,
          authenticated: false,
          setupRequired: false,
          user: null,
        });
        setAuthError(
          err?.message === 'NO_BACKEND'
            ? 'Admin Console requires the Node.js backend (run locally with npm run dev or host on Render/Railway; static GitHub Pages does not run backend APIs).'
            : 'Unable to connect to the backend server.'
        );
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!authState.authenticated) return;
    let active = true;
    Promise.all([
      fetch('/api/admin/messages', { credentials: 'include' }),
      fetch('/api/admin/email-config', { credentials: 'include' }),
      fetch('/api/admin/portfolio', { credentials: 'include' }),
    ])
      .then(async ([msgRes, emailRes, portRes]) => {
        if (!active) return;
        if (msgRes.status === 401 || emailRes.status === 401) {
          setAuthState((prev) => ({ ...prev, authenticated: false, user: null }));
          return;
        }
        if (msgRes.ok) {
          const m = await msgRes.json();
          if (active) setMessages(m.messages || []);
        }
        if (emailRes.ok) {
          const e = await emailRes.json();
          if (active) {
            setEmailConfig({ ...e, smtp: { ...e.smtp, pass: '' } });
          }
        }
        if (portRes.ok) {
          const p = await portRes.json();
          if (active) {
            setDraftPortfolio(p);
            onPortfolioUpdated?.(p);
          }
        }
      })
      .catch(() => {
        if (active) {
          setBanner({
            type: 'error',
            title: 'Failed to load admin data',
            detail: 'Check that the backend API server is running.',
          });
        }
      });
    return () => {
      active = false;
    };
  }, [authState.authenticated, onPortfolioUpdated]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (authState.setupRequired) {
      if (authForm.password.length < 8) {
        setAuthError('Password must be at least 8 characters long.');
        return;
      }
      if (authForm.password !== authForm.confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const endpoint = authState.setupRequired
        ? '/api/auth/setup'
        : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: authForm.email.trim(),
          password: authForm.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setAuthForm((prev) => ({ ...prev, password: '', confirmPassword: '' }));
      setAuthState({
        loading: false,
        authenticated: true,
        setupRequired: false,
        user: data.user,
      });
    } catch {
      setAuthError('Unable to reach authentication server.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setAuthState((prev) => ({ ...prev, authenticated: false, user: null }));
    setBanner(null);
  };

  const handleToggleRead = async (msg) => {
    const res = await fetch(`/api/admin/messages/${msg.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ read: !msg.read }),
    });
    if (res.ok) {
      const data = await res.json();
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? data.message : m))
      );
    }
  };

  const handleDeleteMessage = async (id) => {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }
  };

  const handleSaveEmailConfig = async (e) => {
    e.preventDefault();
    setSavingEmail(true);
    setBanner(null);
    try {
      const res = await fetch('/api/admin/email-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(emailConfig),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({
          type: 'error',
          title: 'Failed to save email settings',
          detail: data.error,
        });
        return;
      }
      setEmailConfig({
        ...data,
        smtp: { ...data.smtp, pass: '' },
      });
      setBanner({
        type: 'success',
        title: 'Email settings saved',
        detail: `Active provider: ${data.provider.toUpperCase()}. Click "Send Test Email" to verify live delivery.`,
      });
    } catch {
      setBanner({
        type: 'error',
        title: 'Save failed',
        detail: 'Could not reach the backend server.',
      });
    } finally {
      setSavingEmail(false);
    }
  };

  const handleTestEmail = async () => {
    setTestingEmail(true);
    setBanner(null);
    try {
      const res = await fetch('/api/admin/email-test', {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({
          type: 'error',
          title: 'Test email failed',
          detail: data.error,
        });
        return;
      }

      if (data.provider === 'emailjs' && data.emailjsConfig) {
        await emailjs.send(
          data.emailjsConfig.serviceId,
          data.emailjsConfig.templateId,
          {
            from_name: 'Admin Test',
            from_email: data.recipientEmail,
            reply_to: data.recipientEmail,
            subject: 'Portfolio Email Service Test (EmailJS)',
            message:
              'This is a test email from your Portfolio Admin dashboard confirming EmailJS delivery works.',
            to_name: draftPortfolio.personalInfo.name,
            to_email: data.recipientEmail,
          },
          { publicKey: data.emailjsConfig.publicKey }
        );
        setBanner({
          type: 'success',
          title: 'Test email sent via EmailJS!',
          detail: `Check ${data.recipientEmail} to confirm delivery.`,
        });
        return;
      }

      setBanner({
        type: 'success',
        title: 'Test email sent!',
        detail: data.detail,
      });
    } catch (err) {
      setBanner({
        type: 'error',
        title: 'Test email failed',
        detail: err?.text || err?.message || 'Unable to send test email.',
      });
    } finally {
      setTestingEmail(false);
    }
  };

  const handleSavePortfolio = async (e) => {
    e.preventDefault();
    setSavingPortfolio(true);
    setBanner(null);
    try {
      const res = await fetch('/api/admin/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(draftPortfolio),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({
          type: 'error',
          title: 'Failed to update portfolio',
          detail: data.error,
        });
        return;
      }
      setDraftPortfolio(data);
      onPortfolioUpdated?.(data);
      setBanner({
        type: 'success',
        title: 'Portfolio content updated',
        detail: 'Changes are now live on the main portfolio page.',
      });
    } catch {
      setBanner({
        type: 'error',
        title: 'Save failed',
        detail: 'Could not reach the backend server.',
      });
    } finally {
      setSavingPortfolio(false);
    }
  };

  const handleResetPortfolio = async () => {
    setSavingPortfolio(true);
    setBanner(null);
    try {
      const res = await fetch('/api/admin/portfolio/reset', {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok) {
        setDraftPortfolio(data);
        onPortfolioUpdated?.(data);
        setBanner({
          type: 'success',
          title: 'Portfolio reset to defaults',
          detail: 'Default portfolio sections and details have been restored.',
        });
      }
    } finally {
      setSavingPortfolio(false);
    }
  };

  if (authState.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#06070a] text-slate-200">
        <div className="flex items-center gap-3 text-sm">
          <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
          <span>Checking admin session...</span>
        </div>
      </div>
    );
  }

  // ---------------- Login / Initial Setup Gate ----------------
  if (!authState.authenticated) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#06070a] px-4 py-12 text-slate-100">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/3 h-96 w-96 rounded-full bg-blue-600/15 blur-[140px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 right-1/4 h-96 w-96 rounded-full bg-purple-600/15 blur-[140px]"
        />

        <div className="relative w-full max-w-md">
          <button
            type="button"
            onClick={onBackToPortfolio}
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Portfolio</span>
          </button>

          <div className="rounded-2xl border border-white/10 bg-[#0d1018]/95 p-7 shadow-2xl backdrop-blur-xl sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-500/30 bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-blue-300">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-white">
                  {authState.setupRequired
                    ? 'Create Admin Account'
                    : 'Admin Login'}
                </h1>
                <p className="text-xs text-slate-400">
                  {authState.setupRequired
                    ? 'Set your private password to protect the Admin Console'
                    : 'Sign in to manage email settings, inbox, and portfolio'}
                </p>
              </div>
            </div>

            {authError && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-300 uppercase"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) =>
                    setAuthForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="varshanvs06@gmail.com"
                  className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-300 uppercase"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={authState.setupRequired ? 8 : 1}
                    value={authForm.password}
                    onChange={(e) =>
                      setAuthForm((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                    placeholder={
                      authState.setupRequired
                        ? 'Minimum 8 characters'
                        : 'Enter your password'
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-4 py-3 pr-11 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400 hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {authState.setupRequired && (
                <div>
                  <label
                    htmlFor="admin-confirm-password"
                    className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-300 uppercase"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={authForm.confirmPassword}
                    onChange={(e) =>
                      setAuthForm((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    placeholder="Re-enter password"
                    className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 transition-all hover:from-blue-500 hover:to-purple-500 disabled:opacity-60"
              >
                {authSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>
                      {authState.setupRequired
                        ? 'Creating account...'
                        : 'Signing in...'}
                    </span>
                  </>
                ) : (
                  <>
                    <KeyRound className="h-4 w-4" />
                    <span>
                      {authState.setupRequired
                        ? 'Save Admin Account & Enter'
                        : 'Sign In to Admin'}
                    </span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- Authenticated Admin Dashboard ----------------
  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="min-h-screen bg-[#06070a] text-slate-100">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#06070a]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-500/30 bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-blue-300">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-white sm:text-base">
                {draftPortfolio.personalInfo.name} • Admin Console
              </p>
              <p className="hidden text-xs text-slate-400 sm:block">
                Signed in as {authState.user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>View Portfolio</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Tabs */}
        <div className="mb-8 flex flex-wrap gap-2 border-b border-white/10 pb-4">
          <button
            type="button"
            onClick={() => {
              setActiveTab('messages');
              setBanner(null);
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === 'messages'
                ? 'bg-gradient-to-r from-blue-600/30 to-purple-600/30 border border-blue-500/40 text-white'
                : 'border border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            <Inbox className="h-4 w-4" />
            <span>Inbox</span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-blue-500 px-2 py-0.5 text-[11px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('email');
              setBanner(null);
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === 'email'
                ? 'bg-gradient-to-r from-blue-600/30 to-purple-600/30 border border-blue-500/40 text-white'
                : 'border border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            <Settings className="h-4 w-4" />
            <span>Email Service</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('portfolio');
              setBanner(null);
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === 'portfolio'
                ? 'bg-gradient-to-r from-blue-600/30 to-purple-600/30 border border-blue-500/40 text-white'
                : 'border border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            <FileEdit className="h-4 w-4" />
            <span>Portfolio Content</span>
          </button>
        </div>

        <StatusBanner banner={banner} onClose={() => setBanner(null)} />

        {/* TAB 1: MESSAGES INBOX */}
        {activeTab === 'messages' && (
          <section>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Contact Messages
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Every inquiry submitted via the Contact Me form is logged here.
                </p>
              </div>
              <button
                type="button"
                onClick={loadAdminData}
                disabled={messagesLoading}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    messagesLoading ? 'animate-spin' : ''
                  }`}
                />
                <span>Refresh</span>
              </button>
            </div>

            {messages.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-[#0d1018]/70 p-12 text-center">
                <Inbox className="mx-auto h-10 w-10 text-slate-500" />
                <p className="mt-3 font-medium text-slate-300">
                  No messages yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Visitor submissions from the Contact section will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg) => {
                  const statusMeta =
                    DELIVERY_BADGE[msg.emailStatus] || DELIVERY_BADGE.pending;
                  return (
                    <article
                      key={msg.id}
                      className={`rounded-2xl border p-5 transition-colors ${
                        msg.read
                          ? 'border-white/10 bg-[#0d1018]/70'
                          : 'border-blue-500/35 bg-[#0f1422]'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            {!msg.read && (
                              <span className="h-2 w-2 rounded-full bg-blue-400" />
                            )}
                            <h3 className="font-display text-base font-bold text-white">
                              {msg.subject}
                            </h3>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusMeta.style}`}
                            >
                              {statusMeta.label}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-400">
                            From{' '}
                            <span className="font-medium text-slate-200">
                              {msg.name}
                            </span>{' '}
                            (
                            <a
                              href={`mailto:${msg.email}`}
                              className="text-blue-300 hover:underline"
                            >
                              {msg.email}
                            </a>
                            ) • {new Date(msg.createdAt).toLocaleString()}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <a
                            href={`mailto:${msg.email}?subject=${encodeURIComponent(
                              `Re: ${msg.subject}`
                            )}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-white/10"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            <span>Reply</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleToggleRead(msg)}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-white/10"
                          >
                            {msg.read ? (
                              <>
                                <MailOpen className="h-3.5 w-3.5" />
                                <span>Mark Unread</span>
                              </>
                            ) : (
                              <>
                                <MailCheck className="h-3.5 w-3.5" />
                                <span>Mark Read</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(msg.id)}
                            aria-label="Delete message"
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-500/20 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-200 hover:bg-rose-500/20"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="mt-4 whitespace-pre-wrap rounded-xl border border-white/5 bg-[#06070a]/70 p-4 text-sm leading-relaxed text-slate-300">
                        {msg.message}
                      </p>

                      {msg.errorDetail && (
                        <p className="mt-2 text-xs text-amber-300/90">
                          Note: {msg.errorDetail}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: EMAIL SERVICE CONFIGURATION */}
        {activeTab === 'email' && (
          <section className="max-w-3xl">
            <h2 className="font-display text-2xl font-bold text-white">
              Email Service Configuration
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Choose how contact form messages are delivered to{' '}
              <span className="text-slate-200">{emailConfig.recipientEmail}</span>.
            </p>

            <form
              onSubmit={handleSaveEmailConfig}
              className="mt-6 space-y-6 rounded-2xl border border-white/10 bg-[#0d1018]/90 p-6 sm:p-8"
            >
              {/* Provider selector */}
              <div>
                <label className="mb-3 block text-xs font-semibold tracking-wider text-slate-300 uppercase">
                  Active Email Provider
                </label>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      id: 'smtp',
                      title: 'Gmail / SMTP',
                      desc: 'Server-side Nodemailer delivery using Gmail App Password',
                    },
                    {
                      id: 'emailjs',
                      title: 'EmailJS',
                      desc: 'Client-side EmailJS template delivery',
                    },
                    {
                      id: 'none',
                      title: 'Inbox Only',
                      desc: 'Save messages in Admin Inbox without sending email',
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setEmailConfig((prev) => ({ ...prev, provider: opt.id }))
                      }
                      className={`rounded-xl border p-4 text-left transition-all ${
                        emailConfig.provider === opt.id
                          ? 'border-blue-500 bg-blue-500/15 text-white'
                          : 'border-white/10 bg-[#06070a]/70 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <p className="font-display text-sm font-bold">{opt.title}</p>
                      <p className="mt-1 text-xs text-slate-400">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="recipient-email"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-300 uppercase"
                >
                  Destination Email Address
                </label>
                <input
                  id="recipient-email"
                  type="email"
                  required
                  value={emailConfig.recipientEmail}
                  onChange={(e) =>
                    setEmailConfig((prev) => ({
                      ...prev,
                      recipientEmail: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* SMTP Settings */}
              {emailConfig.provider === 'smtp' && (
                <div className="space-y-4 rounded-xl border border-blue-500/20 bg-blue-500/[0.04] p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-blue-200">
                      Gmail / SMTP Settings
                    </h3>
                    {emailConfig.smtp.hasPassword && (
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] text-emerald-300">
                        App Password Saved
                      </span>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-slate-300">
                        SMTP Host
                      </label>
                      <input
                        type="text"
                        value={emailConfig.smtp.host}
                        onChange={(e) =>
                          setEmailConfig((prev) => ({
                            ...prev,
                            smtp: { ...prev.smtp, host: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-slate-300">
                        SMTP Port
                      </label>
                      <input
                        type="number"
                        value={emailConfig.smtp.port}
                        onChange={(e) =>
                          setEmailConfig((prev) => ({
                            ...prev,
                            smtp: {
                              ...prev.smtp,
                              port: Number(e.target.value),
                              secure: Number(e.target.value) === 465,
                            },
                          }))
                        }
                        className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-slate-300">
                        Gmail Address
                      </label>
                      <input
                        type="email"
                        value={emailConfig.smtp.user}
                        onChange={(e) =>
                          setEmailConfig((prev) => ({
                            ...prev,
                            smtp: { ...prev.smtp, user: e.target.value },
                          }))
                        }
                        placeholder="varshanvs06@gmail.com"
                        className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-slate-300">
                        Gmail App Password{' '}
                        {emailConfig.smtp.hasPassword && '(leave blank to keep)'}
                      </label>
                      <input
                        type="password"
                        value={emailConfig.smtp.pass || ''}
                        onChange={(e) =>
                          setEmailConfig((prev) => ({
                            ...prev,
                            smtp: { ...prev.smtp, pass: e.target.value },
                          }))
                        }
                        placeholder="16-character App Password"
                        className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-400">
                    In your Google Account → Security → 2-Step Verification → App
                    passwords, generate an App Password for &ldquo;Mail&rdquo; and
                    paste it above.
                  </p>
                </div>
              )}

              {/* EmailJS Settings */}
              {emailConfig.provider === 'emailjs' && (
                <div className="space-y-4 rounded-xl border border-purple-500/20 bg-purple-500/[0.04] p-5">
                  <h3 className="font-display text-sm font-bold text-purple-200">
                    EmailJS Credentials
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs text-slate-300">
                        Service ID
                      </label>
                      <input
                        type="text"
                        value={emailConfig.emailjs.serviceId}
                        onChange={(e) =>
                          setEmailConfig((prev) => ({
                            ...prev,
                            emailjs: {
                              ...prev.emailjs,
                              serviceId: e.target.value,
                            },
                          }))
                        }
                        placeholder="service_xxxxxxx"
                        className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-slate-300">
                        Template ID
                      </label>
                      <input
                        type="text"
                        value={emailConfig.emailjs.templateId}
                        onChange={(e) =>
                          setEmailConfig((prev) => ({
                            ...prev,
                            emailjs: {
                              ...prev.emailjs,
                              templateId: e.target.value,
                            },
                          }))
                        }
                        placeholder="template_xxxxxxx"
                        className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-slate-300">
                        Public Key
                      </label>
                      <input
                        type="text"
                        value={emailConfig.emailjs.publicKey}
                        onChange={(e) =>
                          setEmailConfig((prev) => ({
                            ...prev,
                            emailjs: {
                              ...prev.emailjs,
                              publicKey: e.target.value,
                            },
                          }))
                        }
                        placeholder="public_key"
                        className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-400">
                    Template variables sent:{' '}
                    <code className="text-slate-200">{'{{from_name}}'}</code>,{' '}
                    <code className="text-slate-200">{'{{from_email}}'}</code>,{' '}
                    <code className="text-slate-200">{'{{subject}}'}</code>,{' '}
                    <code className="text-slate-200">{'{{message}}'}</code>,{' '}
                    <code className="text-slate-200">{'{{reply_to}}'}</code>,{' '}
                    <code className="text-slate-200">{'{{to_email}}'}</code>.
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={savingEmail}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-blue-500 hover:to-purple-500 disabled:opacity-60"
                >
                  {savingEmail ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>Save Email Settings</span>
                </button>

                <button
                  type="button"
                  disabled={testingEmail || emailConfig.provider === 'none'}
                  onClick={handleTestEmail}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {testingEmail ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>Send Test Email</span>
                </button>
              </div>
            </form>
          </section>
        )}

        {/* TAB 3: PORTFOLIO CONTENT EDITOR */}
        {activeTab === 'portfolio' && (
          <section className="max-w-4xl">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Portfolio Content Editor
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Update your profile, social links, bio, and project placeholders.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetPortfolio}
                disabled={savingPortfolio}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Defaults</span>
              </button>
            </div>

            <form onSubmit={handleSavePortfolio} className="space-y-6">
              {/* Personal Info */}
              <div className="rounded-2xl border border-white/10 bg-[#0d1018]/90 p-6">
                <h3 className="mb-4 font-display text-lg font-bold text-white">
                  Personal &amp; Social Links
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={draftPortfolio.personalInfo.name}
                      onChange={(e) =>
                        setDraftPortfolio((p) => ({
                          ...p,
                          personalInfo: { ...p.personalInfo, name: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={draftPortfolio.personalInfo.email}
                      onChange={(e) =>
                        setDraftPortfolio((p) => ({
                          ...p,
                          personalInfo: { ...p.personalInfo, email: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs text-slate-300">
                      Professional Title
                    </label>
                    <input
                      type="text"
                      value={draftPortfolio.personalInfo.title}
                      onChange={(e) =>
                        setDraftPortfolio((p) => ({
                          ...p,
                          personalInfo: { ...p.personalInfo, title: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">
                      GitHub URL
                    </label>
                    <input
                      type="url"
                      value={draftPortfolio.personalInfo.githubUrl}
                      onChange={(e) =>
                        setDraftPortfolio((p) => ({
                          ...p,
                          personalInfo: {
                            ...p.personalInfo,
                            githubUrl: e.target.value,
                            githubLabel: e.target.value.replace(/^https?:\/\//, ''),
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">
                      LinkedIn URL
                    </label>
                    <input
                      type="url"
                      value={draftPortfolio.personalInfo.linkedinUrl}
                      onChange={(e) =>
                        setDraftPortfolio((p) => ({
                          ...p,
                          personalInfo: {
                            ...p.personalInfo,
                            linkedinUrl: e.target.value,
                            linkedinLabel: e.target.value.replace(/^https?:\/\//, ''),
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs text-slate-300">
                      Hero Introduction
                    </label>
                    <textarea
                      rows={2}
                      value={draftPortfolio.personalInfo.heroIntro}
                      onChange={(e) =>
                        setDraftPortfolio((p) => ({
                          ...p,
                          personalInfo: {
                            ...p.personalInfo,
                            heroIntro: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                </div>
              </div>

              {/* About Me */}
              <div className="rounded-2xl border border-white/10 bg-[#0d1018]/90 p-6">
                <h3 className="mb-4 font-display text-lg font-bold text-white">
                  About Me &amp; Career Objective
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">
                      Introduction
                    </label>
                    <textarea
                      rows={3}
                      value={draftPortfolio.aboutData.intro}
                      onChange={(e) =>
                        setDraftPortfolio((p) => ({
                          ...p,
                          aboutData: { ...p.aboutData, intro: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">
                      Interests
                    </label>
                    <textarea
                      rows={2}
                      value={draftPortfolio.aboutData.interests}
                      onChange={(e) =>
                        setDraftPortfolio((p) => ({
                          ...p,
                          aboutData: { ...p.aboutData, interests: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">
                      Career Objective
                    </label>
                    <textarea
                      rows={2}
                      value={draftPortfolio.aboutData.careerObjective}
                      onChange={(e) =>
                        setDraftPortfolio((p) => ({
                          ...p,
                          aboutData: {
                            ...p.aboutData,
                            careerObjective: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#06070a]/90 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Projects Editor */}
              <div className="rounded-2xl border border-white/10 bg-[#0d1018]/90 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold text-white">
                    Projects ({draftPortfolio.projectsData.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftPortfolio((p) => ({
                        ...p,
                        projectsData: [
                          ...p.projectsData,
                          {
                            id: `proj-${Date.now()}`,
                            title: 'New Project Title',
                            category: 'Web / AI Project',
                            description: 'Project summary...',
                            technologies: ['React', 'Python'],
                            features: ['Key feature 1'],
                            githubUrl: '',
                            demoUrl: '',
                            isPlaceholder: false,
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-200 hover:bg-blue-500/20"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Project</span>
                  </button>
                </div>

                <div className="space-y-5">
                  {draftPortfolio.projectsData.map((proj, idx) => (
                    <div
                      key={proj.id}
                      className="rounded-xl border border-white/10 bg-[#06070a]/70 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-blue-300">
                          Project #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftPortfolio((p) => ({
                              ...p,
                              projectsData: p.projectsData.filter(
                                (_, i) => i !== idx
                              ),
                            }))
                          }
                          className="text-xs text-rose-300 hover:text-rose-200"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          value={proj.title}
                          placeholder="Project Title"
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftPortfolio((p) => ({
                              ...p,
                              projectsData: p.projectsData.map((item, i) =>
                                i === idx ? { ...item, title: val } : item
                              ),
                            }));
                          }}
                          className="w-full rounded-lg border border-white/10 bg-[#0d1018] px-3 py-2 text-sm text-white"
                        />
                        <input
                          type="text"
                          value={proj.technologies.join(', ')}
                          placeholder="Technologies (comma-separated)"
                          onChange={(e) => {
                            const techs = e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean);
                            setDraftPortfolio((p) => ({
                              ...p,
                              projectsData: p.projectsData.map((item, i) =>
                                i === idx ? { ...item, technologies: techs } : item
                              ),
                            }));
                          }}
                          className="w-full rounded-lg border border-white/10 bg-[#0d1018] px-3 py-2 text-sm text-white"
                        />
                        <input
                          type="url"
                          value={proj.githubUrl}
                          placeholder="GitHub URL (optional)"
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftPortfolio((p) => ({
                              ...p,
                              projectsData: p.projectsData.map((item, i) =>
                                i === idx ? { ...item, githubUrl: val } : item
                              ),
                            }));
                          }}
                          className="w-full rounded-lg border border-white/10 bg-[#0d1018] px-3 py-2 text-sm text-white"
                        />
                        <input
                          type="url"
                          value={proj.demoUrl}
                          placeholder="Live Demo URL (optional)"
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftPortfolio((p) => ({
                              ...p,
                              projectsData: p.projectsData.map((item, i) =>
                                i === idx ? { ...item, demoUrl: val } : item
                              ),
                            }));
                          }}
                          className="w-full rounded-lg border border-white/10 bg-[#0d1018] px-3 py-2 text-sm text-white"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={proj.description}
                        placeholder="Project description"
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraftPortfolio((p) => ({
                            ...p,
                            projectsData: p.projectsData.map((item, i) =>
                              i === idx ? { ...item, description: val } : item
                            ),
                          }));
                        }}
                        className="w-full rounded-lg border border-white/10 bg-[#0d1018] px-3 py-2 text-sm text-white"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={savingPortfolio}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:from-blue-500 hover:to-purple-500 disabled:opacity-60"
              >
                {savingPortfolio ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>Save Portfolio Changes</span>
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
