# Winners Hub Todo

A responsive server-backed to-do app with account authentication, private lists, and list items.

Live app: https://winners-hub-todo-web-app.vercel.app

Repository: https://github.com/atf-challenge/winners-hub-todo-web-app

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
4. Copy `.env.example` to `.env.local` only if local development is needed, then set `DATABASE_URL` and a random `SESSION_SECRET` of at least 32 characters. Do not commit `.env.local`.
5. Run `npx vercel dev` and open the local URL printed by Vercel.

## Deploy to Vercel

1. Push this repository to GitHub.
2. Create a free Postgres database in Neon (or Supabase) and run `sql/schema.sql` once in its SQL editor.
3. Import the repository in Vercel.
4. Add `DATABASE_URL` and `SESSION_SECRET` as environment variables for Production and Preview. `DATABASE_URL` must use SSL.
5. Generate `SESSION_SECRET` with `openssl rand -base64 48` and never commit it.
6. Deploy, then create a test account and add at least one list with Not started, In progress, and Done tasks.

## Useful services

- Vercel for HTTPS hosting and preview deployments.
- Neon for managed Postgres.

## Judge test account

- Email: `judge@winnershub.app`
- Password: `WinnersHub2026!`

The account includes a `Judge Demo` list with Not started, In progress, and Done tasks.

## App Video Demo Link
- Link: https://www.loom.com/share/33d8cfd39e484a5c9a6ada630181c947

## Submission checklist

- [x] Live HTTPS URL
- [x] GitHub repository
- [x] Judge test account email and password
- [x] Judge test account contains at least one list with a mix of task statuses
- [x] README, stack, hosting, local setup, and known issues
- [x] App Video Demo

## Known issues

- Password reset and social login are not implemented.
- The app has no automated end-to-end test suite yet.
