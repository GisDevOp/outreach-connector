# Deploy checklist (one manual step left)

Everything is prepared. GitHub and Vercel are connected:

- **Repo:** https://github.com/GisDevOp/outreach-connector
- **Vercel project:** `saj-s-projects/outreach-connector`
- **Env vars already set:** `AUTH_SECRET`, `APP_URL`

## Finish Neon database (required)

1. **Accept Neon marketplace terms** (logged into Vercel):
   https://vercel.com/saj-s-projects/~/integrations/accept-terms/neon?source=cli

2. **Provision the free database** from this folder:

```bash
vercel integration add neon --plan free_v3 --name outreach-connector-db -e production -e preview
```

This injects `DATABASE_URL` and `POSTGRES_URL_NON_POOLING` automatically.

3. **Redeploy:**

```bash
vercel --prod
```

Or push any commit — GitHub auto-deploys.

4. **Optional — seed demo data:**

```bash
vercel env pull .env.local
npm run db:seed
```

5. **Verify**

- Open your production URL (shown after deploy)
- Register or log in
- Test `/calendar` and Google Calendar subscribe link
- Test `/api/calendar/{token}` returns `.ics` data

## Update APP_URL

After the first successful deploy, set `APP_URL` in Vercel to your actual production domain if it differs from `https://outreach-connector.vercel.app`.
