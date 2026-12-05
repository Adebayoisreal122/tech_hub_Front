'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Download, Share, X } from 'lucide-react';

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
const KEY = 'ith_install_dismissed';
const SNOOZE_DAYS = 14;

// A small, dismissible "install the app" banner. Android and desktop Chrome use the browser's install prompt;
// iPhones have none, so we show the Share > Add to Home Screen steps instead.
export default function InstallPrompt() {
  const path = usePathname();
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const installed = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone;
    const snoozed = Date.now() - Number(localStorage.getItem(KEY) ?? 0) < SNOOZE_DAYS * 86_400_000;
    if (installed || snoozed) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) { setIos(true); timer = setTimeout(() => setShow(true), 4000); }
    const onPrompt = (e: Event) => { e.preventDefault(); setEvent(e as InstallEvent); setShow(true); };
    const onInstalled = () => setShow(false);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => { clearTimeout(timer); window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('appinstalled', onInstalled); };
  }, []);

  if (!show || (!event && !ios) || path.startsWith('/learn')) return null; // stay out of the way during a class

  const dismiss = () => { localStorage.setItem(KEY, String(Date.now())); setShow(false); };
  const install = async () => {
    if (!event) return;
    await event.prompt();
    const { outcome } = await event.userChoice;
    if (outcome === 'accepted') setShow(false); else dismiss();
  };

  return (
    <section aria-label="Install the app" className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-2xl border border-navy-100 bg-white p-4 shadow-soft sm:left-auto sm:right-4 sm:mx-0">
      <div className="flex items-start gap-3">
        <img src="/icons/icon-192.png" alt="" width={48} height={48} className="h-12 w-12 shrink-0 rounded-xl border border-navy-100" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-navy-900">Install Isrealight Tech Hub</p>
          {event ? (
            <p className="mt-0.5 text-sm text-navy-500">Open your classes from your home screen, like an app.</p>
          ) : (
            <p className="mt-0.5 text-sm text-navy-500">Tap <Share className="mx-0.5 inline h-4 w-4 align-text-bottom" aria-label="Share" /> in your browser, then choose <strong className="font-semibold">Add to Home Screen</strong>.</p>
          )}
          {event && <button onClick={install} className="btn-primary mt-3 py-2"><Download className="h-4 w-4" />Install</button>}
        </div>
        <button onClick={dismiss} aria-label="Not now" className="rounded-lg p-1 text-navy-400 hover:bg-cream-100 hover:text-navy-700"><X className="h-5 w-5" /></button>
      </div>
    </section>
  );
}
