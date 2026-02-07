# BrainBolt Quiz - Production image
# Node 18 LTS on Alpine for small image size
FROM node:18-alpine AS base

WORKDIR /app

# Install dependencies only (repeat for layer cache)
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy application
COPY src ./src
COPY scripts ./scripts

# Persist DB and ensure dir exists
RUN mkdir -p /app/data
ENV NODE_ENV=production
ENV PORT=3000

# Default: use /app/data for SQLite (override with volume in compose)
ENV DATABASE_PATH=/app/data/brainbolt.db

EXPOSE 3000

# Health check (no wget in minimal Alpine)
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:3000/health', (r) => { let d = ''; r.on('data', c => d += c); r.on('end', () => process.exit(r.statusCode === 200 ? 0 : 1)); }).on('error', () => process.exit(1));"

# Run as root so /app/data volume is writable (seed + app). For production, use an entrypoint that chowns then runs as node.
CMD ["node", "src/index.js"]
