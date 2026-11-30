'use client';
import { useCallback, useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { DEMO } from '@/lib/api';
import { deleteReview, getReviews, saveReview, type ReviewsData } from '@/lib/features';
import { useApp } from '@/lib/app-context';

function Stars({ value, className = 'h-4 w-4' }: { value: number; className?: string }) {
  return (
    <span className="flex" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`${className} ${n <= Math.round(value) ? 'fill-brand-400 text-brand-400' : 'text-navy-200'}`} />)}
    </span>
  );
}

export default function Reviews({ slug }: { slug: string }) {
  const { user, enrolled, ready } = useApp();
  const isEnrolled = enrolled.includes(slug);
  const [data, setData] = useState<ReviewsData | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const d = await getReviews(slug, { loggedIn: !!user, enrolled: isEnrolled });
      setData(d);
      if (d.mine) { setRating(d.mine.rating); setComment(d.mine.comment); }
    } catch { setError('Reviews could not be loaded right now.'); }
  }, [slug, user, isEnrolled]);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) return setError('Choose a star rating first.');
    setBusy(true); setError('');
    try { await saveReview(slug, { rating, comment }, user?.name ?? ''); await load(); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not save your review.'); }
    setBusy(false);
  };

  const remove = async () => {
    setBusy(true);
    try { await deleteReview(slug); setRating(0); setComment(''); await load(); } catch { setError('Could not delete your review.'); }
    setBusy(false);
  };

  return (
    <section>
      <h2 className="text-2xl font-bold">Student reviews</h2>
      {DEMO && <p className="mt-1 text-xs text-navy-400">Sample reviews are shown in demo mode.</p>}
      {error && !data && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {data && (
        <>
          <div className="mt-4 flex items-center gap-4">
            <p className="font-display text-4xl font-bold">{data.count ? data.average.toFixed(1) : '–'}</p>
            <div><Stars value={data.average} className="h-5 w-5" /><p className="mt-1 text-sm text-navy-500">{data.count} {data.count === 1 ? 'review' : 'reviews'}</p></div>
          </div>

          {data.canReview ? (
            <form onSubmit={submit} className="card mt-6 space-y-4 p-5">
              <p className="font-semibold">{data.mine ? 'Edit your review' : 'Rate this course'}</p>
              <div role="radiogroup" aria-label="Your rating" className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setRating(n)}>
                    <Star className={`h-7 w-7 ${n <= rating ? 'fill-brand-400 text-brand-400' : 'text-navy-200'}`} />
                  </button>
                ))}
              </div>
              <textarea className="input" rows={3} maxLength={1000} placeholder="Share what you learned (optional)" value={comment} onChange={(e) => setComment(e.target.value)} aria-label="Your review" />
              {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
              <div className="flex gap-2">
                <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : data.mine ? 'Update review' : 'Post review'}</button>
                {data.mine && <button type="button" onClick={remove} disabled={busy} className="btn-ghost">Delete</button>}
              </div>
            </form>
          ) : (
            <p className="mt-4 text-sm text-navy-500">Only enrolled students can review this course.</p>
          )}

          <div className="mt-6 space-y-5">
            {data.reviews.map((r) => (
              <article key={r.id} className="border-b border-navy-100 pb-5 last:border-0">
                <div className="flex items-center gap-3"><Stars value={r.rating} /><span className="text-sm font-semibold">{r.name}</span><span className="text-xs text-navy-400">{new Date(r.date).toLocaleDateString('en-NG')}</span></div>
                {r.comment && <p className="mt-2 text-sm text-navy-700">{r.comment}</p>}
                {r.reply && <p className="mt-3 rounded-lg bg-cream-200 p-3 text-sm text-navy-700"><span className="font-semibold">Reply from the instructor: </span>{r.reply.text}</p>}
              </article>
            ))}
            {!data.reviews.length && <p className="text-sm text-navy-500">No reviews yet. Be the first once you have enrolled.</p>}
          </div>
        </>
      )}
    </section>
  );
}
