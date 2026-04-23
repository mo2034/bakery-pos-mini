# ============================================================
# Stage 1: Build TypeScript -> JavaScript
# ============================================================
FROM node:20-alpine AS builder

WORKDIR /app

# Install ALL dependencies (including devDependencies for build)
COPY package*.json ./
RUN npm ci

# Copy source code and TypeScript config
COPY tsconfig.json ./
COPY src ./src

# Compile TypeScript
RUN npm run build

# ============================================================
# Stage 2: Production runtime (lightweight)
# ============================================================
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Install only production dependencies
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy compiled JavaScript from builder stage
COPY --from=builder /app/dist ./dist

# Railway injects PORT dynamically; expose for documentation
EXPOSE 5000

# Run the compiled server
CMD ["node", "dist/server.js"]
