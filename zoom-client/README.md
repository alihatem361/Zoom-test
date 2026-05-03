# zoom-client

Minimal Next.js 15 + React 19 frontend that calls the external `zoom-api` backend to create an instant Zoom meeting.

## Environment variables

Create a local env file:

```bash
cp .env.local.example .env.local
```

Set:

- `NEXT_PUBLIC_API_URL` — full URL to the backend endpoint, e.g.
  - `https://your-zoom-api.vercel.app/api/create-meeting`

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000 and click **Create Zoom Meeting**.

## Deploy (Vercel)

```bash
vercel --prod
```

Then set `NEXT_PUBLIC_API_URL` in the Vercel Dashboard and redeploy.
