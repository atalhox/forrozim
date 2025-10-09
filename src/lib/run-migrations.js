#!/usr/bin/env node

import { exec } from 'child_process';
import { promisify } from 'util';
import database from './db.js';

const execAsync = promisify(exec);

async function checkDatabaseConnection() {
  try {
    console.log('Verificando conexão com o banco de dados...');
    const result = await database.query('SELECT NOW() as current_time');
    console.log('Conexão com o banco estabelecida com sucesso');
    console.log(`Timestamp atual do banco: ${result.rows[0].current_time}`);
    return true;
  } catch (error) {
    console.error('Erro ao conectar com o banco de dados:', error.message);
    return false;
  }
}

async function checkMigrationStatus() {
  try {
    console.log('Verificando status das migrations...');
    const { stdout } = await execAsync('node-pg-migrate -m src/lib/migrations --dry-run up');
    console.log('Migrations pendentes:');
    console.log(stdout);
    return true;
  } catch (error) {
    console.error('Erro ao verificar status das migrations:', error.message);
    return false;
  }
}

async function runMigrations() {
  try {
    console.log('Executando migrations...');
    const { stdout, stderr } = await execAsync('node-pg-migrate -m src/lib/migrations up');

    if (stderr && stderr.trim()) {
      console.warn('Avisos durante a execução das migrations:');
      console.warn(stderr);
    }

    if (stdout && stdout.trim()) {
      console.log('Output das migrations:');
      console.log(stdout);
    }

    console.log('Migrations executadas com sucesso!');
    return true;
  } catch (error) {
    console.error('Erro ao executar migrations:', error.message);
    if (error.stdout) {
      console.error('Output:', error.stdout);
    }
    if (error.stderr) {
      console.error('Erro:', error.stderr);
    }
    return false;
  }
}

async function main() {
  console.log('Iniciando processo de migrations para produção...');
  console.log('='.repeat(50));

  if (!process.env.DATABASE_URL && !process.env.POSTGRES_HOST) {
    console.error('Variáveis de ambiente do banco de dados não encontradas');
    console.error('Certifique-se de que DATABASE_URL ou as variáveis POSTGRES_* estão definidas');
    process.exit(1);
  }

  const dbConnected = await checkDatabaseConnection();
  if (!dbConnected) {
    console.error('Não foi possível conectar com o banco de dados');
    process.exit(1);
  }

  const statusChecked = await checkMigrationStatus();
  if (!statusChecked) {
    console.error('Não foi possível verificar o status das migrations');
    process.exit(1);
  }

  const migrationsRun = await runMigrations();
  if (!migrationsRun) {
    console.error('Falha ao executar as migrations');
    process.exit(1);
  }

  console.log('='.repeat(50));
  console.log('Processo de migrations concluído com sucesso!');
  process.exit(0);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error('Erro fatal:', error);
    process.exit(1);
  });
}

export default main;
