# QR Generator

A **dynamic** QR code generator. Each QR encodes a stable short link this app
controls — `https://<your-domain>/r/<code>` — and that link redirects to a
destination URL stored in the database. You can **change the destination later
without reprinting the QR**, because the QR image never changes; only the row in
the database does.

## Features (v1)

- Create QR codes pointing at any website URL
- Edit the destination URL anytime — the QR stays the same
- Styled QR output: foreground/background colors, dot style, optional center logo
- Download as **PNG** or **SVG**
- Basic scan analytics: total scan count + a log of each scan (time, device, referrer, IP)
- Activate / deactivate a code (inactive codes return "not available")
- Single-admin, password-protected dashboard

## Tech stack

- **Next.js 14** (App Router, plain JavaScript)
- **MySQL** via **Prisma**
- **iron-session** (encrypted cookie) for single-user auth
- **qr-code-styling** (client-side) for styled PNG/SVG generation
- Self-hosted via **Docker Compose**

## How it works

```
[QR image]  --encodes-->  https://your-domain/r/abc123
                                   |
                          GET /r/abc123  (Next.js route)
                                   |
                    look up slug in MySQL -> 302 redirect to targetUrl
                                   |
                       (records a scan, fire-and-forget)
```

The redirect uses **302 + `Cache-Control: no-store`** on purpose: a permanent
(301) redirect would be cached by browsers/proxies and pin the old destination,
which would defeat the whole point of editable links.

---

## Local development

You need Node 20+ and a MySQL instance.

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure env**

   ```bash
   cp .env.example .env
   ```

   Then edit `.env`:
   - `DATABASE_URL` — point at your MySQL (the example uses `localhost:3307`).
   - `SESSION_SECRET` — any random string ≥ 32 chars.
   - `APP_PASSWORD_HASH` — generate it (see below).
   - `NEXT_PUBLIC_BASE_URL` — `http://localhost:3000` for dev.

3. **Generate the admin password hash**

   ```bash
   node scripts/hash-password.js 'your-password'
   ```

   Paste the output into `APP_PASSWORD_HASH` in `.env`. (It's a base64-encoded
   bcrypt hash — base64 so the `$` characters in bcrypt don't get mangled by
   env-var expansion.)

4. **Start a MySQL** (if you don't already have one). For example:

   ```bash
   docker run -d --name qrgen-mysql \
     -e MYSQL_ROOT_PASSWORD=changeme-root \
     -e MYSQL_DATABASE=qrgen -e MYSQL_USER=qrgen -e MYSQL_PASSWORD=changeme \
     -p 3307:3306 mysql:8
   ```

5. **Run migrations**

   ```bash
   npx prisma migrate deploy   # applies prisma/migrations
   ```

6. **Start the dev server**

   ```bash
   npm run dev
   ```

   Open http://localhost:3000 and log in with your password.

---

## Production deploy (Docker Compose, self-hosted VPS)

This stack runs the app **and** its own MySQL in containers. **Your existing
host MySQL on port 3306 is left untouched** — the bundled MySQL is not published
on the host; the app reaches it over the internal compose network as `db:3306`.

1. Create a `.env` next to `docker-compose.yml` with at least:

   ```ini
   MYSQL_DATABASE=qrgen
   MYSQL_USER=qrgen
   MYSQL_PASSWORD=<strong-password>
   MYSQL_ROOT_PASSWORD=<strong-root-password>
   SESSION_SECRET=<random 32+ chars>
   APP_PASSWORD_HASH=<output of scripts/hash-password.js>
   NEXT_PUBLIC_BASE_URL=https://qr.your-domain.com   # MUST be your real public origin
   WEB_PORT=3000                                     # host port for the app
   ```

   > `NEXT_PUBLIC_BASE_URL` is embedded in every QR code. If it's wrong, the
   > generated codes point at an unreachable address. It must be the public
   > HTTPS origin, not `localhost`.

2. Build and start:

   ```bash
   docker compose up -d --build
   ```

   On startup the web container waits for MySQL, runs `prisma migrate deploy`,
   then serves the app on `WEB_PORT`.

3. Put your reverse proxy (Nginx/Caddy/Traefik) in front of the app for TLS, and
   make sure it forwards `X-Forwarded-For` / `X-Forwarded-Proto` (used for scan
   IPs and base-URL fallback). **Do not** cache `/r/*` at the proxy.

4. To inspect the bundled DB from the host, uncomment the `3307:3306` mapping in
   `docker-compose.yml` (never `3306:3306` — that conflicts with your host MySQL).

---

## Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | MySQL connection string |
| `SESSION_SECRET` | iron-session encryption key (≥ 32 chars) |
| `APP_PASSWORD_HASH` | base64-encoded bcrypt hash of the admin password |
| `NEXT_PUBLIC_BASE_URL` | public origin embedded in QR short links |
| `MAX_LOGO_BYTES` | max logo upload size (default 512000 = 500 KB) |
| `MYSQL_*` / `WEB_PORT` | used by docker-compose only |

## Tests

```bash
npm test
```

Unit tests cover URL normalization + scheme allowlist, slug generation +
collision retry, password verification, and QR option building.

## Manual smoke checklist

The core guarantee — *edit the destination, QR image unchanged* — is best
verified by hand:

1. Log in, create a code, open its detail page.
2. Scan the QR with your phone → it opens the destination.
3. Edit the destination URL and save.
4. Scan the **same** QR again → it now opens the **new** URL.
5. Deactivate the code → scanning shows "not available".
6. Download PNG and SVG, with and without a logo.
7. Check the detail page shows the scan count and recent scans.

## Notes & limitations (v1)

- Logos are **PNG/JPEG only** (SVG logos are excluded as they can carry scripts).
- Scan IPs are stored (taken from `X-Forwarded-For`). For a self-hosted,
  single-owner tool this is fine; treat it as PII and adjust if needed.
- Target URLs are restricted to `http`/`https`.
- Logo uploads are stored on disk under `uploads/` (a Docker volume in prod).
