// Quizzes, reviews and coupons. Talks to the Express API, or uses small built-in samples in demo mode.
import demoQuizzes from './demo-quizzes.json';
import { api, DEMO } from './api';
import { MAIN_SLUG } from './data';
import type { Course } from './types';

// ---------- Quizzes ----------
export type QuizSummary = { id: string; moduleId: string; title: string; passMark: number; questionCount: number; best: number | null; passed: boolean };
export type QuizDetail = { id: string; title: string; passMark: number; questions: { text: string; options: string[] }[] };
export type AttemptResult = {
  score: number; correct: number; total: number; passed: boolean; passMark: number;
  results: { isCorrect: boolean; correctIndex?: number; explanation?: string }[]; // answers only come back after passing
};

export const demoQuizIds = demoQuizzes.map((q) => `demo-${q.moduleId}`);
const BEST_KEY = 'ith_demo_quiz';
const readBest = (): Record<string, number> => {
  try { return JSON.parse(localStorage.getItem(BEST_KEY) ?? '{}'); } catch { return {}; }
};

export async function listQuizzes(slug: string): Promise<QuizSummary[]> {
  if (!DEMO) return api(`/quizzes?course=${encodeURIComponent(slug)}`);
  if (slug !== MAIN_SLUG) return [];
  const best = readBest();
  return demoQuizzes.map((q) => {
    const id = `demo-${q.moduleId}`;
    return { id, moduleId: q.moduleId, title: q.title, passMark: q.passMark, questionCount: q.questions.length, best: best[id] ?? null, passed: (best[id] ?? 0) >= q.passMark };
  });
}

export async function getQuiz(id: string): Promise<QuizDetail> {
  if (!DEMO) return api(`/quizzes/${id}`);
  const q = demoQuizzes.find((x) => `demo-${x.moduleId}` === id);
  if (!q) throw new Error('Quiz not found.');
  return { id, title: q.title, passMark: q.passMark, questions: q.questions.map(({ text, options }) => ({ text, options })) };
}

export async function submitAttempt(id: string, answers: (number | null)[]): Promise<AttemptResult> {
  if (!DEMO) return api(`/quizzes/${id}/attempts`, { method: 'POST', body: JSON.stringify({ answers }) });
  const quiz = demoQuizzes.find((x) => `demo-${x.moduleId}` === id);
  if (!quiz) throw new Error('Quiz not found.');
  const marks = quiz.questions.map((q, i) => answers[i] === q.correctIndex);
  const correct = marks.filter(Boolean).length;
  const score = Math.round((correct / marks.length) * 100);
  const passed = score >= quiz.passMark;
  const best = readBest();
  best[id] = Math.max(best[id] ?? 0, score);
  localStorage.setItem(BEST_KEY, JSON.stringify(best));
  return {
    score, correct, total: marks.length, passed, passMark: quiz.passMark,
    results: quiz.questions.map((q, i) => ({ isCorrect: marks[i], ...(passed ? { correctIndex: q.correctIndex, explanation: q.explanation } : {}) })),
  };
}

// ---------- Reviews ----------
export type Review = { id: string; name: string; rating: number; comment: string; date: string; reply: { text: string; date?: string } | null };
export type ReviewsData = { average: number; count: number; canReview: boolean; mine: Review | null; reviews: Review[] };

const demoSeed: Review[] = [
  { id: 'r1', name: 'Chinedu O.', rating: 5, comment: 'Sample review shown in demo mode.', date: '2026-10-20T00:00:00Z', reply: { text: 'Thank you, keep building!' } },
  { id: 'r2', name: 'Amina B.', rating: 4, comment: 'Another sample review.', date: '2026-11-02T00:00:00Z', reply: null },
];
const mineKey = (slug: string) => `ith_review_${slug}`;

export async function getReviews(slug: string, ctx: { loggedIn: boolean; enrolled: boolean }): Promise<ReviewsData> {
  if (!DEMO) return api(`/courses/${slug}/reviews`);
  const raw = localStorage.getItem(mineKey(slug));
  const mine: Review | null = raw ? JSON.parse(raw) : null;
  const reviews = mine ? [mine, ...demoSeed] : demoSeed;
  const average = Math.round((reviews.reduce((n, r) => n + r.rating, 0) / reviews.length) * 10) / 10;
  return { average, count: reviews.length, canReview: ctx.loggedIn && ctx.enrolled, mine, reviews };
}

export async function saveReview(slug: string, input: { rating: number; comment: string }, name: string): Promise<void> {
  if (!DEMO) { await api(`/courses/${slug}/reviews`, { method: 'POST', body: JSON.stringify(input) }); return; }
  const first = name.split(' ')[0] || 'You';
  localStorage.setItem(mineKey(slug), JSON.stringify({ id: 'mine', name: first, ...input, date: new Date().toISOString(), reply: null }));
}

export async function deleteReview(slug: string): Promise<void> {
  if (!DEMO) { await api(`/courses/${slug}/reviews`, { method: 'DELETE' }); return; }
  localStorage.removeItem(mineKey(slug));
}

// ---------- Coupons ----------
export type CouponResult = { code: string; originalAmount: number; discount: number; amount: number };

export async function checkCoupon(code: string, course: Course): Promise<CouponResult> {
  if (!DEMO) return api('/coupons/validate', { method: 'POST', body: JSON.stringify({ code, courseId: course.id }) });
  if (code.trim().toUpperCase() === 'WELCOME10') {
    const discount = Math.round(course.price * 0.1);
    return { code: 'WELCOME10', originalAmount: course.price, discount, amount: course.price - discount };
  }
  throw new Error('This coupon code is not valid. In demo mode, try WELCOME10.');
}
