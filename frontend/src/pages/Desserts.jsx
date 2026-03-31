import CategoryPage from '../components/CategoryPage';
import { IceCream } from 'lucide-react';
import { CATEGORY_API_MAP } from '../constants/categories';

export default function Desserts() {
  return (
    <CategoryPage
      title="Sobremesas"
      description="Adoce o seu dia com os melhores doces"
      category={CATEGORY_API_MAP.Sobremesas}
      storeGridTitle="Docerias e Sorveterias"
      icon={IceCream}
      iconBgColor="bg-pink-100 dark:bg-pink-900/30"
      iconColor="text-pink-600"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 text-white shadow-lg">
          <h3 className="text-xl font-bold mb-2">Hora do Café ☕</h3>
          <p className="text-pink-100 text-sm mb-4">Combos especiais para o seu lanche da tarde.</p>
          <button className="text-sm font-semibold bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg backdrop-blur-sm transition-all">
            Ver Ofertas
          </button>
        </div>
        <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg">
          <h3 className="text-xl font-bold mb-2">Sorvetes & Açaí 🍧</h3>
          <p className="text-orange-50 text-sm mb-4">Refresque-se com entrega em até 30 minutos.</p>
          <button className="text-sm font-semibold bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg backdrop-blur-sm transition-all">
            Ver Ofertas
          </button>
        </div>
      </div>
    </CategoryPage>
  );
}
