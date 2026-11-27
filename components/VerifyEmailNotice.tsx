'use client';
import { useState } from 'react';
import { MailWarning } from 'lucide-react';
import { api } from '@/lib/api';

export default function VerifyEmailNotice({ email }: { email: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  const resend = async () => {
    setState('sending'); setError('');
    try { await api('/auth/resend-verification', { method: 'POST' }); setState('sent'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not send the email.'); setState('error'); }
  };

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm text-navy-800" role="status">
      <MailWarning className="h-5 w-5 shrink-0 text-brand-600" />
      <p className="min-w-0 flex-1">
        {state === 'sent' ? `We sent a new link to ${email}. Check your inbox and spam folder.` : `Confirm your email address (${email}) to enrol in courses.`}
      </p>
      {state !== 'sent' && <button onClick={resend} disabled={state === 'sending'} className="btn-ghost py-1.5">{state === 'sending' ? 'Sending…' : 'Resend link'}</button>}
      {state === 'error' && <p className="w-full text-red-600" role="alert">{error}</p>}
    </div>
  );
}
