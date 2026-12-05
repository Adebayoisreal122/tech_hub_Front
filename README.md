# Isrealight Tech Hub (frontend)

Next.js 14 (App Router) + TypeScript + Tailwind CSS + lucide-react.

## Run it
```bash
npm install
cp .env.example .env.local
npm run dev
```
It starts in **demo mode** (`NEXT_PUBLIC_DEMO_MODE=true`): no backend needed. Log in with any email and password.
Log in as `adebayooluwaferanmi112@gmail.com` to see the admin dashboard. In demo mode, "Enrol" simulates a successful payment.

Demo mode also includes the full class notes and exercises, the level tests, the coupon `WELCOME10` (10% off), and sample reviews.

## Installable app (PWA) and logo
- Students can install the site to their phone or computer and open it full screen from the home screen. On Android and desktop Chrome a small banner offers **Install**. On iPhone the banner shows the steps (Share, then Add to Home Screen). The banner can be dismissed and stays away for 14 days.
- The pieces: `public/manifest.webmanifest`, `public/sw.js` (service worker), `public/offline.html`, icons in `public/icons/` plus `app/icon.png` and `app/apple-icon.png`.
- The service worker is only registered in production and needs HTTPS (any normal host such as Vercel is fine). Test locally with `npm run build && npm start`, then DevTools > Application.
- What it does: faster repeat visits (static files are cached), a friendly offline page, and pages already opened can be reopened offline. It deliberately does **not** cache API responses, so lessons and student data are not stored for offline use. If you change the caching rules, bump `VERSION` in `sw.js`.
- Logo: `public/logo.png` is your logo without the tagline line. To change the app icons, replace `public/icons/icon-192.png`, `icon-512.png`, `maskable-512.png` (keep the logo inside the middle 60% so phones can crop it), `app/icon.png` (512) and `app/apple-icon.png` (180).

## Course content
The web development course has 3 levels, 27 classes and a test after each level. Each class has objectives, notes, recommended videos and an exercise.
- The API's `src/seed-data/curriculum.json` is the single source of truth. After editing it, run `npm run seed -- --reset` in the API, then `node scripts/sync-curriculum.mjs ../isrealight-tech-hub-api/src/seed-data/curriculum.json` here.
- `lib/catalog.json` is the **public** syllabus (titles, weeks, objectives). `lib/demo-content.json` and `lib/demo-quizzes.json` hold the paid notes, exercises and quiz answers for demo mode only. A production build with `NEXT_PUBLIC_DEMO_MODE=false` does not include them. To check: run `npm run build`, then search the `.next` folder for a sentence from a class note. It should not be found.
- In real mode, class notes and exercises are fetched from the API and only sent to enrolled students (plus the two free preview classes).

When your Express API is ready, set `NEXT_PUBLIC_DEMO_MODE=false` and `NEXT_PUBLIC_API_URL`.

## Pages
| Route | Purpose |
|---|---|
| `/` | Landing page |
| `/courses`, `/courses/[slug]` | Catalog with search and filters, course detail with sticky enrol card |
| `/login`, `/register` | Auth |
| `/payment/verify` | Paystack callback page |
| `/verify-email`, `/forgot-password`, `/reset-password` | Email confirmation and password reset (need the API) |
| (student portal, while waiting) | New students see payment details and an "I have paid" form until the admin approves them at `/admin/approvals`. Needs the API; demo mode skips it |
| `/dashboard` (+ courses, bonus, certificates, payments) | Student portal: records, progress, certificate, receipts |
| `/learn/[slug]` | The class page: Notes, Watch and Exercise tabs, then mark the class complete. Level tests sit in the sidebar after each level |
| `/admin` (+ approvals, courses, students, level tests, submissions, coupons, reviews) | Admin only (`role: "admin"`) |

## API your Express backend should provide
| Method | Path | Notes |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | Return `{ token, user: { id, name, email, role } }` |
| GET | `/auth/me` | Current user |
| GET | `/me/records` | `{ enrolled: [slug], completed: [lessonId], payments: [...] }` |
| POST | `/progress` | `{ lessonId }` toggles completion |
| POST | `/payments/initialize` | `{ courseId }` → call Paystack initialize → return `{ authorization_url }`. Set the Paystack callback URL to `/payment/verify` |
| GET | `/payments/verify/:reference` | Verify with Paystack, then enrol the student |
| POST | `/admin/courses` | Admin only |

**Admin role:** assign it on the server, never in the frontend. For example, in `.env` on the backend set `ADMIN_EMAIL=adebayooluwaferanmi112@gmail.com` and give that email `role: "admin"` when the account is created. Also confirm payments with a Paystack webhook (check the `x-paystack-signature` header), not only the redirect.

## Next steps
Replace `lib/data.ts` with API calls, add real `videoUrl` values (Bunny Stream or Vimeo with domain restrictions), and set each bonus course's `bonusUrl`. Phase 2: quizzes, coupons, reviews, email automation.
