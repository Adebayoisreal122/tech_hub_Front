export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'https://tech-hub-back.onrender.com/api';
export const DEMO = process.env.NEXT_PUBLIC_DEMO_MODE !== 'false';
export const TOKEN_KEY = 'ith_token';
// Demo mode only: the real admin role must always come from your Express backend.
export const DEMO_ADMIN_EMAIL = 'adebayooluwaferanmi112@gmail.com';

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message ?? 'Something went wrong. Please try again.');
  return data as T;
}
