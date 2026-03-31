const { Client } = require('pg');

const connectionString =
  process.env.DATABASE_URL || 'postgres://user:pass@localhost:5432/delivery_db';

(async () => {
  const client = new Client({ connectionString });
  try {
    await client.connect();

    const stores = await client.query('SELECT COUNT(*) FROM lojas');
    const products = await client.query('SELECT COUNT(*) FROM produtos');

    console.log(`📊 Lojas encontradas: ${stores.rows[0].count}`);
    console.log(`📦 Produtos encontrados: ${products.rows[0].count}`);

    const storeList = await client.query('SELECT id, nome, slug FROM lojas ORDER BY id');
    console.log('\n🏪 Lista de Lojas:');
    storeList.rows.forEach((s) => console.log(` - [${s.id}] ${s.nome} (${s.slug})`));
  } catch (err) {
    console.error('Erro na verificação:', err);
  } finally {
    await client.end();
  }
})();
