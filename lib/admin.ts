'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, DEMO } from './api';

/** Loads a list from the admin API, or returns the given sample rows in demo mode. */
export function useAdminData<T>(path: string, demo: T[]) {
  const [data, setData] = useState<T[]>(DEMO ? demo : []);
  const [loading, setLoading] = useState(!DEMO);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    if (DEMO) return;
    setLoading(true);
    try { setData(await api<T[]>(path)); setError(''); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load data.'); }
    setLoading(false);
  }, [path]);

  useEffect(() => { reload(); }, [reload]);
  return { data, loading, error, reload };
}
