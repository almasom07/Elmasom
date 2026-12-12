# Elmasom Store — starter website

This is the first deployable storefront shell for Elmasom Store (Arabic + English), connected to the existing Supabase project for public product and exchange-rate reads.

## Requirements
- Node.js 20 or newer
- GitHub account
- Vercel account

## Run locally
1. Copy `.env.example` to `.env.local`.
2. Fill in the Supabase URL and publishable/anon key from Supabase Project Settings → API Keys.
3. Run `npm install`
4. Run `npm run dev`

## Deploy to Vercel
Import this repository into Vercel. Add these Environment Variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Build command: `npm run build`
Output directory: `dist`

## Important production status
This starter reads active products and the active exchange rate from Supabase. Cart contents are currently local to the browser. Checkout is intentionally disabled until a secure server-side order creation endpoint and the corresponding database permissions are implemented and tested. Do not collect payments or advertise live checkout until that work is complete.

Never place a Supabase `service_role` or secret key in a `VITE_` variable or in frontend code. Only the publishable/anon key belongs in the browser.
