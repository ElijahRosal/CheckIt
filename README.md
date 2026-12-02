# CheckIt
# CheckIt

CheckIt is a human-powered image judgement app. Users can upload images, vote on whether an image feels AI-generated, and browse the community consensus.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Supabase connection

The app uses Supabase for shared images, uploads, and votes when these values exist in a local `.env.local` file or in Vercel environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=Images
```

Find them in Supabase under **Project Settings → API**. Restart `npm run dev` after creating or changing `.env.local`.

Run [`supabase/schema.sql`](supabase/schema.sql) once in the Supabase SQL Editor. It creates the tables, policies, and public `Images` Storage bucket required by uploads and votes. Bucket names are case-sensitive. `NEXT_PUBLIC_SUPABASE_URL` must be the project URL (for example, `https://your-project.supabase.co`), not a URL ending in `/rest/v1/`.

Without those values, the app continues to use its local demo mode.

## Current MVP behavior

- Images and uploads are shared through Supabase Database and Storage.
- Votes are shared and anonymous browser sessions prevent duplicate votes from the same browser.
- A new Supabase project is seeded with the demo image library on first load.
- Supabase Auth is intentionally not wired up yet.
