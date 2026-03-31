/**
 * Recalcula o rating de todas as lojas a partir das avaliações (Review).
 * Útil quando o rating da loja ficou desatualizado (ex.: loja ainda mostra "Novo" após avaliações).
 * Execute: node scripts/recalc-store-ratings.js (de dentro da pasta backend)
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import Review from '../src/models/Review.js';
import Store from '../src/models/Store.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '../.env') });

async function main() {
  await mongoose.connect(process.env.DATABASE_URL || process.env.MONGODB_URI || 'mongodb://localhost:27017/delivery');
  const agg = await Review.aggregate([
    { $group: { _id: '$store', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  let updated = 0;
  for (const row of agg) {
    const storeId = row._id;
    const avg = row.avg != null ? row.avg : 0;
    const rating = Math.round(avg * 10) / 10;
    await Store.findByIdAndUpdate(storeId, { rating });
    updated++;
    console.log(`Store ${storeId}: rating ${rating} (${row.count} avaliações)`);
  }
  if (updated === 0) {
    console.log('Nenhuma loja com avaliações.');
  } else {
    console.log(`\nAtualizadas ${updated} loja(s).`);
  }
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
