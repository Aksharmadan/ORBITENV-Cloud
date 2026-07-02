FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
COPY apps/web/package.json ./apps/web/
RUN npm install

COPY . .
RUN npm run build -w @orbitenv/web

EXPOSE 3000
CMD ["npm", "run", "start", "-w", "@orbitenv/web"]
