# ── Stage 1: build ──────────────────────────────────────────────────────────
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

ARG VITE_API_URL=http://localhost:5000/api
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# ── Stage 2: production ──────────────────────────────────────────────────────
FROM node:22-alpine AS runner

WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./

RUN npm install --omit=dev

# Node HTTP adapter — wraps the fetch-handler SSR output into a real HTTP server
RUN printf '%s\n' \
  'import { createServer } from "node:http";' \
  'import { createServerAdapter } from "@whatwg-node/server";' \
  'import handler from "./dist/server/server.js";' \
  'const adapter = createServerAdapter((req) => handler.fetch(req));' \
  'const port = process.env.PORT || 3000;' \
  'createServer(adapter).listen(port, () => console.log(`Frontend running on port ${port}`));' \
  > server-start.mjs

RUN npm install @whatwg-node/server

EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000

USER node

CMD ["node", "server-start.mjs"]
