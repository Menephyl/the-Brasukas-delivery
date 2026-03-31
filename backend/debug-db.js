const { Client } = require('pg');
const connectionString =
  process.env.DATABASE_URL || 'postgres://user:pass@localhost:5432/delivery_db';

const check = async () => {
  const client = new Client({ connectionString });
  try {
    await client.connect();

    // Check Adega do Tomé
    const res = await client.query(
      "SELECT id, nome, logo, capa FROM lojas WHERE slug = 'adega-do-tome'"
    );
    console.log('--- Store Data ---');
    console.log(res.rows[0]);

    if (res.rows[0]) {
      // Check products for this store
      const products = await client.query('SELECT nome, imagem FROM produtos WHERE loja_id = $1', [
        res.rows[0].id,
      ]);
      console.log('\n--- Products Data ---');
      products.rows.forEach((p) => {
        console.log(`${p.nome}: ${p.imagem}`);
      });
    }
  } catch (err) {
    console.error(err);
  } finally {
    await client.end();
  }
};

check();
