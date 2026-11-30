'use client';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, Circle, ClipboardCheck, PlayCircle } from 'lucide-react';
import ProgressBar from '@/components/ProgressBar';
import QuizPlayer from '@/components/QuizPlayer';
import { getCourse } from '@/lib/data';
import { listQuizzes, type QuizSummary } from '@/lib/features';
import { allLessons, courseProgress } from '@/lib/progress';
import { useApp } from '@/lib/app-context';

export default function LearnPage() {
  const { slug } = useParams<{ slug: string }>();
  const course = getCourse(slug);
  const { ready, user, enrolled, completed, toggleLesson, markQuizPassed } = useApp();
  const router = useRouter();
  const lessons = useMemo(() => (course ? allLessons(course) : []), [course]);
  const [currentId, setCurrentId] = useState<string>();
  const [quizId, setQuizId] = useState<string | null>(null);
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [speed, setSpeed] = useState(1);
  const [note, setNote] = useState('');
  const video = useRef<HTMLVideoElement>(null);

  const allowed = !!course && !!user && enrolled.includes(course.slug);
  useEffect(() => { if (ready && !allowed) router.replace(course ? `/courses/${course.slug}` : '/courses'); }, [ready, allowed, course, router]);
  useEffect(() => { if (allowed && course) listQuizzes(course.slug).then(setQuizzes).catch(() => setQuizzes([])); }, [allowed, course]);
  useEffect(() => {
    if (allowed && !currentId && lessons.length) setCurrentId((lessons.find((l) => !completed.includes(l.id)) ?? lessons[0]).id);
  }, [allowed, currentId, lessons, completed]);
  useEffect(() => { if (currentId) setNote(localStorage.getItem('ith_note_' + currentId) ?? ''); }, [currentId]);
  useEffect(() => { if (video.current) video.current.playbackRate = speed; }, [speed, currentId]);

  if (!ready || !allowed || !course || !currentId) return <div className="grid min-h-screen place-items-center text-navy-400">Loading lesson…</div>;

  const index = lessons.findIndex((l) => l.id === currentId);
  const lesson = lessons[index];
  const done = completed.includes(lesson.id);
  const p = courseProgress(course, completed);
  const goLesson = (id: string) => { setQuizId(null); setCurrentId(id); };

  return (
    <div className="min-h-screen bg-cream-100">
      <header className="flex items-center gap-4 bg-navy-950 px-4 py-3 text-cream-50">
        <Link href="/dashboard" className="flex items-center gap-2 text-sm text-navy-200 hover:text-brand-400"><ArrowLeft className="h-4 w-4" />Portal</Link>
        <p className="flex-1 truncate font-semibold">{course.title}</p>
        <div className="hidden w-48 sm:block"><ProgressBar value={p.pct} light /></div>
        <span className="text-sm text-navy-200">{p.pct}%</span>
      </header>

      <div className="grid lg:grid-cols-[1fr_360px]">
        <div className="p-4 sm:p-6">
          {quizId ? (
            <QuizPlayer
              quizId={quizId}
              onBack={() => setQuizId(null)}
              onResult={(r) => {
                if (r.passed) markQuizPassed(quizId);
                setQuizzes((qs) => qs.map((q) => (q.id === quizId ? { ...q, best: Math.max(q.best ?? 0, r.score), passed: q.passed || r.passed } : q)));
              }}
            />
          ) : (
            <>
              <div className="aspect-video overflow-hidden rounded-2xl bg-navy-950">
                {lesson.videoUrl ? (
                  <video
                    ref={video} key={lesson.id} src={lesson.videoUrl} controls controlsList="nodownload" className="h-full w-full"
                    onLoadedMetadata={(e) => { const t = Number(localStorage.getItem('ith_pos_' + lesson.id)); if (t > 0) e.currentTarget.currentTime = t; e.currentTarget.playbackRate = speed; }}
                    onTimeUpdate={(e) => localStorage.setItem('ith_pos_' + lesson.id, String(Math.floor(e.currentTarget.currentTime)))}
                    onEnded={() => !done && toggleLesson(lesson.id)}
                  />
                ) : (
                  <div className="grid h-full place-items-center text-center text-navy-300"><div><PlayCircle className="mx-auto h-14 w-14 text-brand-500" /><p className="mt-3 text-sm">Add a <code>videoUrl</code> to this lesson in <code>lib/data.ts</code> or your API.</p></div></div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div><h1 className="text-2xl font-bold">{lesson.title}</h1><p className="text-sm text-navy-500">Lesson {index + 1} of {lessons.length} · {lesson.duration}</p></div>
                <div className="flex items-center gap-2">
                  <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="input w-24" aria-label="Playback speed">
                    {[0.75, 1, 1.25, 1.5, 2].map((s) => <option key={s} value={s}>{s}x</option>)}
                  </select>
                  <button onClick={() => toggleLesson(lesson.id)} className={done ? 'btn-ghost' : 'btn-primary'}>
                    <CheckCircle2 className="h-4 w-4" />{done ? 'Completed' : 'Mark as complete'}
                  </button>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button className="btn-ghost" disabled={index === 0} onClick={() => goLesson(lessons[index - 1].id)}><ChevronLeft className="h-4 w-4" />Previous</button>
                <button className="btn-navy" disabled={index === lessons.length - 1} onClick={() => goLesson(lessons[index + 1].id)}>Next lesson<ChevronRight className="h-4 w-4" /></button>
              </div>

              <div className="mt-8">
                <label htmlFor="note" className="label">My notes for this lesson</label>
                <textarea id="note" rows={5} className="input" placeholder="Write what you want to remember" value={note}
                  onChange={(e) => { setNote(e.target.value); localStorage.setItem('ith_note_' + lesson.id, e.target.value); }} />
              </div>
            </>
          )}
        </div>

        <aside className="border-t border-navy-100 bg-white lg:min-h-[calc(100vh-56px)] lg:border-l lg:border-t-0">
          <h2 className="border-b border-navy-100 p-4 font-bold">Course content</h2>
          {course.modules.map((m) => {
            const quiz = quizzes.find((q) => q.moduleId === m.id);
            return (
              <div key={m.id}>
                <p className="bg-cream-100 px-4 py-2 text-sm font-semibold text-navy-700">{m.title}</p>
                {m.lessons.map((l) => (
                  <button key={l.id} onClick={() => goLesson(l.id)} className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-cream-100 ${!quizId && l.id === currentId ? 'border-l-4 border-brand-500 bg-brand-50 font-semibold' : 'border-l-4 border-transparent'}`}>
                    {completed.includes(l.id) ? <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" /> : <Circle className="h-4 w-4 shrink-0 text-navy-300" />}
                    <span className="flex-1">{l.title}</span><span className="text-xs text-navy-400">{l.duration}</span>
                  </button>
                ))}
                {quiz && (
                  <button onClick={() => setQuizId(quiz.id)} className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-cream-100 ${quizId === quiz.id ? 'border-l-4 border-brand-500 bg-brand-50 font-semibold' : 'border-l-4 border-transparent'}`}>
                    <ClipboardCheck className={`h-4 w-4 shrink-0 ${quiz.passed ? 'text-green-600' : 'text-brand-500'}`} />
                    <span className="flex-1">{quiz.title}</span>
                    <span className={`text-xs ${quiz.passed ? 'font-semibold text-green-700' : 'text-navy-400'}`}>{quiz.passed ? `Passed ${quiz.best}%` : quiz.best !== null ? `Best ${quiz.best}%` : `${quiz.questionCount} questions`}</span>
                  </button>
                )}
              </div>
            );
          })}
        </aside>
      </div>
    </div>
  );
}
