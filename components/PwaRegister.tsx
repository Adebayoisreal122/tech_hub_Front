'use client';
import { useEffect } from 'react';

// Registers the service worker in production only, so it never gets in the way while you are developing.
export default function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);
  return null;
}
