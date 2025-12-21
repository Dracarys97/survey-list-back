# Build stage
FROM node:20-alpine AS builder
WORKDIR /app

# copy lockfile first for better caching
COPY package*.json ./
RUN npm ci

# copy sources and build
COPY . .
RUN npm run build

# Production stage
FROM node:20-alpine AS runtime
WORKDIR /app

# create non-root user (optional)
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# copy only runtime artifacts
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

ENV NODE_ENV=production
USER appuser

EXPOSE 3000
CMD ["node", "dist/main.js"]