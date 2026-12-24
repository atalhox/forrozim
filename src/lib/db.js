import pg from 'pg';

const { Client } = pg;
const HOSTS_LOCAIS = ['localhost', '127.0.0.1', '[::1]', '::1'];

// O Postgres local (Docker) não oferece SSL; bancos remotos continuam exigindo.
function getSslConfig(host) {
  if (HOSTS_LOCAIS.includes(host)) return false;
  return { rejectUnauthorized: false, require: true };
}

async function query(queryObject) {
  let client;

  try {
    client = await getNewClient();
    const result = await client.query(queryObject);
    return result;
  } catch (error) {
    console.error(error);
    throw error;
  } finally {
    await client?.end();
  }
}

async function getNewClient() {
  const client = new Client(
    process.env.DATABASE_URL
      ? {
          connectionString: process.env.DATABASE_URL,
          ssl: getSslConfig(new URL(process.env.DATABASE_URL).hostname),
        }
      : {
          host: process.env.POSTGRES_HOST,
          port: process.env.POSTGRES_PORT,
          user: process.env.POSTGRES_USER,
          database: process.env.POSTGRES_DB,
          password: process.env.POSTGRES_PASSWORD,
          ssl:
            process.env.NODE_ENV === 'production' ? getSslConfig(process.env.POSTGRES_HOST) : false,
        },
  );

  await client.connect();
  return client;
}

const database = {
  query,
  getNewClient,
};
export default database;
