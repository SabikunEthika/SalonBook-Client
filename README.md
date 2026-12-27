# SalonBook Client

SalonBook is a responsive salon appointment booking platform. Customers can browse services, request appointments, monitor status, and pay confirmed bookings. Administrators can manage services, appointments, customers, and verified Stripe transactions.

## Important features

- Responsive salon-themed public pages
- Better Auth email/password and Google authentication
- Role-based customer and administrator dashboards
- Service search, category filtering, and price sorting
- Customer appointment history, cancellation, and Stripe Checkout
- Admin service CRUD, status controls, appointment moderation, and user blocking
- ImgBB image uploads and toast notifications
- Protected routes with server-side authorization

## Technology stack

- Next.js 16 and React 19
- Better Auth with MongoDB adapter and JWT plugin
- Tailwind CSS
- Express REST API
- Stripe Checkout
- ImgBB image hosting

## Local installation

```bash
npm install
copy .env.example .env.local
npm run dev
```

Open `http://localhost:3000` in your browser. The server repository should be running separately on `http://localhost:5000`.

## Environment variables

Create `.env.local` locally or configure these names in Vercel. Never commit secret values.

```text
BETTER_AUTH_SECRET
BETTER_AUTH_URL
NEXT_PUBLIC_APP_URL
NEXT_PUBLIC_API_URL
MONGODB_URI
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
IMGBB_API_KEY
```

For Google OAuth, add the production client origin and Better Auth callback URL to the Google Cloud OAuth client. For local development, use the local client URL configured in `BETTER_AUTH_URL`.

## Deployment

1. Import this repository into Vercel.
2. Deploy the final branch and use the Next.js preset.
3. Add every variable listed above under Project Settings → Environment Variables.
4. Set `NEXT_PUBLIC_API_URL` to the deployed server API origin.
5. Set `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to the deployed client origin.
6. Add the production Google OAuth origin and callback URL.
7. Redeploy after changing environment variables.

## Repositories and live site

- Client: [SalonBook-Client](https://github.com/SabikunEthika/SalonBook-Client)
- Server: [SalonBook-Server](https://github.com/SabikunEthika/SalonBook-Server)
- Live client: [salon-book-client-gilt.vercel.app](https://salon-book-client-gilt.vercel.app/)
- Live server: configure after the API deployment is finalized.
