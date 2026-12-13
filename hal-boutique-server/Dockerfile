FROM node:22-alpine

WORKDIR /app

# Install production dependencies with layer caching
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy backend source & SQL schema
COPY index.js ./
COPY src ./src

# Create persistent uploads directory
RUN mkdir -p /app/uploads/products && chown -R node:node /app

USER node

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=15s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "index.js"]
