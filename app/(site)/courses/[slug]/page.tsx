import { Fragment } from 'react';
import { notFound } from 'next/navigation';
import { CheckCircle2, ChevronDown, ClipboardCheck, Clock, PlayCircle, Star, Users } from 'lucide-react';
import EnrollCard from '@/components/EnrollCard';
import Reviews from '@/components/Reviews';
import { courses, getCourse } from '@/lib/data';

export function generateStaticParams() {
  return courses.map((c) => ({ slug: c.slug }));
}

export default function CourseDetail({ params }: { params: { slug: string } }) {
  const course = getCourse(params.slug);
  if (!course) notFound();
  const lessonCount = course.modules.reduce((n, m) => n + m.lessons.length, 0);

  return (
    <>
      <section className="bg-navy-950 py-12 text-cream-50">
        <div className="container-x lg:pr-[400px]">
          <p className="text-sm text-brand-300">{course.category}</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{course.title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-navy-200">{course.tagline}</p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-navy-200">
            <span className="flex items-center gap-1.5"><Star className="h-4 w-4 fill-brand-400 text-brand-400" />{course.rating} ({course.reviews} reviews)</span>
            <span className="flex items-center gap-1.5"><Users className="h-4 w-4" />{course.students} students</span>
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" />{course.duration}</span>
            <span>Taught by {course.instructor}</span>
          </div>
        </div>
      </section>

      <div className="container-x grid gap-10 py-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold">What you will learn</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {course.learn.map((l) => <li key={l} className="flex gap-2 text-sm text-navy-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />{l}</li>)}
            </ul>
          </section>

          {course.modules.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold">Curriculum</h2>
              <p className="mt-1 text-sm text-navy-500">{course.modules.length} levels · {lessonCount} classes. Every class has notes, a video to follow and an exercise, and every level ends with a test.</p>
              <div className="mt-4 space-y-3">
                {course.modules.map((m, i) => (
                  <details key={m.id} open={i === 0} className="card group">
                    <summary className="flex cursor-pointer list-none items-center justify-between p-4 font-semibold">
                      {m.title}<ChevronDown className="h-4 w-4 transition group-open:rotate-180" />
                    </summary>
                    <ul className="border-t border-navy-100">
                      {m.lessons.map((l, k) => (
                        <Fragment key={l.id}>
                          {l.section && l.section !== m.lessons[k - 1]?.section && <li className="bg-cream-100 px-4 py-2 text-xs font-semibold text-navy-600">{l.section}</li>}
                          <li className="flex items-center justify-between gap-3 border-b border-navy-50 px-4 py-3 text-sm">
                            <span className="flex items-center gap-2 text-navy-700"><PlayCircle className="h-4 w-4 shrink-0 text-navy-300" />{l.title}{l.free && <span className="shrink-0 rounded bg-brand-100 px-1.5 py-0.5 text-xs font-semibold text-brand-700">Free preview</span>}</span>
                            <span className="shrink-0 text-navy-400">{l.duration}</span>
                          </li>
                        </Fragment>
                      ))}
                      <li className="flex items-center gap-2 bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-700"><ClipboardCheck className="h-4 w-4" />End-of-level test</li>
                    </ul>
                  </details>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="text-2xl font-bold">Requirements</h2>
            <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-navy-700">{course.requirements.map((r) => <li key={r}>{r}</li>)}</ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold">About the course</h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-navy-700">{course.description}</p>
          </section>

          {course.type === 'main' && <Reviews slug={course.slug} />}
        </div>

        <aside className="lg:-mt-40"><EnrollCard course={course} /></aside>
      </div>
    </>
  );
}
