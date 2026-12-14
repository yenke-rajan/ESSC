FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY scripts ./scripts
COPY src ./src
COPY public ./public
RUN npm run build && npm prune --omit=dev

FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0 DATA_DIR=/app/data TRUST_PROXY_HOPS=1
RUN mkdir -p /app/data && chown node:node /app/data
COPY --from=build --chown=node:node /app /app
USER node
EXPOSE 3000
CMD ["node", "src/server.mjs"]

