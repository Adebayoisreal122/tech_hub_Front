'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Course, PaymentRecord, User } from './types';
import { api, DEMO, DEMO_ADMIN_EMAIL, TOKEN_KEY } from './api';

type Records = { enrolled: string[]; completed: string[]; payments: PaymentRecord[] };
type State = Records & { user: User | null };
type Ctx = State & {
  ready: boolean; isAdmin: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
  refresh: () => Promise<void>;
  enroll: (course: Course) => Promise<string>;
  toggleLesson: (lessonId: string) => void;
};

const KEY = 'ith_state_v1';
const empty: State = { user: null, enrolled: [], completed: [], payments: [] };
const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(empty);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) setState(JSON.parse(raw));
        if (!DEMO && localStorage.getItem(TOKEN_KEY)) {
          const [user, records] = await Promise.all([api<User>('/auth/me'), api<Records>('/me/records')]);
          setState({ user, ...records });
        }
      } catch {
        localStorage.removeItem(TOKEN_KEY);
      }
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, ready]);

  const authenticate = useCallback(async (path: string, body: object, demoUser: User) => {
    if (DEMO) {
      setState((s) => ({ ...s, user: demoUser }));
      return demoUser;
    }
    const res = await api<{ token: string; user: User }>(path, { method: 'POST', body: JSON.stringify(body) });
    localStorage.setItem(TOKEN_KEY, res.token);
    const records = await api<Records>('/me/records');
    setState({ user: res.user, ...records });
    return res.user;
  }, []);

  const demoUser = (name: string, email: string): User => ({
    id: 'demo-' + email, name, email,
    role: email.toLowerCase() === DEMO_ADMIN_EMAIL ? 'admin' : 'student', emailVerified: true,
  });

  const value = useMemo<Ctx>(() => ({
    ...state, ready, isAdmin: state.user?.role === 'admin',
    login: (email, password) => authenticate('/auth/login', { email, password }, demoUser(email.split('@')[0], email)),
    register: (name, email, password) => authenticate('/auth/register', { name, email, password }, demoUser(name, email)),
    logout: () => { localStorage.removeItem(TOKEN_KEY); setState(empty); },
    refresh: async () => {
      if (DEMO) return;
      const [user, records] = await Promise.all([api<User>('/auth/me'), api<Records>('/me/records')]);
      setState({ user, ...records });
    },
    enroll: async (course) => {
      if (DEMO) {
        const ref = 'DEMO-' + Date.now();
        setState((s) => ({
          ...s,
          enrolled: s.enrolled.includes(course.slug) ? s.enrolled : [...s.enrolled, course.slug],
          payments: [{ id: ref, courseSlug: course.slug, amount: course.price, date: new Date().toISOString(), status: 'success', reference: ref }, ...s.payments],
        }));
        return '/dashboard/courses';
      }
      // Real mode: backend creates a Paystack transaction and returns the hosted checkout URL
      const res = await api<{ authorization_url: string }>('/payments/initialize', { method: 'POST', body: JSON.stringify({ courseId: course.id }) });
      return res.authorization_url;
    },
    toggleLesson: (lessonId) => {
      setState((s) => ({
        ...s,
        completed: s.completed.includes(lessonId) ? s.completed.filter((x) => x !== lessonId) : [...s.completed, lessonId],
      }));
      if (!DEMO) api('/progress', { method: 'POST', body: JSON.stringify({ lessonId }) }).catch(() => {});
    },
  }), [state, ready, authenticate]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
