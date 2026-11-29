# my-app — Angular front template

Template for the front of an application served behind a .NET Gateway (YARP reverse proxy + BFF).
Fork it, rename it, and start adding pages.

- Angular 21 (standalone, zoneless, signals), Nx 23, pnpm
- UI: [ng-primitives](https://ng-primitives.github.io/ng-primitives/) + `@mgremy/ng-primitives`,
  Tailwind CSS 4
- i18n: ngx-translate (`fr-FR`, `en-US`)
- API responses validated with Zod
- Tests: Vitest (`@angular/build:unit-test`)

## Getting started from a fork

```sh
./setup.sh my-wiki   # renames "my-app" everywhere (kebab-case), run once, before installing
pnpm install         # pnpm version pinned by "packageManager" (corepack enable), Node: see .nvmrc
pnpm my-app:serve    # http://localhost:4200/app/
```

The app is meant to be reached through the Gateway: the dev server only serves the front, `/bff/**`
and `/api/**` must be proxied by the Gateway (or a local `proxy.conf.json` pointing to it).

## How it fits with the Gateway / BFF

| Path         | Served by          | Notes                                                                       |
| ------------ | ------------------ | --------------------------------------------------------------------------- |
| `/app/**`    | this front (nginx) | built with `baseHref: /app/`; anything else returns 404                     |
| `/bff/user`  | BFF                | session user (`AuthService.init`, at startup); 401 = anonymous              |
| `/bff/login` | BFF                | `?returnUrl=` an app URL; refused logins land on `/app/account-unavailable` |
| `/api/**`    | Gateway → API      | session cookie + `X-XSRF-TOKEN` header (from the `XSRF-TOKEN` cookie)       |

Authentication is entirely handled by the BFF (cookie session): the front never sees a token. On a
403 `csrf_token_invalid`, the HTTP interceptor reloads `/bff/user` (which renews the anti-forgery
cookie) and retries once. API errors are RFC 9457 ProblemDetails: their `code` is translated with
the `errors.<code>` key (and `errors.validation.<code>` for field errors).

## Project structure

```
apps/my-app/src/app
├── core/        app-wide config, interceptors, services (no UI)
├── shared/      generic UI components (table, pagination, dialogs...)
├── features/    presentational blocks of a business domain, used by pages
└── pages/       routed pages: one folder per route, with its store services
libs/core        models (Zod schemas) and API services: no UI, no app import
libs/shared      app-agnostic helpers: guards, pipes, pagination container, toast
```

The dependency rules (`app → shared → core`, `features ↛ pages`, `shared ↛ pages/features`, only
`app.config.ts` reads `environments/`...) are enforced by ESLint (project tags) and
dependency-cruiser (`pnpm lint:deps`).

### Adding a page

1. Create `pages/<name>/<name>.routes.ts` and its component in `pages/<name>/pages/<name>-page/`.
2. Lazy-load it from `pages/pages.routes.ts` (authenticated) or `app.routes.ts` (public).
3. Add its translations to **both** `public/i18n/fr-FR.json` and `public/i18n/en-US.json`.
4. Restrict it with `hasRoleGuard` if needed (see `libs/shared/src/guards/has-role.guard.ts`).

## Configuration

Build-time values are in `src/environments/`. Some can be overridden when the container starts,
through environment variables substituted into `assets/config.json`:

| Variable               | Default (environment) | Description                       |
| ---------------------- | --------------------- | --------------------------------- |
| `APP_API_URL`          | `/api`                | API base URL                      |
| `APP_DEFAULT_LANGUAGE` | `fr-FR`               | language used when none is stored |

To add one: add a `"KEY": "${APP_KEY}"` entry to `config.json`, declare it in `ZRuntimeConfig`
(`core/config/runtime-config.ts`) and read it in `AppConfigService`. The container substitutes every
`${...}` placeholder, so the Docker side needs no change.

The base href (`/app/`) is set at build time (`baseHref` in `project.json`, `nginx.conf`).

## Scripts

| Command                        | Description                             |
| ------------------------------ | --------------------------------------- |
| `pnpm my-app:serve`            | dev server                              |
| `pnpm my-app:build`            | production build (`dist/apps/my-app`)   |
| `pnpm all:lint` / `all:test`   | lint / unit tests of every project      |
| `pnpm format` / `format:check` | Prettier                                |
| `pnpm lint:deps`               | dependency rules (dependency-cruiser)   |
| `pnpm _:dependency-graph`      | `dependency-graph.svg` (needs Graphviz) |

Commits follow [Conventional Commits](https://www.conventionalcommits.org) (commitlint). The
pre-commit hook runs ESLint and Prettier on the staged files. The PR workflow checks formatting,
dependency rules, then lints, tests and builds the affected projects.

## Docker

```sh
docker build -f docker/my-app/Dockerfile -t my-app .
docker run -p 8080:8080 -e APP_DEFAULT_LANGUAGE=en-US my-app   # http://localhost:8080/app/
```

- non-root nginx (`nginx-unprivileged`), listening on **8080**
- fingerprinted files (`main-<hash>.js`, `media/`...) cached for a year, everything else
  (`index.html`, `config.json`, translations) revalidated on each load
- the image is built for `linux/amd64` and `linux/arm64` and pushed to ghcr.io when a GitHub release
  is published (`latest` is not moved by pre-releases)
