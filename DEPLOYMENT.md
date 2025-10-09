# Guia de Deploy - ForroZim

Este documento explica como fazer deploy da aplicação em diferentes plataformas, garantindo que as migrations do banco de dados sejam executadas corretamente.

## Configuração para Produção

### Variáveis de Ambiente Necessárias

Certifique-se de que as seguintes variáveis estejam configuradas na sua plataforma de deploy:

#### Para Neon Postgres (Recomendado)

```bash
DATABASE_URL=postgresql://username:password@host:port/database?sslmode=require
```

#### Para PostgreSQL Tradicional

```bash
POSTGRES_HOST=your-host
POSTGRES_PORT=5432
POSTGRES_USER=your-username
POSTGRES_PASSWORD=your-password
POSTGRES_DB=your-database
```

### Configuração Adicional

```bash
NODE_ENV=production
```

## Scripts Disponíveis

### Desenvolvimento

```bash
npm run dev                    # Desenvolvimento com migrations automáticas
npm run migrations:up          # Executar migrations em desenvolvimento
npm run migrations:down        # Reverter migrations em desenvolvimento
npm run migrations:list        # Listar migrations pendentes
```

### Produção

```bash
npm run migrations:run:production    # Executar migrations com verificações
npm run migrations:up:production     # Executar migrations simples
npm run migrations:down:production   # Reverter migrations
npm run migrations:list:production   # Listar migrations pendentes
npm run deploy                      # Deploy completo (migrations + start)
```

## Deploy com Docker

### Build da Imagem

```bash
docker build -t forrozim-app .
```

### Executar Container

```bash
docker run -p 3000:3000 \
  -e DATABASE_URL="your-neon-database-url" \
  -e NODE_ENV=production \
  forrozim-app
```

O Dockerfile está configurado para executar as migrations automaticamente antes de iniciar a aplicação.

## Deploy em Plataformas Cloud

### Vercel

1. **Configurar variáveis de ambiente** no dashboard da Vercel
2. **Usar o arquivo de configuração** `deploy-configs/vercel.json`
3. **Deploy automático** com migrations integradas

```bash
# Copiar configuração para o root
cp deploy-configs/vercel.json .

# Deploy
vercel --prod
```

### Railway

1. **Configurar variáveis de ambiente** no dashboard do Railway
2. **Usar o arquivo de configuração** `deploy-configs/railway.toml`
3. **Deploy automático** com migrations integradas

```bash
# Copiar configuração para o root
cp deploy-configs/railway.toml .

# Deploy via CLI ou GitHub
railway up
```

### Heroku

1. **Configurar variáveis de ambiente**:

```bash
heroku config:set DATABASE_URL="your-neon-database-url"
heroku config:set NODE_ENV=production
```

2. **Deploy com script personalizado**:

```bash
# No package.json, o script de deploy já está configurado
git push heroku main
```

### Render

1. **Configurar no dashboard**:
   - Build Command: `npm run build`
   - Start Command: `npm run migrations:run:production && npm run start`
   - Environment: `NODE_ENV=production`

2. **Adicionar variáveis de ambiente** no dashboard

## Script de Deploy Manual

Para deploy manual ou em servidores próprios:

```bash
# Tornar o script executável
chmod +x scripts/deploy.sh

# Executar deploy
./scripts/deploy.sh
```

## Verificações Pós-Deploy

Após o deploy, verifique:

1. **Status das migrations**:

```bash
npm run migrations:list:production
```

2. **Conexão com o banco**:

```bash
# Testar endpoint de API
curl https://your-app.com/api/v1/passos
```

3. **Logs da aplicação**:

```bash
# Verificar logs para erros
npm run logs  # ou conforme sua plataforma
```

## Troubleshooting

### Problemas Comuns

#### 1. Erro de Conexão com Banco

```
Erro ao conectar com o banco de dados
```

**Solução**: Verificar se `DATABASE_URL` está correta e acessível

#### 2. Migrations Já Executadas

```
Migrations já foram executadas
```

**Solução**: Normal, significa que o banco já está atualizado

#### 3. Timeout nas Migrations

```
Timeout ao executar migrations
```

**Solução**: Verificar se o banco está acessível e a conexão está estável

### Logs Úteis

O script de migrations fornece logs detalhados:

- [SUCCESS] Sucesso
- [WARN] Avisos
- [ERROR] Erros
- [INFO] Status

## Segurança

- SSL/TLS obrigatório em produção
- Variáveis de ambiente seguras
- Usuário não-root no Docker
- Conexões SSL com o banco

## Notas Importantes

1. **Migrations são executadas automaticamente** em todos os deploys
2. **Rollback manual** pode ser feito com `npm run migrations:down:production`
3. **Backup do banco** é recomendado antes de deploys importantes
4. **Teste em staging** antes de deploy em produção

## Suporte

Em caso de problemas:

1. Verificar logs da aplicação
2. Verificar status das migrations
3. Testar conexão com o banco manualmente
4. Consultar este documento
