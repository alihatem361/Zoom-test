# Zoom Meeting Generator (API + Client)

This repo contains **two isolated projects** that work together:

- `zoom-api/` — standalone backend deployed on Vercel (Serverless Functions) that generates a Zoom access token (Server-to-Server OAuth) and creates an **instant meeting**.
- `zoom-client/` — Next.js 15 + React 19 frontend that calls the backend and displays the returned `join_url`.

## Prerequisites

- Node.js 20+
- Vercel CLI: `npm i -g vercel`

## Local development

### 1) Backend API

```bash
cd zoom-api
npm install
# create a local env file (do NOT commit it)
cp .env.example .env
# set ZOOM_ACCOUNT_ID / ZOOM_CLIENT_ID / ZOOM_CLIENT_SECRET in .env
vercel dev --listen 3001
```

### 2) Frontend client

```bash
cd zoom-client
npm install
cp .env.local.example .env.local
# set NEXT_PUBLIC_API_URL=http://localhost:3001/api/create-meeting
npm run dev
```

## Deployment (Vercel)

Deploy each folder as its **own** Vercel project:

```bash
cd zoom-api
vercel --prod

cd ../zoom-client
vercel --prod
```

Then set Environment Variables in the Vercel Dashboard:

- **zoom-api**: `ZOOM_ACCOUNT_ID`, `ZOOM_CLIENT_ID`, `ZOOM_CLIENT_SECRET`
- **zoom-client**: `NEXT_PUBLIC_API_URL` (point to your deployed backend endpoint)

Redeploy after setting env vars.

## Security note

`zoom-api` enables CORS for all origins and does not require authentication. If you intend to keep it public, consider adding an API key/header check to prevent abuse.
