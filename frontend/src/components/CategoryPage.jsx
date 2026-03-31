import Header from './Header';
import Footer from './Footer';
import StoreGrid from './StoreGrid';

/**
 * Layout base para páginas de categoria (Restaurantes, Mercados, Sobremesas, etc).
 * Renderiza Header, título com ícone, StoreGrid e children (CTAs/banners).
 */
export default function CategoryPage({
  title,
  description,
  category,
  storeGridTitle,
  icon: Icon,
  iconBgColor = 'bg-green-100 dark:bg-green-900/30',
  iconColor = 'text-green-600',
  children,
}) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="flex items-center gap-3 mb-8">
          <div className={`p-3 ${iconBgColor} rounded-2xl`}>
            {Icon && <Icon className={`w-8 h-8 ${iconColor}`} />}
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {title}
            </h1>
            <p className="text-gray-500 dark:text-gray-400">{description}</p>
          </div>
        </div>

        <StoreGrid title={storeGridTitle} category={category} />

        {children && <div className="mt-12">{children}</div>}
      </main>
      <Footer />
    </div>
  );
}
