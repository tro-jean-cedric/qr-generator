#!/bin/sh
set -e

# Apply any pending migrations. This doubles as a DB-readiness wait: migrate
# deploy fails while MySQL is still starting, so we retry until it succeeds.
echo "Applying database migrations..."
ATTEMPTS=0
until npx prisma migrate deploy; do
  ATTEMPTS=$((ATTEMPTS + 1))
  if [ "$ATTEMPTS" -ge 30 ]; then
    echo "Database not reachable after $ATTEMPTS attempts. Exiting."
    exit 1
  fi
  echo "migrate deploy failed (attempt $ATTEMPTS/30) — retrying in 2s..."
  sleep 2
done

echo "Migrations applied. Starting Next.js..."
exec npm run start
