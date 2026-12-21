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

Admins also manage the directory, news, events and opportunities from /admin.

### Local test logins (Docker database only, never use in production)

| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | admin-pass-2026 |
| Member (approved) | member@example.com | set at sign-up; use /sign-up to create more |

These exist only in the local Docker database. The live site has no accounts yet: the first admin signs in with Google using an address listed in `ADMIN_EMAILS`.

## Production
Set `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `ADMIN_EMAILS` and (for Google) `GOOGLE_CLIENT_ID/SECRET`. See `.env.example`.
