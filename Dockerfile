# ---- Frontend build ----
FROM node:22-slim AS frontend
WORKDIR /app
# Puppeteer is a devDependency used only for local screenshot tooling; its
# postinstall would otherwise try (and fail) to download Chrome here.
ENV PUPPETEER_SKIP_DOWNLOAD=true
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---- Server production dependencies ----
FROM node:22-slim AS server-deps
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev

# ---- Final runtime image ----
FROM node:22-slim
WORKDIR /app/server
ENV NODE_ENV=production
ENV NODE_OPTIONS=--experimental-sqlite

COPY --from=server-deps /app/server/node_modules ./node_modules
COPY server/ ./
COPY --from=frontend /app/dist ./public

EXPOSE 4000
CMD ["node_modules/.bin/tsx", "src/index.ts"]
