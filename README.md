# INSTITUTE LMS

INSTITUTE is a full-stack learning management system built with Next.js, Prisma, Better Auth, Stripe, and a PostgreSQL database. It is designed to demonstrate production-minded engineering: role-based access, instructor course authoring, learner progress, payments, API validation, and test coverage around security-sensitive flows.

## Live Demo

- App: [https://institute-learning-platform.netlify.app](https://institute-learning-platform.netlify.app)
- API docs: [https://institute-learning-platform.netlify.app/api-docs](https://institute-learning-platform.netlify.app/api-docs)

## Highlights

- Public course catalog with published-course filtering, course detail pages, and responsive learner-facing UI.
- Better Auth-backed sign-in, role handling, instructor approval, and admin user moderation.
- Instructor dashboard for course creation, publish-readiness validation, curriculum editing, module/lesson ordering, attachments, and course deletion.
- Learner workflows for enrollment, lesson navigation, progress completion, comments, reviews, wishlists, and enrolled-course views.
- Stripe checkout and webhook handling for paid-course enrollment.
- Prisma-backed persistence with targeted tests for access control, publishing gates, checkout, progress, comments, attachments, and authoring APIs.
- Interactive Swagger/OpenAPI docs for the app-owned API surface.

## API Documentation

The app serves its own OpenAPI document and an interactive Swagger UI for the app-owned API surface:

- Live Swagger UI: [https://institute-learning-platform.netlify.app/api-docs](https://institute-learning-platform.netlify.app/api-docs)
- Machine-readable OpenAPI JSON: [https://institute-learning-platform.netlify.app/api/openapi](https://institute-learning-platform.netlify.app/api/openapi)
- Local Swagger UI: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
- Local OpenAPI JSON: [http://localhost:3000/api/openapi](http://localhost:3000/api/openapi)

The public landing navbar also includes a subtle `API` link for visitor access.

## Tech Stack

- **Framework:** Next.js 16 App Router, React 19, TypeScript
- **Data:** Prisma ORM, PostgreSQL
- **Auth:** Better Auth with role-aware server-side authorization helpers
- **Payments:** Stripe Checkout and signed webhooks
- **UI:** Tailwind CSS, Radix UI primitives, lucide-react
- **Testing:** Vitest, route-level tests, focused security/access-control coverage
- **API Docs:** OpenAPI 3.0 document served by the app and rendered with Swagger UI

## Getting Started

Install dependencies:

```bash
npm ci
```

Create a local environment file from the template:

```bash
cp .env.example .env
```

Set the required values in `.env`, especially:

- `DATABASE_URL`
- `BETTER_AUTH_SECRET` with at least 32 high-entropy characters
- `BETTER_AUTH_URL`
- Stripe keys if testing checkout

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo data

For a local development database, set `SEED_ADMIN_PASSWORD` and
`SEED_INSTRUCTOR_PASSWORD` to unique passwords in your ignored `.env` file.
`SEED_ADMIN_EMAIL` defaults to `admin@example.com`.

Run `npx prisma db seed` after configuring the database. The seed creates
privileged demo accounts and replaces demo course content, so use a dedicated
development database. It stops before database writes if either password is missing.

## Verification

Use the project verification script before shipping changes:

```bash
npm run verify
```

On constrained local machines, the production build may need:

```bash
NODE_OPTIONS=--max-old-space-size=4096 npm run build
```

The current dependency audit target is zero known vulnerabilities:

```bash
npm audit
```

## Notes For Reviewers

This project is intentionally more than a UI mockup. The interesting parts are the server-side authorization boundaries, publish-readiness enforcement, persisted authoring workflows, payment enrollment path, and tests around behavior that would be risky to leave implicit.
