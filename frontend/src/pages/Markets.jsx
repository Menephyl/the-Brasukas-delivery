import CategoryPage from '../components/CategoryPage';
import { ShoppingBasket } from 'lucide-react';
import { CATEGORY_API_MAP } from '../constants/categories';

export default function Markets() {
  return (
    <CategoryPage
      title="Mercados"
      description="Tudo o que você precisa para sua casa"
      category={CATEGORY_API_MAP.Mercados}
      storeGridTitle="Mercados próximos"
      icon={ShoppingBasket}
      iconBgColor="bg-green-100 dark:bg-green-900/30"
      iconColor="text-green-600"
    >
      <div className="p-8 rounded-3xl bg-green-600 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl overflow-hidden relative">
        <div className="relative z-10 text-center md:text-left">
          <h2 className="text-2xl font-bold mb-2">Ganhe R$ 20 de desconto</h2>
          <p className="text-green-100">Na sua primeira compra em Mercados acima de R$ 100</p>
        </div>
        <button className="relative z-10 bg-white text-green-600 px-8 py-3 rounded-full font-bold hover:bg-green-50 transition-colors shadow-lg">
          Aproveitar Agora
        </button>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
      </div>
    </CategoryPage>
  );
}
