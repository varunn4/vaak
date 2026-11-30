# Multi-stage production build for VAAK Platform
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm ci

# Copy application source
COPY . .

# Build production assets
RUN npm run build

# Stage 2: Runtime Container
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5173

# Copy production built artifacts and lightweight production server
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.mjs ./server.mjs
COPY --from=builder /app/package.json ./package.json

EXPOSE 5173

# Starts without requiring Gemini credentials
CMD ["node", "server.mjs"]
