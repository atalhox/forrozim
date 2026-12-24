# Dockerfile para produção com suporte a migrations
FROM node:20-alpine AS base

# Instalar dependências necessárias para node-pg-migrate
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Copiar arquivos de dependências
COPY package*.json ./

# Instalar todas as dependências (o build usa os presets do Babel)
RUN npm ci

# Copiar código fonte
COPY . .

# Gerar o build e remover as dependências de desenvolvimento
RUN npm run build && npm prune --omit=dev && npm cache clean --force

# Criar usuário não-root para segurança
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Configurar permissões
RUN chown -R nextjs:nodejs /app
USER nextjs

# Expor porta
EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

# Script de inicialização que executa migrations e inicia a aplicação
CMD ["sh", "-c", "npm run migrations:run:production && npm run start"]
