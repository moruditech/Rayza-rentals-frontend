# rayza-web

Front end for Rayza Rentals: three websites in one repository.

| App              | Folder          | Local address         | Live address      |
| ---------------- | --------------- | --------------------- | ----------------- |
| Tenant (Next.js) | `apps/tenant`   | http://localhost:3001 | `<domain>`        |
| Landlord (Vite)  | `apps/landlord` | http://localhost:5173 | `rental.<domain>` |
| Admin (Vite)     | `apps/admin`    | http://localhost:5174 | `admin.<domain>`  |

The API is separate. Locally it runs on port 3000; live it must be on a subdomain of the same
domain (for example `api.<domain>`), or sign-in cookies are blocked.

## First run

Node 24 (`.nvmrc`).

```sh
npm install
cp apps/tenant/.env.example apps/tenant/.env.local
cp apps/landlord/.env.example apps/landlord/.env.local
cp apps/admin/.env.example apps/admin/.env.local
```

Fill in the two secrets in `apps/tenant/.env.local`, then run each app in its own terminal:

```sh
npm run dev:tenant
npm run dev:landlord
npm run dev:admin
```

On the API, set `PUBLIC_SITE_URL`, `LANDLORD_APP_URL` and `ADMIN_APP_URL` to the three local
addresses above.

## Component preview

Development only: http://localhost:3001/preview, http://localhost:5173/preview and
http://localhost:5174/preview. Resize to 390 px and use the button to switch light or dark.

## Checks

`npm run check` runs typecheck, lint, format, dependency rules, tests and builds. It needs the
`.env.local` files. GitHub Actions runs the same steps on every pull request.

## Deploy

- **Render:** New > Blueprint, pick this repository, enter the values it asks for. Check the plan
  and price for each service before confirming.
- **Vercel:** create one project per app and set its Root Directory to the app folder. Add the
  variables from that app's `.env.example`. Vercel's free Hobby plan does not allow commercial use.

Set each live address as `https://...` with no trailing slash.
