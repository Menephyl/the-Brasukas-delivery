import CategoryPage from '../components/CategoryPage';
import { CATEGORY_API_MAP } from '../constants/categories';
import { Wine } from 'lucide-react';

export default function Drinks() {
  return (
    <CategoryPage
      title="Bebidas"
      description="Distribuidoras e adegas da região"
      category={CATEGORY_API_MAP.Bebidas}
      storeGridTitle="Distribuidoras e Adegas"
      icon={Wine}
      iconBgColor="bg-purple-100 dark:bg-purple-900/30"
      iconColor="text-purple-600"
    />
  );
}
