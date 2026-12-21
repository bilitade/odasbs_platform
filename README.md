# ODASBS Alumni platform

Next.js 16 · Postgres (Neon on Vercel) · Better Auth. Runs on Vercel Hobby with a free Neon database.

## Run locally
    docker compose up --build        # app on :3000, Postgres on :5433

Tables are created automatically on first request, and sample content is loaded once.
Create an account at /sign-up, then promote it:

    DATABASE_URL=postgres://oda:oda@localhost:5433/oda_alumni npm run make-admin -- you@example.com

## How membership works
1. Anyone can sign up (email + password, or Google when configured).
2. They send their class year, campus and location from /account.
3. An admin approves them at /admin/members and links them to an alumni record (or creates one).
4. The member edits their own profile and decides whether they appear in the directory and map.

Admins also manage the directory, news, events and careers from /admin.

## Production
Set `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `ADMIN_EMAILS` and (for Google) `GOOGLE_CLIENT_ID/SECRET`. See `.env.example`.
