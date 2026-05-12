FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY apps/backend/package*.json ./apps/backend/
RUN npm install
WORKDIR /app
COPY . .
RUN npx prisma generate --schema=apps/backend/prisma/schema.prisma
WORKDIR /app/apps/backend
RUN npm run build
RUN ls -R dist

FROM node:22-alpine
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/backend/dist ./dist
COPY --from=builder /app/apps/backend/package*.json ./
EXPOSE 3000
CMD ["node", "dist/main.js"]


