import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  getSiteContent,
  mergeWithDefaults,
  setSiteContent,
  subscribeSiteContent,
  type SiteContent
} from '../data/siteContent';
import {
  ApiError,
  adminLogin,
  adminLogout,
  adminMe,
  fetchRemoteContent,
  hasRemoteApi,
  saveRemoteContent
} from '../data/contentApi';

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

interface SiteContentContextValue {
  content: SiteContent;
  setContent: (updater: SiteContent | ((previous: SiteContent) => SiteContent)) => void;
  remoteEnabled: boolean;
  backendOnline: boolean;
  checkingAuth: boolean;
  authenticated: boolean;
  dirty: boolean;
  saveState: SaveState;
  saveMessage: string | null;
  lastSavedAt: string | null;
  login: (password: string) => Promise<void>;
  logout: () => Promise<void>;
  saveToServer: () => Promise<void>;
  refreshFromServer: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

export function SiteContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContentState] = useState<SiteContent>(() => getSiteContent());
  const remoteEnabled = hasRemoteApi();
  const [backendOnline, setBackendOnline] = useState(!remoteEnabled);
  const [checkingAuth, setCheckingAuth] = useState(remoteEnabled);
  const [authenticated, setAuthenticated] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  useEffect(() => subscribeSiteContent(() => setContentState(getSiteContent())), []);

  const refreshFromServer = useCallback(async () => {
    const response = await fetchRemoteContent();
    setBackendOnline(true);
    if (response.content) {
      setSiteContent(mergeWithDefaults(response.content));
      setDirty(false);
      setSaveState('saved');
      setLastSavedAt(response.updatedAt);
      setSaveMessage('Loaded the latest content from MongoDB.');
    } else {
      setSaveState('idle');
      setSaveMessage('No content has been saved to MongoDB yet. Click Save changes to publish this version.');
    }
  }, []);

  useEffect(() => {
    if (!remoteEnabled) return;

    let cancelled = false;
    void (async () => {
      const [authResult, contentResult] = await Promise.allSettled([adminMe(), fetchRemoteContent()]);
      if (cancelled) return;

      if (authResult.status === 'fulfilled') {
        setAuthenticated(Boolean(authResult.value?.authenticated));
      } else {
        setAuthenticated(false);
      }

      if (contentResult.status === 'fulfilled') {
        setBackendOnline(true);
        const response = contentResult.value;
        if (response?.content) {
          setSiteContent(mergeWithDefaults(response.content));
          setDirty(false);
          setSaveState('saved');
          setLastSavedAt(response.updatedAt);
        }
      } else if (authResult.status === 'rejected') {
        setBackendOnline(false);
      }

      setCheckingAuth(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [remoteEnabled]);

  const setContent = useCallback(
    (updater: SiteContent | ((previous: SiteContent) => SiteContent)) => {
      const next = typeof updater === 'function' ? updater(getSiteContent()) : updater;
      setSiteContent(next);
      setDirty(true);
      setSaveState('idle');
      setSaveMessage(null);
    },
    []
  );

  const login = useCallback(
    async (password: string) => {
      await adminLogin(password);
      setBackendOnline(true);
      setAuthenticated(true);
      setSaveMessage('Logged in. You can now save changes to MongoDB.');
      await refreshFromServer().catch(() => undefined);
    },
    [refreshFromServer]
  );

  const logout = useCallback(async () => {
    await adminLogout().catch(() => undefined);
    setAuthenticated(false);
    setSaveState('idle');
    setSaveMessage('Logged out.');
  }, []);

  const saveToServer = useCallback(async () => {
    if (!remoteEnabled) {
      throw new Error('The backend is not configured. Set VITE_API_URL to your API address.');
    }
    if (!authenticated) {
      throw new Error('Please log in before saving to MongoDB.');
    }

    setSaveState('saving');
    setSaveMessage(null);
    try {
      const updatedAt = await saveRemoteContent(getSiteContent());
      setDirty(false);
      setSaveState('saved');
      setLastSavedAt(updatedAt);
      setSaveMessage('Saved to MongoDB.');
    } catch (error) {
      setSaveState('error');
      if (error instanceof ApiError && error.status === 401) {
        setAuthenticated(false);
        setSaveMessage('Your session expired. Log in again, then save.');
      } else {
        setSaveMessage(error instanceof Error ? error.message : 'The content could not be saved.');
      }
      throw error;
    }
  }, [authenticated, remoteEnabled]);

  const value = useMemo(
    () => ({
      content,
      setContent,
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
      saveToServer,
      refreshFromServer
    }),
    [
      content,
      setContent,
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
      saveToServer,
      refreshFromServer
    ]
  );

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent(): SiteContentContextValue {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteContent must be used within SiteContentProvider');
  return ctx;
}
