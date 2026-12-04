# ==============================================================================
# ESTÁGIO 1: deps — só as dependências de produção
# ==============================================================================
FROM node:22-alpine AS deps
WORKDIR /app

# OpenSSL é exigido pelos binários do Prisma no Alpine
RUN apk add --no-cache openssl

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ==============================================================================
# ESTÁGIO 2: builder — compila TypeScript e gera o Prisma Client
# ==============================================================================
FROM node:22-alpine AS builder
WORKDIR /app

RUN apk add --no-cache openssl

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json prisma.config.ts ./
COPY prisma ./prisma
COPY src ./src

RUN npx prisma generate
# swagger-output.json + tsc + tsc-alias -> dist/
RUN npm run build

# ==============================================================================
# ESTÁGIO 3: runner — imagem final, enxuta e sem usuário root
# ==============================================================================
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN apk add --no-cache openssl

COPY --from=deps /app/node_modules ./node_modules
# Prisma Client gerado para o Alpine (musl)
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY package.json prisma.config.ts ./

RUN chown -R node:node /app
USER node

EXPOSE 3333

# Aplica as migrations pendentes e sobe o servidor compilado
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main/server.js"]
