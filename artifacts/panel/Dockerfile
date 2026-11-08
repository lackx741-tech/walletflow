FROM node:20-alpine
RUN apk add --no-cache xz
WORKDIR /app
# Install node_modules at /app so both panel/ and compiler/ resolve deps
COPY panel/package*.json ./
RUN npm ci --omit=dev
COPY panel/ ./panel/
COPY compiler/ ./compiler/
WORKDIR /app/panel
EXPOSE 3001
CMD ["node", "src/app.js"]
