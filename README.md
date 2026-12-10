# Winners Hub Todo

A responsive server-backed to-do app with account authentication, private lists, and list items.

## Stack

- HTML, CSS, and ES modules
- Vercel Serverless Functions
- Neon/Postgres
- bcrypt password hashing
- Signed, HTTP-only JWT session cookies

## Run locally

1. Install Node.js 20+ and Vercel CLI.
2. Run `npm install`.
3. Create a Neon or other Postgres database and run `sql/schema.sql` in it.
4. Copy `.env.example` to `.env.local` and set `DATABASE_URL` and a random `SESSION_SECRET` of at least 32 characters.
5. Run `npx vercel dev` and open the URL printed by Vercel. Do not use `npm run dev`; this project is not a framework that should invoke Vercel recursively.

## Deploy to Vercel

1. Push this repository to GitHub.
2. Create a free Postgres database in Neon (or Supabase) and run `sql/schema.sql` once in its SQL editor.
3. Import the repository in Vercel.
4. Add `DATABASE_URL` and `SESSION_SECRET` as environment variables for Production and Preview. `DATABASE_URL` must use SSL.
5. Generate `SESSION_SECRET` with `openssl rand -base64 48` and never commit it.
6. Deploy, then create a test account and add at least one list with one done and one open item.

## Useful Student Developer Pack tools

- GitHub Copilot and Codespaces for development and review.
- Vercel for HTTPS hosting and preview deployments.
- Neon or Supabase for managed Postgres.
- GitHub Actions for the stretch-goal CI pipeline.
- Sentry or Logtail for production error monitoring if judges or users report issues.

## Submission checklist

- [ ] Live HTTPS URL
- [ ] Public GitHub repository or a repository shared with judges
- [ ] Test account email and password
- [ ] Test account contains one list and a mix of done/open items
- [ ] README, stack, hosting, local setup, and known issues complete

## Known issues

- Password reset and social login are not implemented.
- The app has no automated end-to-end test suite yet.
