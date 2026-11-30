'use client';
import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { getQuiz, submitAttempt, type AttemptResult, type QuizDetail } from '@/lib/features';

export default function QuizPlayer({ quizId, onBack, onResult }: { quizId: string; onBack: () => void; onResult: (r: AttemptResult) => void }) {
  const [quiz, setQuiz] = useState<QuizDetail | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setQuiz(null); setResult(null); setError('');
    getQuiz(quizId)
      .then((q) => { setQuiz(q); setAnswers(q.questions.map(() => null)); })
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load the quiz.'));
  }, [quizId]);

  if (error && !quiz) return <p className="text-red-600" role="alert">{error}</p>;
  if (!quiz) return <p className="text-navy-400">Loading quiz…</p>;

  const submit = async () => {
    setBusy(true); setError('');
    try { const r = await submitAttempt(quizId, answers); setResult(r); onResult(r); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not submit the quiz.'); }
    setBusy(false);
  };
  const retry = () => { setResult(null); setAnswers(quiz.questions.map(() => null)); };

  return (
    <div>
      <button onClick={onBack} className="mb-4 flex items-center gap-2 text-sm font-medium text-navy-500 hover:text-brand-600"><ArrowLeft className="h-4 w-4" />Back to lessons</button>
      <h1 className="text-2xl font-bold">{quiz.title}</h1>
      <p className="mt-1 text-sm text-navy-500">{quiz.questions.length} questions · you need {quiz.passMark}% to pass · you can retake it as often as you like</p>

      {result && (
        <div className={`mt-6 rounded-2xl p-5 ${result.passed ? 'bg-green-50 text-green-900' : 'bg-brand-50 text-navy-900'}`} role="status">
          <p className="font-display text-3xl font-bold">{result.score}%</p>
          <p className="mt-1 font-semibold">{result.passed ? 'You passed this quiz.' : `Not passed yet. You got ${result.correct} of ${result.total} right and need ${result.passMark}%.`}</p>
          {!result.passed && <p className="mt-1 text-sm text-navy-600">Review the lessons in this module and try again. Correct answers are shown once you pass.</p>}
          <div className="mt-4 flex gap-2">
            {!result.passed && <button onClick={retry} className="btn-primary">Try again</button>}
            <button onClick={onBack} className={result.passed ? 'btn-primary' : 'btn-ghost'}>Back to lessons</button>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-6">
        {quiz.questions.map((q, i) => {
          const r = result?.results[i];
          return (
            <fieldset key={i} className={`card p-5 ${r ? (r.isCorrect ? 'border-green-300' : 'border-red-300') : ''}`}>
              <legend className="flex items-start gap-2 px-1 font-semibold">
                <span>{i + 1}. {q.text}</span>
                {r && (r.isCorrect ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" aria-label="Correct" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-label="Incorrect" />)}
              </legend>
              <div className="mt-3 space-y-2">
                {q.options.map((opt, j) => {
                  const isRight = r?.correctIndex === j;
                  return (
                    <label key={j} className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm ${answers[i] === j ? 'border-brand-400 bg-brand-50' : 'border-navy-100 hover:bg-cream-100'} ${isRight ? 'border-green-400 bg-green-50' : ''}`}>
                      <input type="radio" name={`q${i}`} className="accent-brand-500" checked={answers[i] === j} disabled={!!result} onChange={() => setAnswers(answers.map((a, k) => (k === i ? j : a)))} />
                      {opt}
                    </label>
                  );
                })}
              </div>
              {r?.explanation && <p className="mt-3 text-sm text-navy-600">{r.explanation}</p>}
            </fieldset>
          );
        })}
      </div>

      {!result && (
        <div className="mt-6">
          {error && <p className="mb-3 text-sm text-red-600" role="alert">{error}</p>}
          <button onClick={submit} disabled={busy || answers.some((a) => a === null)} className="btn-primary">{busy ? 'Checking…' : 'Submit answers'}</button>
          {answers.some((a) => a === null) && <p className="mt-2 text-xs text-navy-400">Answer every question to submit.</p>}
        </div>
      )}
    </div>
  );
}
