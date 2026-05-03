# zoom-api

Standalone backend service for creating **instant Zoom meetings**.

- Runtime: Vercel Serverless Functions
- Endpoint: `POST /api/create-meeting`
- CORS: enabled (cross-origin requests allowed)

## API

### `POST /api/create-meeting`

Request body (optional):

```json
{ "topic": "My Meeting" }
```

Response:

```json
{ "id": 123, "topic": "My Meeting", "join_url": "https://..." }
```

## Environment variables

Set these on Vercel (Project → Settings → Environment Variables):

- `ZOOM_ACCOUNT_ID`
- `ZOOM_CLIENT_ID`
- `ZOOM_CLIENT_SECRET`

For local dev, copy the example file:

```bash
cp .env.example .env
```

## Local development

```bash
npm install
vercel dev --listen 3001
```

Or:

```bash
npm run vercel:dev
```

## Deploy (Vercel)

```bash
vercel --prod
```

After deployment, set the `ZOOM_*` env vars in Vercel and redeploy.

## Notes

A minimal `public/` directory is included to satisfy Vercel’s output directory expectation for non-framework projects.
