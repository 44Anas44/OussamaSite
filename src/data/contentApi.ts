import type { SiteContent } from './siteContent';

const API_BASE = String(import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function hasRemoteApi(): boolean {
  // In development Vite proxies /api to the local Node server even when
  // VITE_API_URL is empty. In production, set VITE_API_URL unless the API is
  // served from the same origin.
  return Boolean(API_BASE) || import.meta.env.DEV;
}

export function apiEndpoint(path: string): string {
  return `${API_BASE}${path}`;
}

export async function readApiJson<T>(response: Response): Promise<T> {
  const data = (await response.json().catch(() => null)) as { error?: string } | T | null;
  if (!response.ok) {
    throw new ApiError(
      (data as { error?: string } | null)?.error || `The server returned ${response.status}.`,
      response.status
    );
  }
  if (data === null || typeof data !== 'object') {
    throw new ApiError('The server returned an unexpected response.', response.status);
  }
  return data as T;
}

export interface RemoteContentResponse {
  content: SiteContent | null;
  updatedAt: string | null;
  configured: boolean;
}

export interface BackendHealth {
  ok: boolean;
  mongodb: boolean;
  cloudinary: boolean;
  adminAuth: boolean;
  configured: {
    mongodb: boolean;
    cloudinary: boolean;
    adminAuth: boolean;
  };
}

export async function fetchBackendHealth(): Promise<BackendHealth> {
  const response = await fetch(apiEndpoint('/api/health'));
  return readApiJson<BackendHealth>(response);
}

export async function fetchRemoteContent(): Promise<RemoteContentResponse> {
  const response = await fetch(apiEndpoint('/api/content'), { credentials: 'include' });
  return readApiJson<RemoteContentResponse>(response);
}

export async function saveRemoteContent(content: SiteContent): Promise<string> {
  const response = await fetch(apiEndpoint('/api/content'), {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content })
  });
  const data = await readApiJson<{ ok: boolean; updatedAt: string }>(response);
  return data.updatedAt;
}

export async function adminLogin(password: string): Promise<void> {
  const response = await fetch(apiEndpoint('/api/auth/login'), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  });
  await readApiJson<{ ok: boolean }>(response);
}

export async function adminLogout(): Promise<void> {
  const response = await fetch(apiEndpoint('/api/auth/logout'), {
    method: 'POST',
    credentials: 'include'
  });
  await readApiJson<{ ok: boolean }>(response);
}

export async function adminMe(): Promise<{ configured: boolean; authenticated: boolean }> {
  const response = await fetch(apiEndpoint('/api/auth/me'), { credentials: 'include' });
  return readApiJson<{ configured: boolean; authenticated: boolean }>(response);
}

export async function uploadRemoteImage(file: File): Promise<string> {
  const form = new FormData();
  form.append('image', file);
  const response = await fetch(apiEndpoint('/api/uploads/image'), {
    method: 'POST',
    credentials: 'include',
    body: form
  });
  const data = await readApiJson<{ url: string }>(response);
  return data.url;
}
