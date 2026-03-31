/**
 * Seed: cria 10 lojas no MongoDB.
 * Usa um usuário store_owner existente ou cria um fictício para o seed.
 * Execute: node scripts/seed-stores.js (de dentro da pasta backend)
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

const STORES = [
  { name: 'Restaurante do Beto', description: 'Culinária caseira e delivery rápido', category: 'Restaurantes', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&q=80' },
  { name: 'Mercado da Sofia', description: 'Mercado completo com entrega', category: 'Mercados', image: 'https://images.unsplash.com/photo-1541577141970-eebc83ebe30e?w=400&q=80' },
  { name: 'Padaria do Zé', description: 'Pão quentinho e lanches', category: 'Padaria', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80' },
  { name: 'Adega do Tomé', description: 'Bebidas, vinhos e destilados', category: 'Bebidas', image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80' },
  { name: 'Farmácia Central', description: 'Medicamentos e produtos de saúde', category: 'Farmácia', image: 'https://images.unsplash.com/photo-1585435557343-3b092031a831?w=400&q=80' },
  { name: 'Lanchonete da Maria', description: 'Hambúrgueres e lanches', category: 'Outros', image: 'https://images.unsplash.com/photo-1544148103-0773bf10d330?w=400&q=80' },
  { name: 'Sorveteria da Amanda', description: 'Sorvetes artesanais e açaí', category: 'Outros', image: 'https://images.unsplash.com/photo-1505935428862-770b6f24f629?w=400&q=80' },
  { name: 'Mercado da Clara', description: 'Compras do dia a dia', category: 'Mercados', image: 'https://images.unsplash.com/photo-1534723452862-4c874018d66d?w=400&q=80' },
  { name: 'Pizzaria Napoli', description: 'Pizzas e massas italianas', category: 'Restaurantes', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80' },
  { name: 'Distribuidora Bebidas Plus', description: 'Cervejas, refrigerantes e água', category: 'Bebidas', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&q=80' },
];

async function seedStores() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/brazukas-delivery';
  await mongoose.connect(uri);

  let owner = await User.findOne({ role: 'store_owner' });
  if (!owner) {
    owner = await User.findOne();
  }
  if (!owner) {
    console.error('❌ Nenhum usuário encontrado. Cadastre um usuário store_owner primeiro.');
    process.exit(1);
  }

  console.log(`📦 Usando usuário: ${owner.name} (${owner._id})`);

  for (const s of STORES) {
    const existing = await Store.findOne({ name: s.name });
    if (existing) {
      console.log(`⏭️  Loja "${s.name}" já existe, pulando.`);
      continue;
    }
    const store = new Store({
      ...s,
      owner: owner._id,
    });
    await store.save();
    console.log(`✅ Loja criada: ${s.name}`);
  }

  const count = await Store.countDocuments();
  console.log(`\n🎉 Total de lojas no banco: ${count}`);
  await mongoose.disconnect();
}

seedStores().catch((err) => {
  console.error('Erro:', err);
  process.exit(1);
});
