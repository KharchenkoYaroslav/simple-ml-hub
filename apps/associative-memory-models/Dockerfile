FROM node:24-alpine AS builder

WORKDIR /app
ENV NX_DAEMON=false

COPY package*.json ./
RUN npm ci

COPY . .
RUN npx nx run associative-memory-models:prune

FROM node:24-alpine AS deps
WORKDIR /app

COPY --from=builder /app/dist/apps/associative-memory-models/package*.json ./

RUN mkdir -p node_modules && npm ci --omit=dev --ignore-scripts

FROM node:24-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

USER node

COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist/apps/associative-memory-models ./

EXPOSE 3020

CMD ["node", "main.js"]

