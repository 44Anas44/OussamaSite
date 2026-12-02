import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  CheckCircle2Icon,
  ClipboardListIcon,
  CloudIcon,
  DatabaseIcon,
  FileTextIcon,
  HeartPulseIcon,
  Loader2Icon,
  LogInIcon,
  LogOutIcon,
  MapPinIcon,
  PackageIcon,
  SaveIcon,
  SettingsIcon,
  ShieldCheckIcon,
  StethoscopeIcon,
  UsersIcon
} from 'lucide-react';
import { ContentPanel } from '../components/admin/ContentPanel';
import { DataPanel } from '../components/admin/DataPanel';
import { GeneralPanel } from '../components/admin/GeneralPanel';
import { LocationsPanel } from '../components/admin/LocationsPanel';
import { OrdersPanel } from '../components/admin/OrdersPanel';
import { ProductsPanel } from '../components/admin/ProductsPanel';
import { ServicesPanel } from '../components/admin/ServicesPanel';
import { TeamPanel } from '../components/admin/TeamPanel';
import { useSiteContent } from '../contexts/SiteContentContext';
import { btn, cn, focusRing, inputBase } from '../utils/styles';

type SectionId = 'general' | 'locations' | 'services' | 'team' | 'products' | 'orders' | 'content' | 'data';

const sections: { id: SectionId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'general', label: 'General & contact', icon: SettingsIcon },
  { id: 'locations', label: 'Locations', icon: MapPinIcon },
  { id: 'services', label: 'Services', icon: StethoscopeIcon },
  { id: 'team', label: 'Team', icon: UsersIcon },
  { id: 'products', label: 'Products', icon: PackageIcon },
  { id: 'orders', label: 'Orders', icon: ClipboardListIcon },
  { id: 'content', label: 'Copy & social proof', icon: FileTextIcon },
  { id: 'data', label: 'Backup & reset', icon: DatabaseIcon }
];

const panelTitles: Record<SectionId, string> = {
  general: 'General',
  locations: 'Locations',
  services: 'Services',
  team: 'Team',
  products: 'Products',
  orders: 'Orders',
  content: 'Content',
  data: 'Data'
};

export function Admin() {
  const [active, setActive] = useState<SectionId>('general');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);
  const [localMode, setLocalMode] = useState(false);
  const {
    content,
    remoteEnabled,
    backendOnline,
    checkingAuth,
    authenticated,
    dirty,
    saveState,
    saveMessage,
    lastSavedAt,
    login,
    logout,
    saveToServer
  } = useSiteContent();

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginBusy(true);
    setLoginError(null);
    try {
      await login(password);
      setPassword('');
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'The login could not be completed.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleSave = async () => {
    try {
      await saveToServer();
    } catch {
      // saveMessage already contains the user-facing error.
    }
  };

  const needsLogin = remoteEnabled && !checkingAuth && !authenticated && !localMode;
  const canSave = remoteEnabled && backendOnline && authenticated;
  const status = !remoteEnabled
    ? { label: 'Local browser mode', tone: 'muted' as const }
    : checkingAuth
      ? { label: 'Connecting…', tone: 'muted' as const }
      : !backendOnline
        ? { label: 'Backend offline', tone: 'danger' as const }
        : !authenticated
          ? { label: 'Read-only', tone: 'muted' as const }
          : saveState === 'saving'
            ? { label: 'Saving…', tone: 'muted' as const }
            : dirty
              ? { label: 'Unsaved changes', tone: 'warning' as const }
              : saveState === 'error'
                ? { label: 'Save failed', tone: 'danger' as const }
                : {
                    label: lastSavedAt
                      ? `Saved ${new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                      : 'Connected',
                    tone: 'ok' as const
                  };

  const statusClasses = {
    muted: 'bg-canvas text-ink-muted',
    danger: 'bg-danger-50 text-danger-700',
    warning: 'bg-amber-50 text-amber-800',
    ok: 'bg-brand-50 text-brand-700'
  }[status.tone];

  const dotClasses = {
    muted: 'bg-ink-muted',
    danger: 'bg-danger-600',
    warning: 'bg-amber-500',
    ok: 'bg-brand-500'
  }[status.tone];

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4 sm:px-6">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-signal">
            <HeartPulseIcon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{content.clinic.name} — Admin</p>
            <p className="hidden text-xs text-ink-muted sm:block">Edit your site content</p>
          </div>

          <span
            className={cn(
              'hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium sm:inline-flex',
              statusClasses
            )}>
            <span className={cn('h-1.5 w-1.5 rounded-full', dotClasses)} aria-hidden="true" />
            {status.label}
          </span>

          {canSave && (
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saveState === 'saving' || !dirty}
              className={cn(btn('primary', 'sm'), 'shrink-0')}>
              {saveState === 'saving' ? (
                <Loader2Icon className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <SaveIcon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{saveState === 'saving' ? 'Saving…' : 'Save changes'}</span>
            </button>
          )}

          {remoteEnabled && authenticated && (
            <button
              type="button"
              onClick={() => void logout()}
              aria-label="Log out"
              className={cn(
                'grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-ink-muted transition-colors hover:border-danger-600/30 hover:bg-danger-50 hover:text-danger-700',
                focusRing
              )}>
              <LogOutIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          <Link
            to="/"
            className={cn(
              'inline-flex h-9 items-center gap-2 rounded-full border border-line px-3.5 text-xs font-semibold text-ink transition-colors hover:border-brand-300 hover:bg-brand-50',
              focusRing
            )}>
            <ArrowLeftIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">View site</span>
          </Link>
        </div>
      </header>

      {needsLogin ? (
        <div className="mx-auto flex max-w-lg flex-col gap-5 px-4 py-12 sm:px-6 sm:py-20">
          <section className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-700">
              <ShieldCheckIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-ink">Admin login</h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Enter the <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-xs">ADMIN_PASSWORD</code>{' '}
              configured on your backend. Content is stored in MongoDB and images in Cloudinary.
            </p>

            {!backendOnline && (
              <div className="mt-4 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  The API is unreachable. Check that the backend is running and that{' '}
                  <code className="font-mono text-xs">VITE_API_URL</code> points to it.
                </p>
              </div>
            )}

            <form onSubmit={(event) => void handleLogin(event)} className="mt-5 space-y-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Password
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  placeholder="Admin password"
                  className={inputBase}
                  disabled={!backendOnline || loginBusy}
                />
              </label>
              {loginError && (
                <p role="alert" className="flex items-start gap-2 text-xs leading-relaxed text-danger-700">
                  <AlertCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {loginError}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={!backendOnline || loginBusy || !password}
                  className={cn(btn('primary', 'md'))}>
                  {loginBusy ? (
                    <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <LogInIcon className="h-4 w-4" aria-hidden="true" />
                  )}
                  {loginBusy ? 'Logging in…' : 'Log in'}
                </button>
                <button
                  type="button"
                  onClick={() => setLocalMode(true)}
                  className={cn(btn('secondary', 'md'))}>
                  Continue locally
                </button>
              </div>
            </form>
          </section>

          <p className="px-2 text-center text-xs leading-relaxed text-ink-muted">
            “Continue locally” keeps edits in this browser only. Use it for previewing when the backend is
            offline; MongoDB saving requires a login.
          </p>
        </div>
      ) : checkingAuth ? (
        <div className="mx-auto flex max-w-lg flex-col items-center gap-3 px-4 py-24 text-center">
          <Loader2Icon className="h-6 w-6 animate-spin text-brand-700" aria-hidden="true" />
          <p className="text-sm text-ink-muted">Connecting to the backend…</p>
        </div>
      ) : (
        <div className="mx-auto flex max-w-[1600px] flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:gap-8 lg:py-8">
          <nav aria-label="Admin sections" className="lg:w-64 lg:shrink-0">
            <div className="flex gap-2 overflow-x-auto pb-2 lg:sticky lg:top-24 lg:block lg:space-y-1 lg:overflow-visible lg:pb-0">
              {sections.map((section) => {
                const Icon = section.icon;
                const isActive = section.id === active;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => {
                      setActive(section.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                      focusRing,
                      isActive
                        ? 'bg-ink text-white shadow-sm'
                        : 'text-ink-soft hover:bg-white hover:text-ink'
                    )}>
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {section.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 hidden rounded-xl border border-line bg-white p-4 text-xs leading-relaxed text-ink-muted lg:block">
              {remoteEnabled ? (
                <>
                  <p className="flex items-center gap-2 font-semibold text-ink">
                    <CloudIcon className="h-4 w-4" aria-hidden="true" />
                    Server mode
                  </p>
                  <p className="mt-2">
                    Edits remain local until you press <strong>Save changes</strong>. Uploaded images go to
                    Cloudinary and content to MongoDB.
                  </p>
                </>
              ) : (
                <>
                  <p className="flex items-center gap-2 font-semibold text-ink">
                    <ClipboardListIcon className="h-4 w-4" aria-hidden="true" />
                    Local mode
                  </p>
                  <p className="mt-2">
                    The backend is not configured, so edits stay in this browser. Add{' '}
                    <code className="font-mono text-[11px]">VITE_API_URL</code> to enable saving.
                  </p>
                </>
              )}
            </div>
          </nav>

          <main className="min-w-0 flex-1">
            <div className="mb-5 flex items-center gap-2 text-xs text-ink-muted">
              <span>Admin</span>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-ink">{panelTitles[active]}</span>
            </div>

            {saveMessage && (
              <div
                role="status"
                className={cn(
                  'mb-5 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm',
                  saveState === 'error'
                    ? 'border-danger-600/30 bg-danger-50 text-danger-800'
                    : saveState === 'saved'
                      ? 'border-brand-200 bg-brand-50 text-brand-800'
                      : 'border-line bg-white text-ink-soft'
                )}>
                {saveState === 'error' ? (
                  <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                ) : saveState === 'saved' ? (
                  <CheckCircle2Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ClipboardListIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                {saveMessage}
              </div>
            )}

            {active === 'general' && <GeneralPanel />}
            {active === 'locations' && <LocationsPanel />}
            {active === 'services' && <ServicesPanel />}
            {active === 'team' && <TeamPanel />}
            {active === 'products' && <ProductsPanel />}
            {active === 'orders' && <OrdersPanel />}
            {active === 'content' && <ContentPanel />}
            {active === 'data' && <DataPanel />}
          </main>
        </div>
      )}
    </div>
  );
}
