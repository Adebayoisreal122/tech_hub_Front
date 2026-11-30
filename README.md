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

Demo mode also includes sample quizzes (the answers live in `lib/demo-quizzes.json`, so turn demo mode off for production), the coupon `WELCOME10` (10% off), and sample reviews.

When your Express API is ready, set `NEXT_PUBLIC_DEMO_MODE=false` and `NEXT_PUBLIC_API_URL`.

## Pages
| Route | Purpose |
|---|---|
| `/` | Landing page |
| `/courses`, `/courses/[slug]` | Catalog with search and filters, course detail with sticky enrol card |
| `/login`, `/register` | Auth |
| `/payment/verify` | Paystack callback page |
| `/verify-email`, `/forgot-password`, `/reset-password` | Email confirmation and password reset (need the API) |
| `/dashboard` (+ courses, bonus, certificates, payments) | Student portal: records, progress, certificate, receipts |
| `/learn/[slug]` | Lesson player: speed, resume position, notes, mark complete |
| `/admin` (+ courses, students, quizzes, coupons, reviews) | Admin only (`role: "admin"`) |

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
