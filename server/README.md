# Coffee Shop API (Express)

Single-file Express backend for the coffee shop platform, using the native MongoDB driver.

## Setup

```bash
cd server
npm install
cp .env.example .env   # fill in the values
npm run dev            # http://localhost:3001
```

## Environment

See `.env.example`. `FRONTEND_URL` must point at the Next.js app because the backend uses it for CORS, session lookup, JWKS and Stripe redirects.

Stripe routes return `503` until `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` are set; everything else works without them.

## Auth

Better Auth lives in the frontend and owns `users` and `sessions`. The backend never edits auth credentials.

Every protected request sends the Better Auth session token:

```
Authorization: Bearer <session.token>
```

The backend then:

1. looks the token up in the `sessions` collection,
2. rejects it if missing or expired (`expiresAt`),
3. loads the matching user from `users`,
4. puts that user (and its `role`) on `req.user`.

The role is always re-read from MongoDB, so role changes take effect immediately. No JWT or JWKS is involved.

> The frontend's `mongodbAdapter(db, { usePlural: true })` config ensures the collections are named `users` / `sessions`.

## Routes

| Method | Path | Access |
| --- | --- | --- |
| GET | `/api/health` | public |
| GET | `/api/menu` | public |
| GET | `/api/menu/:id` | public |
| POST | `/api/menu/suggestions` | barista |
| GET | `/api/menu/suggestions/me` | barista |
| GET | `/api/admin/menu/suggestions?status=pending` | admin |
| PATCH | `/api/menu/suggestions/:id` | admin |
| POST | `/api/orders` | any authenticated |
| GET | `/api/orders/me` | any authenticated |
| GET | `/api/orders/me/:id` | owner |
| GET | `/api/orders/barista/me?status=` | barista |
| PATCH | `/api/orders/:id/status` | assigned barista |
| DELETE | `/api/orders/:id` | owner or admin (pending only, soft cancel) |
| GET | `/api/admin/orders?status=&paymentStatus=&page=&limit=` | admin |
| PATCH | `/api/admin/orders/:id` | admin |
| POST | `/api/payments/create-checkout` | owner |
| GET | `/api/payments/session/:sessionId` | owner |
| POST | `/api/webhooks/stripe` | Stripe |
| GET | `/api/admin/users?role=&q=&page=&limit=` | admin |
| PATCH | `/api/admin/users/:id/role` | admin |
| DELETE | `/api/admin/users/:id` | admin |
| GET | `/api/stats/barista/me` | barista |
| GET | `/api/stats/admin` | admin |

## Order lifecycle

```
pending → finished (barista) → paid (Stripe webhook) → delivered (barista)
pending → cancelled (owner/admin, pending only)
```

`delivered` is rejected unless `paymentStatus` is `paid`. Status updates are conditional on the previous status, so double clicks cannot skip steps.

## Stripe

- `POST /api/payments/create-checkout` accepts `{ orderId }` and only works for `finished` + `unpaid` orders. An open session is reused.
- The webhook needs the raw body, so it is mounted before `express.json()`.
- `GET /api/payments/session/:sessionId` also syncs the order when the webhook was missed (handy without ngrok).

Local webhook testing: `ngrok http 3001`, then set the endpoint to `https://<ngrok>/api/webhooks/stripe` and put the signing secret in `.env`.
