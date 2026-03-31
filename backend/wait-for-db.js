const { Client } = require('pg');

const connectionString =
  process.env.DATABASE_URL || 'postgres://user:pass@localhost:5432/delivery_db';

const waitForDb = async () => {
  while (true) {
    try {
      const client = new Client({ connectionString });
      await client.connect();
      await client.end();

      console.log('✅ Banco disponível');
      break;
    } catch (err) {
      console.log('⏳ Aguardando banco...');
      await new Promise((res) => setTimeout(res, 2000));
    }
  }
};

module.exports = waitForDb;
