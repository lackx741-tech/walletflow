FROM node:20-alpine

ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

EXPOSE 3000

# instances: 1 is load-bearing (in-process queue + operator nonce)
CMD ["node", "server.js"]
