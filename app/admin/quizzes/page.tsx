'use client';
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api, DEMO } from '@/lib/api';
import { useAdminData } from '@/lib/admin';
import { courses, mainCourse } from '@/lib/data';
import type { Course } from '@/lib/types';

type AdminQuiz = { id: string; courseTitle?: string; moduleId: string; title: string; passMark: number; questions: unknown[] };
type Draft = { text: string; options: string[]; correctIndex: number; explanation: string };
const blank = (): Draft => ({ text: '', options: ['', '', '', ''], correctIndex: 0, explanation: '' });
// Sample rows for demo mode. They list the level tests without any questions or answers.
const sampleQuizzes: AdminQuiz[] = mainCourse.modules.map((m, i) => ({ id: `demo-${m.id}`, courseTitle: mainCourse.title, moduleId: m.id, title: `Level ${i + 1} Test`, passMark: 70, questions: Array.from({ length: 10 }) }));

export default function AdminQuizzes() {
  const quizzes = useAdminData<AdminQuiz>('/admin/quizzes', sampleQuizzes);
  const courseList = useAdminData<Course>('/admin/courses', courses);
  const mains = courseList.data.filter((c) => c.type === 'main' && c.modules.length > 0);

  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [courseId, setCourseId] = useState('');
  const [moduleId, setModuleId] = useState('');
  const [title, setTitle] = useState('');
  const [passMark, setPassMark] = useState(70);
  const [questions, setQuestions] = useState<Draft[]>([blank()]);
  const course = mains.find((c) => c.id === courseId) ?? mains[0];

  const setQ = (i: number, patch: Partial<Draft>) => setQuestions(questions.map((q, k) => (k === i ? { ...q, ...patch } : q)));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (DEMO) return setMsg('Demo mode: connect your API to save quizzes.');
    try {
      await api('/admin/quizzes', { method: 'POST', body: JSON.stringify({ courseId: course.id, moduleId: moduleId || course.modules[0].id, title, passMark: Number(passMark), questions }) });
      setMsg('Quiz saved.'); setOpen(false); setTitle(''); setQuestions([blank()]); await quizzes.reload();
    } catch (err) { setMsg(err instanceof Error ? err.message : 'Could not save the quiz.'); }
  };

  const remove = async (id: string) => {
    if (DEMO) return setMsg('Demo mode: connect your API to delete quizzes.');
    try { await api(`/admin/quizzes/${id}`, { method: 'DELETE' }); setMsg('Quiz deleted.'); await quizzes.reload(); } catch (err) { setMsg(err instanceof Error ? err.message : 'Could not delete the quiz.'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-navy-500" role="status">{msg || quizzes.error}</p>
        <button className="btn-primary" onClick={() => setOpen(!open)}><Plus className="h-4 w-4" />New quiz</button>
      </div>

      {open && course && (
        <form onSubmit={save} className="card space-y-5 p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div><label className="label" htmlFor="course">Course</label><select id="course" className="input" value={course.id} onChange={(e) => { setCourseId(e.target.value); setModuleId(''); }}>{mains.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
            <div><label className="label" htmlFor="module">Module</label><select id="module" className="input" value={moduleId || course.modules[0].id} onChange={(e) => setModuleId(e.target.value)}>{course.modules.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}</select></div>
            <div><label className="label" htmlFor="title">Quiz title</label><input id="title" required className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
            <div><label className="label" htmlFor="pass">Pass mark (%)</label><input id="pass" type="number" min={1} max={100} required className="input" value={passMark} onChange={(e) => setPassMark(Number(e.target.value))} /></div>
          </div>

          {questions.map((q, i) => (
            <fieldset key={i} className="rounded-xl border border-navy-100 p-4">
              <legend className="px-1 text-sm font-semibold">Question {i + 1}</legend>
              <textarea required className="input" rows={2} placeholder="Question text" aria-label={`Question ${i + 1} text`} value={q.text} onChange={(e) => setQ(i, { text: e.target.value })} />
              <div className="mt-3 space-y-2">
                {q.options.map((opt, j) => (
                  <div key={j} className="flex items-center gap-2">
                    <input type="radio" name={`correct-${i}`} className="accent-brand-500" checked={q.correctIndex === j} onChange={() => setQ(i, { correctIndex: j })} aria-label={`Option ${j + 1} is correct`} />
                    <input required className="input" placeholder={`Option ${j + 1}`} aria-label={`Question ${i + 1} option ${j + 1}`} value={opt} onChange={(e) => setQ(i, { options: q.options.map((o, k) => (k === j ? e.target.value : o)) })} />
                  </div>
                ))}
                <p className="text-xs text-navy-400">Select the radio button beside the correct answer.</p>
              </div>
              <input className="input mt-3" placeholder="Explanation shown after passing (optional)" aria-label={`Question ${i + 1} explanation`} value={q.explanation} onChange={(e) => setQ(i, { explanation: e.target.value })} />
              {questions.length > 1 && <button type="button" className="mt-3 text-sm text-red-600" onClick={() => setQuestions(questions.filter((_, k) => k !== i))}>Remove question</button>}
            </fieldset>
          ))}

          <div className="flex gap-3">
            <button type="button" className="btn-ghost" onClick={() => setQuestions([...questions, blank()])}><Plus className="h-4 w-4" />Add question</button>
            <button className="btn-primary">Save quiz</button>
          </div>
        </form>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead className="bg-cream-100"><tr><th className="th">Quiz</th><th className="th">Course</th><th className="th">Questions</th><th className="th">Pass mark</th><th className="th"><span className="sr-only">Actions</span></th></tr></thead>
          <tbody className="divide-y divide-navy-50">
            {quizzes.data.map((q) => (
              <tr key={q.id}><td className="td font-medium">{q.title}</td><td className="td">{q.courseTitle}</td><td className="td">{q.questions.length}</td><td className="td">{q.passMark}%</td>
                <td className="td text-right"><button aria-label={`Delete ${q.title}`} onClick={() => remove(q.id)} className="text-navy-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button></td></tr>
            ))}
            {!quizzes.loading && !quizzes.data.length && <tr><td className="td text-navy-500" colSpan={5}>No quizzes yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
