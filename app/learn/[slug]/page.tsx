'use client';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, ChevronLeft, ChevronRight, Circle, ClipboardCheck, ExternalLink, ListChecks, PlayCircle, Target } from 'lucide-react';
import Markdown from '@/components/Markdown';
import ProgressBar from '@/components/ProgressBar';
import QuizPlayer from '@/components/QuizPlayer';
import { getCourse } from '@/lib/data';
import { getCourseContent, listQuizzes, type QuizSummary } from '@/lib/features';
import { allLessons, courseProgress } from '@/lib/progress';
import type { Course, ExerciseWork } from '@/lib/types';
import { useApp } from '@/lib/app-context';

type Tab = 'notes' | 'watch' | 'exercise';
const safeLink = (w: { url?: string; query?: string; label: string }) =>
  w.url && /^https?:\/\//.test(w.url) ? w.url : `https://www.youtube.com/results?search_query=${encodeURIComponent(w.query ?? w.label)}`;

export default function LearnPage() {
  const { slug } = useParams<{ slug: string }>();
  const catalog = getCourse(slug);
  const { ready, user, enrolled, completed, toggleLesson, markQuizPassed, exercises, saveExercise } = useApp();
  const router = useRouter();

  const [course, setCourse] = useState<Course | null>(null); // full class content, loaded for enrolled students only
  const [loadError, setLoadError] = useState('');
  const [currentId, setCurrentId] = useState<string>();
  const [quizId, setQuizId] = useState<string | null>(null);
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [tab, setTab] = useState<Tab>('notes');
  const [speed, setSpeed] = useState(1);
  const [note, setNote] = useState('');
  const [submission, setSubmission] = useState('');
  const [saveMsg, setSaveMsg] = useState('');
  const video = useRef<HTMLVideoElement>(null);

  const allowed = !!catalog && !!user && enrolled.includes(catalog.slug);
  const lessons = useMemo(() => (course ? allLessons(course) : []), [course]);

  useEffect(() => { if (ready && !allowed) router.replace(catalog ? `/courses/${catalog.slug}` : '/courses'); }, [ready, allowed, catalog, router]);
  useEffect(() => {
    if (!allowed || !catalog) return;
    getCourseContent(catalog.slug).then(setCourse).catch(() => setLoadError('We could not load this course. Please refresh the page.'));
    listQuizzes(catalog.slug).then(setQuizzes).catch(() => setQuizzes([]));
  }, [allowed, catalog]);
  useEffect(() => {
    if (lessons.length && !currentId) setCurrentId((lessons.find((l) => !completed.includes(l.id)) ?? lessons[0]).id);
  }, [lessons, currentId, completed]);
  useEffect(() => {
    if (!currentId) return;
    setNote(localStorage.getItem('ith_note_' + currentId) ?? '');
    setSubmission(exercises[currentId]?.submission ?? '');
    setSaveMsg('');
  }, [currentId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (video.current) video.current.playbackRate = speed; }, [speed, currentId, tab]);

  if (loadError) return <div className="grid min-h-screen place-items-center px-4 text-center text-red-600" role="alert">{loadError}</div>;
  if (!ready || !allowed || !course || !currentId) return <div className="grid min-h-screen place-items-center text-navy-400">Loading your class…</div>;

  const index = lessons.findIndex((l) => l.id === currentId);
  const lesson = lessons[index];
  const level = course.modules.find((m) => m.lessons.some((l) => l.id === lesson.id));
  const number = new Map(lessons.map((l, i) => [l.id, i + 1]));
  const done = completed.includes(lesson.id);
  const p = courseProgress(course, completed);
  const tasks = lesson.exercise?.tasks ?? [];
  const work: ExerciseWork = exercises[lesson.id] ?? { checked: [], submission: '' };
  const goLesson = (id: string) => { setQuizId(null); setCurrentId(id); setTab('notes'); };

  const persist = async (next: ExerciseWork) => {
    setSaveMsg('Saving…');
    try { await saveExercise(lesson.id, next); setSaveMsg('Saved'); }
    catch (e) { setSaveMsg(e instanceof Error ? e.message : 'Could not save. Please try again.'); }
  };
  const toggleTask = (i: number) =>
    persist({ checked: work.checked.includes(i) ? work.checked.filter((x) => x !== i) : [...work.checked, i].sort((a, b) => a - b), submission: work.submission });

  const tabs: { id: Tab; label: string; icon: typeof BookOpen }[] = [
    { id: 'notes', label: 'Notes', icon: BookOpen },
    { id: 'watch', label: 'Watch', icon: PlayCircle },
    { id: 'exercise', label: tasks.length ? `Exercise (${work.checked.length}/${tasks.length})` : 'Exercise', icon: ListChecks },
  ];

  return (
    <div className="min-h-screen bg-cream-100">
      <header className="flex items-center gap-4 bg-navy-950 px-4 py-3 text-cream-50">
        <Link href="/dashboard" className="flex items-center gap-2 text-sm text-navy-200 hover:text-brand-400"><ArrowLeft className="h-4 w-4" />Portal</Link>
        <p className="flex-1 truncate font-semibold">{course.title}</p>
        <div className="hidden w-48 sm:block"><ProgressBar value={p.pct} light /></div>
        <span className="text-sm text-navy-200">{p.pct}%</span>
      </header>

      <div className="grid lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 p-4 sm:p-6">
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
              <p className="text-sm font-medium text-brand-600">{[level?.title, lesson.section].filter(Boolean).join(' · ')}</p>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Class {index + 1}: {lesson.title}</h1>
              <p className="mt-1 text-sm text-navy-500">Class {index + 1} of {lessons.length} · {lesson.duration}</p>

              <div role="tablist" aria-label="Class sections" className="mt-6 flex gap-1 overflow-x-auto border-b border-navy-100">
                {tabs.map(({ id, label, icon: Icon }) => (
                  <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                    className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${tab === id ? 'border-brand-500 text-brand-700' : 'border-transparent text-navy-500 hover:text-navy-800'}`}>
                    <Icon className="h-4 w-4" />{label}
                  </button>
                ))}
              </div>

              <div className="mt-6" role="tabpanel">
                {tab === 'notes' && (
                  <div className="space-y-6">
                    {!!lesson.objectives?.length && (
                      <div className="card p-5">
                        <p className="flex items-center gap-2 font-semibold"><Target className="h-4 w-4 text-brand-500" />By the end of this class you will</p>
                        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-navy-700">{lesson.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
                      </div>
                    )}
                    {lesson.notes ? <Markdown text={lesson.notes} /> : <p className="text-navy-500">Notes for this class are coming soon.</p>}
                    <div>
                      <label htmlFor="note" className="label">My own notes</label>
                      <textarea id="note" rows={4} className="input" placeholder="Write what you want to remember" value={note}
                        onChange={(e) => { setNote(e.target.value); localStorage.setItem('ith_note_' + lesson.id, e.target.value); }} />
                    </div>
                  </div>
                )}

                {tab === 'watch' && (
                  <div className="space-y-6">
                    <div className="aspect-video overflow-hidden rounded-2xl bg-navy-950">
                      {lesson.videoUrl ? (
                        <video
                          ref={video} key={lesson.id} src={lesson.videoUrl} controls controlsList="nodownload" className="h-full w-full"
                          onLoadedMetadata={(e) => { const t = Number(localStorage.getItem('ith_pos_' + lesson.id)); if (t > 0) e.currentTarget.currentTime = t; e.currentTarget.playbackRate = speed; }}
                          onTimeUpdate={(e) => localStorage.setItem('ith_pos_' + lesson.id, String(Math.floor(e.currentTarget.currentTime)))}
                        />
                      ) : (
                        <div className="grid h-full place-items-center px-6 text-center text-navy-300"><div><PlayCircle className="mx-auto h-14 w-14 text-brand-500" /><p className="mt-3 text-sm">Your instructor will add the class video here. Use the recommended videos below in the meantime.</p></div></div>
                      )}
                    </div>
                    {lesson.videoUrl && (
                      <div className="flex items-center gap-2"><label htmlFor="speed" className="text-sm text-navy-500">Speed</label>
                        <select id="speed" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="input w-24">{[0.75, 1, 1.25, 1.5, 2].map((s) => <option key={s} value={s}>{s}x</option>)}</select></div>
                    )}
                    {!!lesson.watch?.length && (
                      <div className="card p-5">
                        <p className="font-semibold">Recommended watching</p>
                        <ul className="mt-3 space-y-2">
                          {lesson.watch.map((w) => (
                            <li key={w.label}><a href={safeLink(w)} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm font-medium text-brand-700 hover:underline"><ExternalLink className="h-4 w-4 shrink-0" />{w.label}{!w.url && <span className="font-normal text-navy-400">(search on YouTube)</span>}</a></li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <p className="rounded-xl border-l-4 border-brand-400 bg-brand-50 p-4 text-sm text-navy-800">Do not just watch. Pause the video, type the code yourself and try your own version. Learn, watch, practise, build, break, debug, rebuild.</p>
                  </div>
                )}

                {tab === 'exercise' && (
                  lesson.exercise ? (
                    <div className="space-y-5">
                      <div>
                        <h2 className="text-xl font-bold">{lesson.exercise.title}</h2>
                        <p className="mt-1 text-navy-600">{lesson.exercise.instructions}</p>
                      </div>
                      <div className="card divide-y divide-navy-50">
                        {tasks.map((t, i) => (
                          <label key={t} className="flex cursor-pointer items-start gap-3 p-4 text-sm">
                            <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-500" checked={work.checked.includes(i)} onChange={() => toggleTask(i)} />
                            <span className={work.checked.includes(i) ? 'text-navy-400 line-through' : 'text-navy-800'}>{t}</span>
                          </label>
                        ))}
                      </div>
                      <ProgressBar value={Math.round((work.checked.length / tasks.length) * 100)} />
                      <div>
                        <label htmlFor="submission" className="label">Link to your work or a note for your instructor (optional)</label>
                        <div className="flex gap-2">
                          <input id="submission" className="input" maxLength={500} placeholder="https://github.com/you/project or https://your-site.netlify.app" value={submission} onChange={(e) => setSubmission(e.target.value)} />
                          <button className="btn-navy" onClick={() => persist({ checked: work.checked, submission })}>Save</button>
                        </div>
                        <p className="mt-2 text-sm text-navy-500" role="status">{saveMsg}</p>
                      </div>
                      <p className="rounded-xl border-l-4 border-brand-400 bg-brand-50 p-4 text-sm text-navy-800">Try this once you finish: break your work on purpose, find the problem and fix it. That is how real developers learn.</p>
                    </div>
                  ) : <p className="text-navy-500">There is no exercise for this class.</p>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-navy-100 pt-6">
                <button className="btn-ghost" disabled={index === 0} onClick={() => goLesson(lessons[index - 1].id)}><ChevronLeft className="h-4 w-4" />Previous</button>
                <button onClick={() => toggleLesson(lesson.id)} className={done ? 'btn-ghost' : 'btn-primary'}><CheckCircle2 className="h-4 w-4" />{done ? 'Class completed' : 'Mark class as complete'}</button>
                <button className="btn-navy" disabled={index === lessons.length - 1} onClick={() => goLesson(lessons[index + 1].id)}>Next class<ChevronRight className="h-4 w-4" /></button>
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
                <p className="bg-navy-900 px-4 py-2.5 text-sm font-semibold text-cream-50">{m.title}</p>
                {m.lessons.map((l, k) => (
                  <div key={l.id}>
                    {l.section && l.section !== m.lessons[k - 1]?.section && <p className="bg-cream-100 px-4 py-1.5 text-xs font-semibold text-navy-600">{l.section}</p>}
                    <button onClick={() => goLesson(l.id)} className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-cream-100 ${!quizId && l.id === currentId ? 'border-l-4 border-brand-500 bg-brand-50 font-semibold' : 'border-l-4 border-transparent'}`}>
                      {completed.includes(l.id) ? <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" /> : <Circle className="h-4 w-4 shrink-0 text-navy-300" />}
                      <span className="flex-1">{number.get(l.id)}. {l.title}</span>
                    </button>
                  </div>
                ))}
                {quiz && (
                  <button onClick={() => setQuizId(quiz.id)} className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-brand-100 ${quizId === quiz.id ? 'border-l-4 border-brand-500 bg-brand-100 font-semibold' : 'border-l-4 border-transparent bg-brand-50'}`}>
                    <ClipboardCheck className={`h-4 w-4 shrink-0 ${quiz.passed ? 'text-green-600' : 'text-brand-600'}`} />
                    <span className="flex-1">{quiz.title}</span>
                    <span className={`text-xs ${quiz.passed ? 'font-semibold text-green-700' : 'text-navy-500'}`}>{quiz.passed ? `Passed ${quiz.best}%` : quiz.best !== null ? `Best ${quiz.best}%` : `${quiz.questionCount} questions`}</span>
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
