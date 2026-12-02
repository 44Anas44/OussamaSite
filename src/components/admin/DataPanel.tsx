import { useEffect, useRef, useState } from 'react';
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  CloudIcon,
  DatabaseIcon,
  DownloadIcon,
  Loader2Icon,
  RefreshCwIcon,
  RotateCcwIcon,
  SaveIcon,
  UploadIcon
} from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { fetchBackendHealth, type BackendHealth } from '../../data/contentApi';
import {
  createDefaultSiteContent,
  importSiteContent,
  resetSiteContent
} from '../../data/siteContent';
import { btn, cn, focusRing } from '../../utils/styles';
import { downloadJson } from './adminUtils';
import { PanelHeader, SubSection } from './AdminUI';

export function DataPanel() {
  const {
    content,
    setContent,
    remoteEnabled,
    backendOnline,
    authenticated,
    dirty,
    saveState,
    saveToServer,
    refreshFromServer
  } = useSiteContent();
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [health, setHealth] = useState<BackendHealth | null>(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (!remoteEnabled) return;
    let cancelled = false;
    void fetchBackendHealth()
      .then((value) => {
        if (!cancelled) setHealth(value);
      })
      .catch(() => {
        if (!cancelled) setHealth(null);
      });
    return () => {
      cancelled = true;
    };
  }, [remoteEnabled]);

  const handleExport = () => {
    downloadJson(`lumen-site-content-${new Date().toISOString().slice(0, 10)}.json`, content);
    setMessage({ kind: 'ok', text: 'Your site content has been downloaded.' });
  };

  const handleImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const imported = importSiteContent(JSON.parse(text));
      setContent(imported);
      setMessage({
        kind: 'ok',
        text: `Imported ${imported.locations.length} locations, ${imported.services.length} services and ${imported.products.length} products.`
      });
    } catch (error) {
      setMessage({
        kind: 'error',
        text: error instanceof Error ? error.message : 'That file could not be imported.'
      });
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleReset = () => {
    if (!window.confirm('Reset everything to the original demo content? Your current edits will be lost.')) return;
    resetSiteContent();
    setMessage({ kind: 'ok', text: 'The original site content has been restored.' });
  };

  const handleSaveToServer = async () => {
    setSyncing(true);
    try {
      await saveToServer();
      setMessage({ kind: 'ok', text: 'Content saved to MongoDB. Uploaded images are stored in Cloudinary.' });
    } catch (error) {
      setMessage({
        kind: 'error',
        text: error instanceof Error ? error.message : 'The content could not be saved.'
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleRefresh = async () => {
    setSyncing(true);
    try {
      await refreshFromServer();
      setMessage({ kind: 'ok', text: 'Reloaded the latest content from MongoDB.' });
    } catch (error) {
      setMessage({
        kind: 'error',
        text: error instanceof Error ? error.message : 'The content could not be reloaded.'
      });
    } finally {
      setSyncing(false);
    }
  };

  const summary = [
    { label: 'Locations', value: content.locations.length },
    { label: 'Services', value: content.services.length },
    { label: 'Practitioners', value: content.doctors.length },
    { label: 'Products', value: content.products.length },
    { label: 'Testimonials', value: content.testimonials.length },
    { label: 'FAQs', value: content.faqs.length }
  ];

  const healthItems = [
    {
      label: 'MongoDB',
      ready: Boolean(health?.mongodb),
      configured: Boolean(health?.configured.mongodb)
    },
    {
      label: 'Cloudinary',
      ready: Boolean(health?.cloudinary),
      configured: Boolean(health?.configured.cloudinary)
    },
    {
      label: 'Admin login',
      ready: Boolean(health?.adminAuth),
      configured: Boolean(health?.configured.adminAuth)
    }
  ];

  return (
    <div className="space-y-6">
      <PanelHeader
        title="Backup & reset"
        description="Export a copy before switching devices or clearing browser data. When the backend is connected, Save changes publishes the content to MongoDB."
      />

      <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <h3 className="text-base font-semibold text-ink">Current content</h3>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {summary.map((item) => (
            <div key={item.label} className="rounded-xl bg-canvas p-3">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">{item.label}</dt>
              <dd className="mt-1 text-2xl font-semibold text-ink">{item.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-ink-muted">
          {remoteEnabled
            ? 'Edits are kept in this browser as a local draft until you press Save changes. The server copy in MongoDB is the version visitors see.'
            : 'Content is stored under lumen-site-content-v1 in localStorage. It is specific to this browser and device.'}
        </p>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-ink">
              <CloudIcon className="h-4 w-4" aria-hidden="true" />
              Server sync
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              MongoDB stores the structured content. Cloudinary stores uploaded images. Secrets stay in the
              server environment and are never exposed to the browser.
            </p>
          </div>
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium',
              backendOnline && authenticated
                ? 'bg-brand-50 text-brand-700'
                : backendOnline
                  ? 'bg-amber-50 text-amber-800'
                  : 'bg-canvas text-ink-muted'
            )}>
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                backendOnline && authenticated ? 'bg-brand-500' : backendOnline ? 'bg-amber-500' : 'bg-ink-muted'
              )}
              aria-hidden="true"
            />
            {!remoteEnabled
              ? 'Not configured'
              : backendOnline
                ? authenticated
                  ? dirty
                    ? 'Unsaved changes'
                    : 'Connected'
                  : 'Login required'
                : 'Offline'}
          </span>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {healthItems.map((item) => (
            <div key={item.label} className="flex items-center gap-2 rounded-xl bg-canvas px-3 py-2 text-xs">
              {item.ready ? (
                <CheckCircle2Icon className="h-4 w-4 text-brand-600" aria-hidden="true" />
              ) : (
                <AlertCircleIcon className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              )}
              <span className="font-medium text-ink">{item.label}</span>
              <span className="ml-auto text-ink-muted">
                {item.ready ? 'Ready' : item.configured ? 'Connection failed' : 'Not configured'}
              </span>
            </div>
          ))}
        </div>

        {remoteEnabled && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleSaveToServer()}
              disabled={!authenticated || saveState === 'saving' || syncing || !dirty}
              className={cn(btn('primary', 'sm'))}>
              {saveState === 'saving' || syncing ? (
                <Loader2Icon className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <SaveIcon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Save to MongoDB
            </button>
            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={syncing}
              className={cn(btn('secondary', 'sm'))}>
              <RefreshCwIcon className={cn('h-3.5 w-3.5', syncing && 'animate-spin')} aria-hidden="true" />
              Reload from server
            </button>
            {!authenticated && (
              <span className="self-center text-xs text-ink-muted">Log in from the admin header to save.</span>
            )}
          </div>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={handleExport}
          className={cn(
            'flex flex-col items-start gap-2 rounded-2xl border border-line bg-white p-5 text-left shadow-soft transition-colors hover:border-brand-300 hover:bg-brand-50/40',
            focusRing
          )}>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand-700">
            <DownloadIcon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold text-ink">Export JSON</span>
          <span className="text-xs leading-relaxed text-ink-muted">
            Download everything so you can keep a backup or import it elsewhere.
          </span>
        </button>

        <div
          className={cn(
            'flex flex-col items-start gap-2 rounded-2xl border border-line bg-white p-5 shadow-soft transition-colors hover:border-brand-300 hover:bg-brand-50/40'
          )}>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand-700">
            <UploadIcon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold text-ink">Import JSON</span>
          <span className="text-xs leading-relaxed text-ink-muted">
            Replace the current content with a previously exported file.
          </span>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label="Import site content JSON file"
            onChange={(event) => void handleImport(event.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className={cn(btn('secondary', 'sm'), 'mt-1')}>
            Choose file
          </button>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className={cn(
            'flex flex-col items-start gap-2 rounded-2xl border border-danger-600/20 bg-white p-5 text-left shadow-soft transition-colors hover:border-danger-600/40 hover:bg-danger-50/40',
            focusRing
          )}>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-danger-50 text-danger-700">
            <RotateCcwIcon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold text-ink">Reset to defaults</span>
          <span className="text-xs leading-relaxed text-ink-muted">
            Restore the original clinic details, services, products and copy.
          </span>
        </button>
      </section>

      {message && (
        <div
          role="status"
          className={cn(
            'rounded-xl border px-4 py-3 text-sm',
            message.kind === 'ok'
              ? 'border-brand-200 bg-brand-50 text-brand-800'
              : 'border-danger-600/30 bg-danger-50 text-danger-800'
          )}>
          {message.text}
        </div>
      )}

      <SubSection
        title="How this works"
        description="The admin edits one content object that every page reads from.">
        <ul className="list-inside list-disc space-y-1.5 text-sm leading-relaxed text-ink-soft">
          <li>Edits appear on the site immediately and are cached in this browser.</li>
          <li>Press Save changes to publish the content to MongoDB for all visitors.</li>
          <li>Uploaded images are sent to Cloudinary and only their URLs are stored in MongoDB.</li>
          <li>
            Shop orders are kept in a separate collection and are not part of this content export.
            Download them from the Orders panel with Export CSV.
          </li>
          <li>
            A fresh install starts from{' '}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs">
              {createDefaultSiteContent().clinic.name}
            </code>{' '}
            seed data.
          </li>
        </ul>
        <div className="mt-4 flex items-center gap-2 text-xs text-ink-muted">
          <DatabaseIcon className="h-3.5 w-3.5" aria-hidden="true" />
          Images are uploaded through the API so Cloudinary secrets never reach the browser.
        </div>
      </SubSection>
    </div>
  );
}
