FROM node:22-bookworm-slim

WORKDIR /app
ENV NODE_ENV=production
ENV PHASE08_INDEXER_HEALTH_PORT=8080

COPY package.json package-lock.json tsconfig.json ./
COPY indexer ./indexer
COPY tools ./tools
COPY networking ./networking
COPY telemetry ./telemetry

RUN npm ci --omit=dev

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 CMD node -e "fetch('http://127.0.0.1:' + (process.env.PHASE08_INDEXER_HEALTH_PORT || '8080') + '/phase08/indexer/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["npm", "run", "start:indexer"]
