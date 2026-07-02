FROM node:20-alpine
WORKDIR /app

# Install workspace deps
COPY package*.json ./
COPY apps/api/package.json ./apps/api/
COPY packages/db/package.json ./packages/db/
RUN npm install

# Copy source
COPY . .

RUN npm run build -w @orbitenv/db && npm run build -w @orbitenv/api

EXPOSE 3001
CMD ["node", "apps/api/dist/index.js"]
