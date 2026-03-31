const { Client } = require('pg');
const waitForDb = require('./wait-for-db');

const connectionString =
  process.env.DATABASE_URL || 'postgres://user:pass@localhost:5432/delivery_db';

const seed = async () => {
  await waitForDb();

  const client = new Client({ connectionString });

  try {
    await client.connect();

    // Reset para garantir que o novo seed seja aplicado corretamente
    console.log('🧹 Limpando banco de dados...');
    await client.query('DROP TABLE IF EXISTS produtos CASCADE;');
    await client.query('DROP TABLE IF EXISTS lojas CASCADE;');

    await client.query(`
      CREATE TABLE IF NOT EXISTS lojas (
        id SERIAL PRIMARY KEY,
        nome VARCHAR(100) NOT NULL,
        comissao_porcentagem DECIMAL(5, 2) DEFAULT 10.00,
        slug VARCHAR(100) UNIQUE NOT NULL,
        categoria VARCHAR(50) NOT NULL,
        logo VARCHAR(500),
        capa VARCHAR(500)
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS produtos (
        id SERIAL PRIMARY KEY,
        loja_id INTEGER REFERENCES lojas(id) ON DELETE CASCADE,
        nome VARCHAR(100) NOT NULL,
        preco_brl DECIMAL(10, 2) NOT NULL,
        categoria VARCHAR(50),
        imagem VARCHAR(500)
      );
    `);

    // Removemos a verificação de "já aplicado" para forçar a atualização com os novos dados

    const lojas = await client.query(`
      INSERT INTO lojas (nome, slug, categoria, logo, capa)
      VALUES
        ('Farmacia Central', 'farmacia-central', 'Farmácia', 'https://images.unsplash.com/photo-1585435557343-3b092031a831?w=400&q=80', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=800&q=80'),
        ('Restaurante do Beto', 'restaurante-do-beto', 'Restaurante', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&q=80', 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80'),
        ('Padaria do Zé', 'padaria-do-ze', 'Padaria', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&q=80'),
        ('Sorveteria da Amanda', 'sorveteria-da-amanda', 'Sorveteria', 'https://images.unsplash.com/photo-1505935428862-770b6f24f629?w=400&q=80', 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=800&q=80'),
        ('Lanchonete do João', 'lanchonete-do-joao', 'Lanchonete', 'https://images.unsplash.com/photo-1606754756283-ffc72c87e742?w=400&q=80', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80'),
        ('Lanchonete da Maria', 'lanchonete-da-maria', 'Lanchonete', 'https://images.unsplash.com/photo-1544148103-0773bf10d330?w=400&q=80', 'https://images.unsplash.com/photo-1521917260967-cab4bc4597bd?w=800&q=80'),
        ('Lanchonete da Ana', 'lanchonete-da-ana', 'Lanchonete', 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80'),
        ('Lanchonete da Yasmin', 'lanchonete-da-yasmin', 'Lanchonete', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80'),
        ('Lanchonete da Janaina', 'lanchonete-da-janaina', 'Lanchonete', 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=400&q=80', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80'),
        ('Mercado da Sofia', 'mercado-da-sofia', 'Mercado', 'https://images.unsplash.com/photo-1541577141970-eebc83ebe30e?w=400&q=80', 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80'),
        ('Mercado da Clara', 'mercado-da-clara', 'Mercado', 'https://images.unsplash.com/photo-1534723452862-4c874018d66d?w=400&q=80', 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80'),
        ('Adega do Tomé', 'adega-do-tome', 'Bebidas', 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80', 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=800&q=80')
      RETURNING id;
    `);

    // Note: O usuário inseriu 12 itens na lista acima?
    // Vamos ajustar as variáveis para garantir que peguemos todos
    // Verifiquei o código original: eram 11 referenciados, mas a lista acima tem:
    // 1. Farmacia, 2. Rest Beto, 3. Pad Zé, 4. Sorv Amanda, 5. Lanch João, 6. Lanch Maria, 7. Lanch Ana, 8. Lanch Yasmin, 9. Lanch Janaina, 10. Mer Sofia, 11. Mer Clara, 12. Adega Tomé.
    // O código original parava no loja11. O usuário adicionou 12 lojas no INSERT (Adega do Tomé é a 12ª).

    const loja1 = lojas.rows[0].id;
    const loja2 = lojas.rows[1].id;
    const loja3 = lojas.rows[2].id;
    const loja4 = lojas.rows[3].id;
    const loja5 = lojas.rows[4].id;
    const loja6 = lojas.rows[5].id;
    const loja7 = lojas.rows[6].id;
    const loja8 = lojas.rows[7].id;
    const loja9 = lojas.rows[8].id;
    const loja10 = lojas.rows[9].id;
    const loja11 = lojas.rows[10].id;
    const loja12 = lojas.rows[11].id;

    await client.query(`
      INSERT INTO produtos (loja_id, nome, preco_brl, categoria, imagem)
      VALUES
        (${loja1}, 'Paracetamol 500mg', 10.00, 'Medicamentos', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80'),
        (${loja1}, 'Amoxicilina 500mg', 15.00, 'Medicamentos', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80'),
        (${loja1}, 'Dipirona 500mg', 10.00, 'Medicamentos', 'https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=400&q=80'),
        (${loja1}, 'Ibuprofeno 500mg', 15.00, 'Medicamentos', 'https://images.unsplash.com/photo-1585435557343-3b092031a831?w=400&q=80'),
        (${loja1}, 'Aspirina 500mg', 15.00, 'Medicamentos', 'https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=400&q=80'),

        (${loja2}, 'Bife a Parmegiana', 25.00, 'Comida', 'https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?w=400&q=80'),
        (${loja2}, 'Macarronada', 12.00, 'Comida', 'https://images.unsplash.com/photo-1595295333158-4742f28fbd85?w=400&q=80'),
        (${loja2}, 'Feijoada', 12.00, 'Comida', 'https://images.unsplash.com/photo-1518779578993-ec3579fee397?w=400&q=80'),
        (${loja2}, 'Marmita Executiva', 17.00, 'Comida', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80'),

        (${loja3}, 'Pão Francês', 1.00, 'Padaria', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80'),
        (${loja3}, 'Pão de batata', 2.00, 'Padaria', 'https://images.unsplash.com/photo-1623334044303-241021148842?w=400&q=80'),
        (${loja3}, '5 Pão doce', 2.00, 'Padaria', 'https://images.unsplash.com/photo-1608198093002-ad4e005484ec?w=400&q=80'),
        (${loja3}, '1 fatia mortadela', 0.50, 'Padaria', 'https://images.unsplash.com/photo-1606757366336-6997d6d87784?w=400&q=80'),
        (${loja3}, '1 fatia queijo', 0.50, 'Padaria', 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=400&q=80'),
        (${loja3}, '1 fatia presunto', 0.50, 'Padaria', 'https://images.unsplash.com/photo-1524393665516-098522f7902d?w=400&q=80'),

        (${loja4}, 'Bola de sorvete', 2.00, 'Sorveteria', 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=400&q=80'),
        (${loja4}, 'Água', 1.00, 'Sorveteria', 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&q=80'),
        (${loja4}, 'Refrigerante', 2.00, 'Sorveteria', 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80'),
        (${loja4}, 'Suco', 2.00, 'Sorveteria', 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400&q=80'),
        (${loja4}, 'Milkshake', 15.00, 'Sorveteria', 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&q=80'),
        (${loja4}, 'Açaí 300ml', 10.00, 'Sorveteria', 'https://images.unsplash.com/photo-1596773286524-74e892cfa4d4?w=400&q=80'),
        (${loja4}, 'Açaí 500ml', 15.00, 'Sorveteria', 'https://images.unsplash.com/photo-1596773286524-74e892cfa4d4?w=400&q=80'),
        (${loja4}, 'Açaí 750ml', 20.00, 'Sorveteria', 'https://images.unsplash.com/photo-1596773286524-74e892cfa4d4?w=400&q=80'),

        (${loja5}, 'Misto quente', 1.00, 'Lanchonete', 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80'),
        (${loja5}, 'X-tudo', 20.00, 'Lanchonete', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80'),
        (${loja5}, 'X-bacon', 24.00, 'Lanchonete', 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=400&q=80'),
        (${loja5}, 'X-salada', 19.00, 'Lanchonete', 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&q=80'),
        (${loja5}, 'X-egg', 18.00, 'Lanchonete', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80'),
        (${loja5}, 'X-calabresa', 20.00, 'Lanchonete', 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&q=80'),

        (${loja6}, 'Pão francês', 1.00, 'Padaria', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80'),
        (${loja6}, 'Pão de batata', 2.00, 'Padaria', 'https://images.unsplash.com/photo-1623334044303-241021148842?w=400&q=80'),
        (${loja6}, 'Pão doce', 2.00, 'Padaria', 'https://images.unsplash.com/photo-1608198093002-ad4e005484ec?w=400&q=80'),
        (${loja6}, 'Mortadela', 0.50, 'Padaria', 'https://images.unsplash.com/photo-1606757366336-6997d6d87784?w=400&q=80'),
        (${loja6}, 'Queijo', 0.50, 'Padaria', 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=400&q=80'),
        (${loja6}, 'Presunto', 0.50, 'Padaria', 'https://images.unsplash.com/photo-1524393665516-098522f7902d?w=400&q=80'),

        (${loja7}, 'Hot-dog calabresa', 19.00, 'Lanchonete', 'https://images.unsplash.com/photo-1612392062631-94dd85fa9819?w=400&q=80'),
        (${loja7}, 'Batata frita', 2.00, 'Lanchonete', 'https://images.unsplash.com/photo-1573080496982-b73a83015b6b?w=400&q=80'),
        (${loja7}, 'Batata frita com cheddar e bacon', 20.00, 'Lanchonete', 'https://images.unsplash.com/photo-1585109649139-3668018951a7?w=400&q=80'),
        (${loja7}, 'X-tudo', 20.00, 'Lanchonete', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80'),
        (${loja7}, 'X-bacon', 24.00, 'Lanchonete', 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=400&q=80'),
        (${loja7}, 'X-salada', 19.00, 'Lanchonete', 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&q=80'),
        (${loja7}, 'X-frango-egg', 23.00, 'Lanchonete', 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&q=80'),
        (${loja7}, 'X-frango-bacon', 26.00, 'Lanchonete', 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=400&q=80'),
        (${loja7}, 'X-frango-salada', 23.00, 'Lanchonete', 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&q=80'),
        (${loja7}, 'X-frango-bacon-salada', 29.00, 'Lanchonete', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80'),

        (${loja8}, 'Fatia de presunto', 0.50, 'Lanchonete', 'https://images.unsplash.com/photo-1524393665516-098522f7902d?w=400&q=80'),
        (${loja8}, 'Cheese-burger', 18.00, 'Lanchonete', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80'),
        (${loja8}, 'Cheese-bacon', 25.00, 'Lanchonete', 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=400&q=80'),
        (${loja8}, 'Cheese-salada', 20.00, 'Lanchonete', 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&q=80'),
        (${loja8}, 'Cheese-egg', 22.00, 'Lanchonete', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80'),
        (${loja8}, 'Cheese-calabresa', 24.00, 'Lanchonete', 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&q=80'),
        (${loja8}, 'Cheese-frango', 26.00, 'Lanchonete', 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&q=80'),
        (${loja8}, 'Cheese-frango-bacon', 29.00, 'Lanchonete', 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=400&q=80'),
        (${loja8}, 'Cheese-frango-salada', 27.00, 'Lanchonete', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80'),
        (${loja8}, 'Cheese-frango-bacon-salada', 32.00, 'Lanchonete', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80'),

        (${loja9}, 'Pão francês', 1.00, 'Mercado', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80'),
        (${loja9}, 'Pão de batata', 2.00, 'Mercado', 'https://images.unsplash.com/photo-1623334044303-241021148842?w=400&q=80'),
        (${loja9}, 'Pão doce', 2.00, 'Mercado', 'https://images.unsplash.com/photo-1608198093002-ad4e005484ec?w=400&q=80'),
        (${loja9}, 'Pão integral', 2.00, 'Mercado', 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&q=80'),
        (${loja9}, 'Pão de forma', 2.00, 'Mercado', 'https://images.unsplash.com/photo-1586737562092-23910c22621b?w=400&q=80'),
        (${loja9}, 'Pão de forma integral', 2.00, 'Mercado', 'https://images.unsplash.com/photo-1586737562092-23910c22621b?w=400&q=80'),
        (${loja9}, 'Coxa sobrecoxa', 2.00, 'Mercado', 'https://images.unsplash.com/photo-1587593810167-a84920ea0781?w=400&q=80'),
        (${loja9}, 'Desinfetante', 2.00, 'Mercado', 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400&q=80'),
        (${loja9}, 'Mortadela', 0.50, 'Mercado', 'https://images.unsplash.com/photo-1606757366336-6997d6d87784?w=400&q=80'),
        (${loja9}, 'Queijo', 0.50, 'Mercado', 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=400&q=80'),
        (${loja9}, 'Presunto', 0.50, 'Mercado', 'https://images.unsplash.com/photo-1524393665516-098522f7902d?w=400&q=80'),

        (${loja10}, 'Cesta basica 1', 150.00, 'Padaria', 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80'),
        (${loja10}, 'Cesta basica 2', 200.00, 'Padaria', 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80'),
        (${loja10}, 'Cesta basica 3', 250.00, 'Padaria', 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80'),
        (${loja10}, 'Cesta basica 4', 300.00, 'Padaria', 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80'),
        (${loja10}, 'Cesta basica 5', 350.00, 'Padaria', 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80'),
        (${loja10}, 'Cesta basica 6', 400.00, 'Padaria', 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80'),

        (${loja12}, 'Agua', 2.00, 'Bebidas', 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&q=80'),
        (${loja12}, 'Agua de coco', 2.00, 'Bebidas', 'https://images.unsplash.com/photo-1628522855137-b6f79be802d3?w=400&q=80'),
        (${loja12}, 'Agua com gás', 4.00, 'Bebidas', 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80'),
        (${loja12}, 'Refrigerante', 6.00, 'Bebidas', 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80'),
        (${loja12}, 'Suco', 6.00, 'Bebidas', 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400&q=80'),
        (${loja12}, 'Cerveja', 6.00, 'Bebidas', 'https://images.unsplash.com/photo-1618359438062-81734ae8ac3c?w=400&q=80'),
        (${loja12}, 'Vodka', 12.00, 'Bebidas', 'https://images.unsplash.com/photo-1610450949026-64506eb36582?w=400&q=80'),
        (${loja12}, 'Whisky', 15.00, 'Bebidas', 'https://images.unsplash.com/photo-1527281400683-1a417f0622ae?w=400&q=80'),
        (${loja12}, 'Vinho', 15.00, 'Bebidas', 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&q=80'),
        (${loja12}, 'Espumante', 15.00, 'Bebidas', 'https://images.unsplash.com/photo-1598153098522-38680fa28888?w=400&q=80'),
        (${loja12}, 'Champanhe', 15.00, 'Bebidas', 'https://images.unsplash.com/photo-1598153098522-38680fa28888?w=400&q=80')
      ;
    `);

    console.log('✅ Seed aplicado com sucesso!');
  } catch (err) {
    console.error('❌ Erro no seed:', err);
  } finally {
    await client.end();
  }
};

seed();
