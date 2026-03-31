import CategoryPage from '../components/CategoryPage';
import { Pill, Phone } from 'lucide-react';
import { CATEGORY_API_MAP } from '../constants/categories';

export default function Pharmacies() {
  return (
    <CategoryPage
      title="Farmácias"
      description="Saúde e bem-estar para você e sua família"
      category={CATEGORY_API_MAP.Farmácias}
      storeGridTitle="Farmácias 24h"
      icon={Pill}
      iconBgColor="bg-red-100 dark:bg-red-900/30"
      iconColor="text-red-600"
    >
      <div className="p-6 rounded-2xl border-2 border-dashed border-red-200 dark:border-red-900/30 flex flex-col items-center text-center">
        <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-full mb-4">
          <Phone className="w-8 h-8 text-red-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Precisa de Ajuda?</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mb-6">
          Nossas farmácias parceiras atendem 24 horas por dia para emergências e medicamentos.
        </p>
        <button className="bg-red-600 text-white px-8 py-3 rounded-full font-bold hover:bg-red-700 transition-colors shadow-lg">
          Falar com Farmacêutico
        </button>
      </div>
    </CategoryPage>
  );
}
