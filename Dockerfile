FROM node:20-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build

FROM node:20-slim AS backend
WORKDIR /app
COPY backend-node/package*.json ./
RUN npm ci --production
COPY backend-node/ .
COPY --from=frontend-build /app/frontend/dist ./public

EXPOSE 8081

CMD ["node", "server.js"]
