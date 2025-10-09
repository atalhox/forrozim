#!/bin/bash

set -e

echo "Iniciando deploy da aplicação..."

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}[INFO] $1${NC}"
}

log_warn() {
    echo -e "${YELLOW}[WARN] $1${NC}"
}

log_error() {
    echo -e "${RED}[ERROR] $1${NC}"
}

check_env_vars() {
    log_info "Verificando variáveis de ambiente..."

    if [ -z "$DATABASE_URL" ] && [ -z "$POSTGRES_HOST" ]; then
        log_error "DATABASE_URL ou variáveis POSTGRES_* não estão definidas"
        exit 1
    fi

        log_info "Variáveis de ambiente verificadas"
}

run_migrations() {
    log_info "Executando migrations..."

    if npm run migrations:run:production; then
        log_info "Migrations executadas com sucesso"
    else
        log_error "Falha ao executar migrations"
        exit 1
    fi
}

build_app() {
    log_info "Fazendo build da aplicação..."

    if npm run build; then
        log_info "Build concluído com sucesso"
    else
        log_error "Falha no build da aplicação"
        exit 1
    fi
}

start_app() {
    log_info "Iniciando aplicação..."

    exec npm run start
}

main() {
    log_info "=== DEPLOY SCRIPT ==="

    if [ "$NODE_ENV" != "production" ]; then
        log_warn "NODE_ENV não está definido como 'production'"
        log_warn "Definindo NODE_ENV=production automaticamente"
        export NODE_ENV=production
    fi

    check_env_vars
    run_migrations
    build_app
    start_app
}

if [ "${BASH_SOURCE[0]}" == "${0}" ]; then
    main "$@"
fi
