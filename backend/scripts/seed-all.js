/**
 * Seed completo: usuários (admin, lojistas, clientes), lojas e produtos.
 * Senha padrão para todos: senha123
 * Execute: node scripts/seed-all.js (de dentro da pasta backend)
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '../.env') });

import User from '../src/models/User.js';
import Store from '../src/models/Store.js';
import Product from '../src/models/Product.js';

const DEFAULT_PASSWORD = 'senha123';

const USERS = [
  { name: 'Admin Brazukas', email: 'admin@brazukas.com', password: DEFAULT_PASSWORD, role: 'admin' },
  { name: 'Beto Silva', email: 'lojista1@brazukas.com', password: DEFAULT_PASSWORD, role: 'store_owner' },
  { name: 'Sofia Martins', email: 'lojista2@brazukas.com', password: DEFAULT_PASSWORD, role: 'store_owner' },
  { name: 'Zé da Padaria', email: 'lojista3@brazukas.com', password: DEFAULT_PASSWORD, role: 'store_owner' },
  { name: 'Tomé Adega', email: 'lojista4@brazukas.com', password: DEFAULT_PASSWORD, role: 'store_owner' },
  { name: 'Maria Farmácia', email: 'lojista5@brazukas.com', password: DEFAULT_PASSWORD, role: 'store_owner' },
  { name: 'Amanda Sorvetes', email: 'lojista6@brazukas.com', password: DEFAULT_PASSWORD, role: 'store_owner' },
  { name: 'Clara Mercado', email: 'lojista7@brazukas.com', password: DEFAULT_PASSWORD, role: 'store_owner' },
  { name: 'Carlos Pizzaria', email: 'lojista8@brazukas.com', password: DEFAULT_PASSWORD, role: 'store_owner' },
  { name: 'João Bebidas', email: 'lojista9@brazukas.com', password: DEFAULT_PASSWORD, role: 'store_owner' },
  { name: 'Ana Lanchonete', email: 'lojista10@brazukas.com', password: DEFAULT_PASSWORD, role: 'store_owner' },
  { name: 'Cliente Teste 1', email: 'cliente1@brazukas.com', password: DEFAULT_PASSWORD, role: 'user' },
  { name: 'Cliente Teste 2', email: 'cliente2@brazukas.com', password: DEFAULT_PASSWORD, role: 'user' },
  { name: 'Cliente Teste 3', email: 'cliente3@brazukas.com', password: DEFAULT_PASSWORD, role: 'user' },
];

const STORES = [
  { name: 'Restaurante do Beto', description: 'Culinária caseira e delivery rápido', category: 'Restaurantes', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&q=80' },
  { name: 'Mercado da Sofia', description: 'Mercado completo com entrega', category: 'Mercados', image: 'https://images.unsplash.com/photo-1541577141970-eebc83ebe30e?w=400&q=80' },
  { name: 'Padaria do Zé', description: 'Pão quentinho e lanches', category: 'Padaria', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80' },
  { name: 'Adega do Tomé', description: 'Bebidas, vinhos e destilados', category: 'Bebidas', image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80' },
  { name: 'Farmácia Central', description: 'Medicamentos e produtos de saúde', category: 'Farmácia', image: 'https://images.unsplash.com/photo-1585435557343-3b092031a831?w=400&q=80' },
  { name: 'Sorveteria da Amanda', description: 'Sorvetes artesanais e açaí', category: 'Outros', image: 'https://images.unsplash.com/photo-1505935428862-770b6f24f629?w=400&q=80' },
  { name: 'Mercado da Clara', description: 'Compras do dia a dia', category: 'Mercados', image: 'https://images.unsplash.com/photo-1534723452862-4c874018d66d?w=400&q=80' },
  { name: 'Pizzaria Napoli', description: 'Pizzas e massas italianas', category: 'Restaurantes', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80' },
  { name: 'Distribuidora Bebidas Plus', description: 'Cervejas, refrigerantes e água', category: 'Bebidas', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&q=80' },
  { name: 'Lanchonete da Maria', description: 'Hambúrgueres e lanches', category: 'Outros', image: 'https://images.unsplash.com/photo-1544148103-0773bf10d330?w=400&q=80' },
];

const PRODUCTS_BY_CATEGORY = {
  Restaurantes: [
    { name: 'Bife à Parmegiana', description: 'Bife empanado com molho de tomate e queijo', price: 28, category: 'Pratos', image: 'https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?w=400&q=80' },
    { name: 'Macarronada', description: 'Macarrão ao molho vermelho', price: 18, category: 'Massas', image: 'https://images.unsplash.com/photo-1595295333158-4742f28fbd85?w=400&q=80' },
    { name: 'Feijoada', description: 'Feijão preto com carnes', price: 32, category: 'Pratos', image: 'https://images.unsplash.com/photo-1518779578993-ec3579fee397?w=400&q=80' },
    { name: 'Marmita Executiva', description: 'Arroz, feijão, carne e salada', price: 22, category: 'Marmitas', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80' },
    { name: 'Pizza Margherita', description: 'Molho, mussarela e manjericão', price: 45, category: 'Pizzas', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80' },
    { name: 'Frango grelhado', description: 'Peito de frango com arroz e legumes', price: 24, category: 'Pratos', image: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=400&q=80' },
  ],
  Mercados: [
    { name: 'Cesta básica pequena', description: 'Arroz, feijão, óleo e itens essenciais', price: 120, category: 'Cestas', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80' },
    { name: 'Cesta básica média', description: 'Cesta completa para uma semana', price: 180, category: 'Cestas', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80' },
    { name: 'Pão francês', description: 'Pão fresco', price: 1, category: 'Padaria', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80' },
    { name: 'Leite integral 1L', description: 'Leite de vaca', price: 6, category: 'Laticínios', image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&q=80' },
    { name: 'Arroz 5kg', description: 'Arroz branco tipo 1', price: 25, category: 'Grãos', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&q=80' },
    { name: 'Feijão 1kg', description: 'Feijão carioca', price: 12, category: 'Grãos', image: 'https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=400&q=80' },
  ],
  Padaria: [
    { name: 'Pão francês', description: 'Pão quentinho', price: 1, category: 'Pães', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80' },
    { name: 'Pão de batata', description: 'Pão fofinho', price: 4, category: 'Pães', image: 'https://images.unsplash.com/photo-1623334044303-241021148842?w=400&q=80' },
    { name: 'Pão doce', description: '5 unidades', price: 8, category: 'Doces', image: 'https://images.unsplash.com/photo-1608198093002-ad4e005484ec?w=400&q=80' },
    { name: 'Fatia de torta', description: 'Torta do dia', price: 6, category: 'Tortas', image: 'https://images.unsplash.com/photo-1608198399988-69f677144665?w=400&q=80' },
    { name: 'Croissant', description: 'Croissant fresquinho', price: 7, category: 'Pães', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80' },
    { name: 'Café com leite', description: 'Xícara de café com leite', price: 5, category: 'Bebidas', image: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=400&q=80' },
  ],
  Bebidas: [
    { name: 'Água mineral 500ml', description: 'Água natural', price: 3, category: 'Águas', image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&q=80' },
    { name: 'Refrigerante 2L', description: 'Coca-Cola, Guaraná ou Fanta', price: 10, category: 'Refrigerantes', image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80' },
    { name: 'Suco natural 500ml', description: 'Laranja, maracujá ou limão', price: 8, category: 'Sucos', image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400&q=80' },
    { name: 'Cerveja 600ml', description: 'Long neck gelada', price: 8, category: 'Cervejas', image: 'https://images.unsplash.com/photo-1618359038778-5f69011947c9?w=400&q=80' },
    { name: 'Vinho tinto', description: 'Garrafa 750ml', price: 35, category: 'Vinhos', image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&q=80' },
    { name: 'Água com gás', description: '500ml', price: 5, category: 'Águas', image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&q=80' },
  ],
  Farmácia: [
    { name: 'Paracetamol 500mg', description: 'Caixa com 20 comprimidos', price: 12, category: 'Medicamentos', image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80' },
    { name: 'Dipirona 500mg', description: 'Caixa com 20 comprimidos', price: 8, category: 'Medicamentos', image: 'https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=400&q=80' },
    { name: 'Ibuprofeno 600mg', description: 'Caixa com 20 comprimidos', price: 18, category: 'Medicamentos', image: 'https://images.unsplash.com/photo-1585435557343-3b092031a831?w=400&q=80' },
    { name: 'Álcool em gel 70%', description: '500ml', price: 15, category: 'Higiene', image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400&q=80' },
    { name: 'Protetor solar FPS 50', description: '100ml', price: 45, category: 'Cosméticos', image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&q=80' },
    { name: 'Vitamina C 1g', description: 'Caixa com 30 comprimidos', price: 25, category: 'Vitaminas', image: 'https://images.unsplash.com/photo-1550572017-edd951aa6b2f?w=400&q=80' },
  ],
  Outros: [
    { name: 'Bola de sorvete', description: 'Sabores tradicionais', price: 5, category: 'Sorvetes', image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=400&q=80' },
    { name: 'Açaí 500ml', description: 'Açaí na tigela', price: 18, category: 'Açaí', image: 'https://images.unsplash.com/photo-1596773286524-74e892cfa4d4?w=400&q=80' },
    { name: 'X-Tudo', description: 'Hambúrguer completo', price: 25, category: 'Lanches', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80' },
    { name: 'X-Bacon', description: 'Hambúrguer com bacon', price: 28, category: 'Lanches', image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=400&q=80' },
    { name: 'Milkshake', description: 'Chocolate, morango ou baunilha', price: 15, category: 'Bebidas', image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&q=80' },
    { name: 'Misto quente', description: 'Pão com queijo e presunto', price: 8, category: 'Lanches', image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80' },
  ],
};

async function seedAll() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/brazukas-delivery';
  await mongoose.connect(uri);
  console.log('📦 Conectado ao MongoDB\n');

  // --- Usuários ---
  console.log('--- Usuários ---');
  const createdUsers = [];
  for (const u of USERS) {
    const existing = await User.findOne({ email: u.email });
    if (existing) {
      console.log(`⏭️  ${u.email} já existe.`);
      createdUsers.push(existing);
      continue;
    }
    const user = await User.create({
      name: u.name,
      email: u.email,
      password: u.password,
      role: u.role,
    });
    createdUsers.push(user);
    console.log(`✅ Usuário: ${u.email} (${u.role})`);
  }

  const adminUser = createdUsers.find((u) => u.email === 'admin@brazukas.com') || (await User.findOne({ email: 'admin@brazukas.com' }));
  const storeOwners = createdUsers.filter((u) => u.role === 'store_owner');
  if (storeOwners.length < STORES.length) {
    const extra = await User.find({ role: 'store_owner' }).limit(STORES.length - storeOwners.length);
    storeOwners.push(...extra);
  }

  // --- Lojas (1 loja por lojista) ---
  console.log('\n--- Lojas ---');
  const createdStores = [];
  for (let i = 0; i < STORES.length; i++) {
    const s = STORES[i];
    const owner = storeOwners[i];
    if (!owner) {
      console.log(`⏭️  Sem dono para "${s.name}", pulando.`);
      continue;
    }
    const existing = await Store.findOne({ name: s.name });
    if (existing) {
      console.log(`⏭️  Loja "${s.name}" já existe.`);
      createdStores.push(existing);
      continue;
    }
    const store = new Store({
      ...s,
      owner: owner._id,
    });
    await store.save();
    createdStores.push(store);
    console.log(`✅ Loja: ${s.name} (${s.category}) → ${owner.email}`);
  }

  // --- Produtos por loja (todas as lojas do banco) ---
  console.log('\n--- Produtos ---');
  const allStores = await Store.find().lean();
  for (const store of allStores) {
    const count = await Product.countDocuments({ store: store._id });
    if (count > 0) {
      console.log(`⏭️  "${store.name}" já tem ${count} produtos.`);
      continue;
    }
    const templates = PRODUCTS_BY_CATEGORY[store.category] || PRODUCTS_BY_CATEGORY.Outros;
    const products = templates.map((p) => ({
      ...p,
      store: store._id,
      isAvailable: true,
    }));
    await Product.insertMany(products);
    console.log(`✅ ${products.length} produtos em "${store.name}"`);
  }

  const totalUsers = await User.countDocuments();
  const totalStores = await Store.countDocuments();
  const totalProducts = await Product.countDocuments();

  console.log('\n🎉 Seed concluído!');
  console.log(`   Usuários: ${totalUsers} (admin: admin@brazukas.com, lojistas: lojista1@...lojista10@brazukas.com, clientes: cliente1@...cliente3@brazukas.com)`);
  console.log(`   Lojas: ${totalStores}`);
  console.log(`   Produtos: ${totalProducts}`);
  console.log('\n   Senha padrão para todos: senha123');

  await mongoose.disconnect();
}

seedAll().catch((err) => {
  console.error('Erro:', err);
  process.exit(1);
});
