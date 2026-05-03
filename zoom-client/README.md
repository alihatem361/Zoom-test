# zoom-client

Minimal Next.js 14 + React 18 frontend that calls the external `zoom-api` backend to create a Zoom meeting and embed it in the page.

Note: `@zoom/meetingsdk@6.0.0` is not currently compatible with React 19 (it throws runtime errors like `ReactCurrentOwner`), so this project stays on React 18.

## Environment variables

Create a local env file:

```bash
cp .env.local.example .env.local
```

Set:

- `NEXT_PUBLIC_API_URL` — full URL to the backend endpoint, e.g.
  - `https://your-zoom-api.vercel.app/api/create-meeting`
- `NEXT_PUBLIC_ZOOM_SDK_KEY` — Zoom Meeting SDK Client ID (public)

Optional:

- `NEXT_PUBLIC_SIGNATURE_API_URL` — full URL to the signature endpoint. If not set, the app derives it from `NEXT_PUBLIC_API_URL`.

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

Then set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_ZOOM_SDK_KEY` in the Vercel Dashboard and redeploy.
