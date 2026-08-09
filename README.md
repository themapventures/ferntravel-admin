# Fernweh Admin

Internal admin console for Fernweh Travels — operator verification, review moderation, user management, and platform oversight.

**Access is restricted to `admin` and `developer` role accounts.** There is no signup screen; admin accounts are created directly in the database by a super admin. Any non-admin account that successfully authenticates against Supabase is signed back out immediately by the app.

## Stack

Same as the main frontend (`ferntravel-web`): Next.js 16 (App Router, Turbopack), React 19, Tailwind v4, TypeScript, Supabase Auth. Talks to the same backend API.

## Local development

```bash
npm install
npm run dev -- -p 3010
```

Runs on port 3010 by default to avoid colliding with the main frontend (which runs on 3000).

Requires a `.env.local` with:
```
NEXT_PUBLIC_API_BASE_URL=<backend API base URL>
NEXT_PUBLIC_SUPABASE_URL=<supabase project URL>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<supabase anon key>
```
