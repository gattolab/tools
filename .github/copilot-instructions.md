# Copilot Instructions

Frontend for DevKit, a developer toolbox (URL shortener, JSON formatter/diff, password generator, Base64, JWT decoder, case converter, YAML validator). Next.js 16 App Router, React 19, Tailwind 4, TypeScript. Only the URL shortener talks to the backend API (`gattolab/wrappp`); the other tools run client-side. There is no database.

## Commands

- `npm run dev` – dev server on port 8080
- `npm run build` / `npm start` – production build (`output: "standalone"`) / serve on 8080
- `npm run lint` – ESLint 9 (flat config, `eslint-config-next`)
- `npx tsc --noEmit` – type-check (CI runs this before lint)
- Node 24 (`.nvmrc`). Install with `npm ci`.
- There is no test framework or test script.

CI (`.github/workflows/ci.yml`): type-check → lint → build → reusable Docker/CodeQL/Trivy/GHCR pipeline from `gattolab/ci-workflows`, which bumps the image tag in `gattolab/infra-deployments`.

## Architecture

- **Backend access is server-side only.** Env vars `API_BASE`, `REDIRECT_BASE` and `SITE_URL` are never exposed to the browser (no `NEXT_PUBLIC_`). Client components (`HeroForm`, `LinksTable`, `HealthStatus`, `Navbar`) reach the backend through server actions in `src/app/actions.ts` (`shortenUrl`, `deleteLink`) or the same-origin proxy routes under `src/app/api/shorten`.
- The backend base path is `/api/v1/shorten[/{code}]`.
- `src/app/r/[code]/route.ts` redirects (302) to `${REDIRECT_BASE}/r/${code}`. The backend performs the actual redirect and the expiry reset.
- `src/app/healthz/route.ts` pings the backend with a 5s timeout. It always returns HTTP 200 and reports `ok`, `degraded` or `down` in the body, so the footer's fetch never throws.
- `next.config.ts` sets permissive CORS headers on `/api/*` and allows remote images from any https host.
- `src/lib/api.ts` (`apiClient`) is the typed fetch wrapper. List fetches use `next: { revalidate: 30 }` and accept either an array or `{ data: [...] }`. Shared types are in `src/types/index.ts`. Use the `@/*` path alias for `src/`.

## Conventions

- The backend URL is read from `process.env.API_BASE` separately in `actions.ts`, `api.ts`, `api/shorten/route.ts` and `healthz/route.ts`. Each file has its own hardcoded fallback (`api.wrappp.io` in most, `api.wrappp.link` in `api.ts`). Keep these consistent when changing them.
- Validate user-supplied short codes before interpolating them into backend URLs (see `validateShortCode` in `actions.ts`: `/^[A-Za-z0-9_-]+$/`).
- After mutations in server actions, call `revalidatePath("/")`.
- Local env lives in `.env.local` (`SITE_URL`, `API_BASE`, `REDIRECT_BASE`). Local development needs a running backend, typically on `http://localhost:3000`.
