# Single-stage image: keeps the full node_modules so the Prisma CLI is present
# at runtime for `prisma migrate deploy`. Image size is a non-issue for a
# self-hosted VPS, and this avoids the fragility of copying Prisma's engine
# binaries across build stages.
FROM node:20-alpine

WORKDIR /app

# openssl + libc6-compat are needed by Prisma's query/schema engines on Alpine
# (the schema's binaryTargets includes linux-musl-openssl-3.0.x).
RUN apk add --no-cache libc6-compat openssl

# Install dependencies first for better layer caching.
COPY package.json package-lock.json ./
RUN npm ci

# App source.
COPY . .

# Generate the Prisma client, then build. A placeholder DATABASE_URL is provided
# only for the build step — no DB connection happens during the build (all DB
# pages are dynamic / server-rendered on demand).
RUN npx prisma generate \
  && DATABASE_URL="mysql://placeholder:placeholder@localhost:3306/placeholder" npm run build

ENV NODE_ENV=production
ENV PORT=3000

# Logo uploads live here and are mounted as a named volume in docker-compose.
RUN mkdir -p /app/uploads

# Strip any CRLF (the script may be authored on Windows) so /bin/sh can run it.
RUN sed -i 's/\r$//' docker-entrypoint.sh && chmod +x docker-entrypoint.sh

EXPOSE 3000
ENTRYPOINT ["./docker-entrypoint.sh"]
