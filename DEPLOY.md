# Deploying to a VPS — qr.hepapluspharmacy.com

The app runs in Docker (Next.js **web** + **MySQL**), bound to `127.0.0.1:3000`.
**nginx** terminates TLS for `qr.hepapluspharmacy.com` and reverse-proxies to it. The
bundled MySQL has **no published host port**, so the VPS's existing MySQL on
3306 is untouched. Database files live in `./.database`; logo uploads in a Docker
volume.

---

## 0. Prerequisites (on the VPS)

Docker Engine + Compose plugin, nginx, and certbot. On Ubuntu/Debian:

```bash
# Docker
curl -fsSL https://get.docker.com | sh

# nginx + certbot
sudo apt update && sudo apt install -y nginx certbot python3-certbot-nginx
```

## 1. Point DNS at the server

Create a DNS **A record** at your DNS provider for `hepapluspharmacy.com`:

| Type | Host  | Value |
|------|-------|-------|
| A    | `app` | your VPS public IPv4 |

(Add an `AAAA` record to your IPv6 too, if you have one.) Then verify:

```bash
dig +short qr.hepapluspharmacy.com    # should print your VPS IP
```

## 2. Copy the project to the server

**Option A — git** (recommended): push this project to a repo, then on the VPS:

```bash
sudo mkdir -p /opt/qr-generator && sudo chown $USER /opt/qr-generator
git clone <your-repo-url> /opt/qr-generator
cd /opt/qr-generator
```

**Option B — copy from your machine** (e.g. WinSCP, or scp/rsync). Exclude
`node_modules`, `.next`, `.database`, `.env`.

## 3. Create the production `.env`

Generate the secrets first. **Use hex for the MySQL passwords** — they get
embedded in the Prisma connection URL, so they must be URL-safe (no `/ + @ : ?`):

```bash
# MYSQL_PASSWORD and MYSQL_ROOT_PASSWORD (URL-safe hex)
openssl rand -hex 24
openssl rand -hex 24

# SESSION_SECRET (not in a URL, anything ≥32 chars is fine)
openssl rand -hex 36

# APP_PASSWORD_HASH (base64 bcrypt) — replace the password
docker run --rm -v "$PWD/scripts:/s" node:20-alpine \
  sh -lc "cd /s && npm i -s bcryptjs && node hash-password.js 'YOUR_STRONG_PASSWORD'"
```

> Don't use `openssl rand -base64` for the **MySQL** passwords — base64 contains
> `/` and `+`, which break the `mysql://user:pass@db:3306/qrgen` URL.

Create `/opt/qr-generator/.env`:

```ini
MYSQL_DATABASE=qrgen
MYSQL_USER=qrgen
MYSQL_PASSWORD=<strong-db-password>
MYSQL_ROOT_PASSWORD=<strong-root-password>

SESSION_SECRET=<openssl output>
APP_PASSWORD_HASH=<hash output>

NEXT_PUBLIC_BASE_URL=https://qr.hepapluspharmacy.com
WEB_PORT=3000
BIND_HOST=127.0.0.1
```

> `NEXT_PUBLIC_BASE_URL` is embedded in every QR code — it must be the public
> HTTPS origin. `BIND_HOST=127.0.0.1` keeps the app private to nginx.

## 4. Build and start

```bash
docker compose up -d --build
docker compose ps            # db healthy, web up
docker compose logs -f web   # watch migrations apply, then Ctrl+C
```

Verify on the server itself:

```bash
curl -I http://127.0.0.1:3000/login    # HTTP/1.1 200 OK
```

## 5. Install the nginx vhost

```bash
sudo cp deploy/nginx/qr.hepapluspharmacy.com.conf /etc/nginx/sites-available/qr.hepapluspharmacy.com
sudo ln -s /etc/nginx/sites-available/qr.hepapluspharmacy.com /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

`http://qr.hepapluspharmacy.com` should now load (no TLS yet).

## 6. Enable HTTPS (Let's Encrypt)

```bash
sudo certbot --nginx -d qr.hepapluspharmacy.com
```

Choose to redirect HTTP→HTTPS. certbot edits the vhost to add the 443 block and
sets up auto-renewal. Confirm renewal works:

```bash
sudo certbot renew --dry-run
```

## 7. Firewall

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'   # 80 + 443
sudo ufw enable
```

Port 3000 is bound to `127.0.0.1`, so it is not reachable from the internet.

## 8. Verify end-to-end

- Open <https://qr.hepapluspharmacy.com>, log in with your password.
- Create a code — its QR encodes `https://qr.hepapluspharmacy.com/r/<slug>`.
- Scan it with your phone → it redirects to the destination.
- Edit the destination → scan again → new destination, same QR image.

---

## Updating later

```bash
cd /opt/qr-generator
git pull                       # or re-copy the files
docker compose up -d --build
```

## Operations

- **Change the admin password:** regenerate the hash (step 3), update
  `APP_PASSWORD_HASH` in `.env`, then `docker compose up -d` (recreates web).
- **Back up the database:**
  ```bash
  docker compose exec db sh -lc \
    'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" qrgen' > backup-$(date +%F).sql
  ```
  (Or stop the stack and copy the `./.database` folder.)
- **Logs:** `docker compose logs -f web`
- **Restart:** `docker compose restart`
