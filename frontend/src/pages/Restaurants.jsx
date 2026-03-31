import CategoryPage from '../components/CategoryPage';
import { UtensilsCrossed } from 'lucide-react';
import { CATEGORY_API_MAP } from '../constants/categories';

export default function Restaurants() {
  return (
    <CategoryPage
      title="Restaurantes"
      description="Explore as melhores opções de gastronomia da região."
      category={CATEGORY_API_MAP.Restaurantes}
      storeGridTitle="Lojas em Destaque"
      icon={UtensilsCrossed}
      iconBgColor="bg-amber-100 dark:bg-amber-900/30"
      iconColor="text-amber-600"
    />
  );
}
