# consensusarb.com on Coolify -> lando, since 2026-12-20 (was Vercel).
# Build context: the repo root. CI passes CI_COMMIT_SHA so /version.json names
# the commit (the route is static, so it is baked in at build time).
FROM node:24-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ARG CI_COMMIT_SHA=unknown
ENV CI_COMMIT_SHA=$CI_COMMIT_SHA
ARG NEXT_PUBLIC_GOOGLE_ANALYTICS_ID
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
ARG CI_COMMIT_SHA=unknown
ENV CI_COMMIT_SHA=$CI_COMMIT_SHA
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/version.json').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
