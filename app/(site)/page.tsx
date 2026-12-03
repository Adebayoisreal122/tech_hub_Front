import Link from 'next/link';
import { Award, BookOpenCheck, CreditCard, Gift, MonitorPlay } from 'lucide-react';
import CourseCard from '@/components/CourseCard';
import ProgressBar from '@/components/ProgressBar';
import { bonusCourses, formatNaira, mainCourse } from '@/lib/data';
import { allLessons } from '@/lib/progress';

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-navy-950 text-cream-50">
        <div className="absolute -left-24 top-0 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="container-x relative grid items-center gap-12 py-16 lg:grid-cols-[1.1fr_.9fr] lg:py-24">
          <div>
            <h1 className="text-4xl font-extrabold leading-[1.1] sm:text-5xl lg:text-6xl">Learn to build the web, and get certified for it.</h1>
            <p className="mt-6 max-w-xl text-lg text-navy-200">One complete web development course taught by a working developer in Nigeria. Pay in naira, learn at your own pace, and track every class in your student portal.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/courses/${mainCourse.slug}`} className="btn-primary px-6 py-3">View the course</Link>
              <Link href="/register" className="btn border border-white/20 px-6 py-3 text-cream-50 hover:bg-white/10">Create free account</Link>
            </div>
          </div>

          {/* Student record preview: the portal is the product, so the hero shows it */}
          <div className="rounded-3xl border border-white/10 bg-navy-900/80 p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-navy-300">Student record</p>
                <p className="font-display text-xl font-bold">Amina Bello</p>
              </div>
              <span className="rounded-md bg-brand-500/20 px-2.5 py-1 text-xs font-semibold text-brand-300">In progress</span>
            </div>
            <div className="mt-6 space-y-5">
              <div>
                <div className="mb-2 flex justify-between text-sm"><span>Web Development</span><span className="font-semibold text-brand-300">74%</span></div>
                <ProgressBar value={74} light />
              </div>
              <dl className="grid grid-cols-3 gap-3 text-center">
                {[['20 of 27', 'Classes done'], ['2 of 3', 'Level tests passed'], ['1', 'Certificate soon']].map(([v, l]) => (
                  <div key={l} className="rounded-xl bg-white/5 p-3"><dt className="text-xs text-navy-300">{l}</dt><dd className="mt-1 font-display text-lg font-bold">{v}</dd></div>
                ))}
              </dl>
              <div className="flex items-center gap-3 rounded-xl border border-dashed border-brand-400/50 p-3 text-sm text-navy-200">
                <Award className="h-5 w-5 shrink-0 text-brand-400" />Finish the last 7 classes and pass the Level 3 test to unlock your certificate.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <h2 className="max-w-xl text-3xl font-bold">Everything you need sits in one student portal</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [MonitorPlay, 'Real classes', 'Read the notes, watch the lesson, then practise with an exercise.'],
            [BookOpenCheck, 'Progress records', 'See completed lessons and course progress at a glance.'],
            [Award, 'Tests and certificates', 'Pass a test after every level and download a certificate with a unique ID.'],
            [CreditCard, 'Pay with Paystack', 'Cards, bank transfer and USSD, with receipts in your portal.'],
          ].map(([Icon, title, text]) => {
            const I = Icon as typeof Award;
            return (
              <div key={title as string} className="border-l-2 border-brand-500 pl-5">
                <I className="h-6 w-6 text-brand-600" />
                <h3 className="mt-3 text-lg font-bold">{title as string}</h3>
                <p className="mt-1 text-sm text-navy-500">{text as string}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-cream-200/60 py-16">
        <div className="container-x grid items-center gap-8 lg:grid-cols-[1fr_420px]">
          <div>
            <h2 className="text-3xl font-bold">{mainCourse.title}</h2>
            <p className="mt-3 max-w-2xl text-navy-600">{mainCourse.description}</p>
            <ul className="mt-5 grid gap-2 text-sm text-navy-700 sm:grid-cols-2">
              {mainCourse.learn.map((l) => <li key={l} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />{l}</li>)}
            </ul>
          </div>
          <div className="card p-6">
            <p className="font-display text-3xl font-bold">{formatNaira(mainCourse.price)}</p>
            <p className="mt-1 text-sm text-navy-500">{mainCourse.duration} · {allLessons(mainCourse).length} classes · 3 level tests · certificate</p>
            <Link href={`/courses/${mainCourse.slug}`} className="btn-primary mt-5 w-full">See full curriculum</Link>
          </div>
        </div>
      </section>

      <section id="bonus" className="container-x py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">Bonus library</h2>
            <p className="mt-2 flex items-center gap-2 text-navy-600"><Gift className="h-4 w-4 text-brand-500" />Free for every web development student, delivered as private links.</p>
          </div>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {bonusCourses.map((c) => <CourseCard key={c.id} course={c} />)}
        </div>
      </section>
    </>
  );
}
