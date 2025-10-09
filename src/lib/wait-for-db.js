// src/lib/wait-for-db.js
import pg from 'pg';

const { Client } = pg;
const connectionString = process.env.DATABASE_URL;

async function waitForDB(maxRetries = 20, delay = 1000) {
  for (let i = 1; i <= maxRetries; i++) {
    const client = new Client({ connectionString });
    try {
      await client.connect();
      console.log(`✅ Banco disponível (tentativa ${i})`);
      await client.end();
      return true;
    } catch (_err) {
      console.log(`⏳ Banco ainda não disponível (tentativa ${i})`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw new Error('❌ Banco não ficou pronto a tempo.');
}

waitForDB()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
