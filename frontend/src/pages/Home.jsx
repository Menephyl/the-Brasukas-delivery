import Header from '../components/Header';
import Hero from '../components/Hero';
import HomeCategorySection from '../components/HomeCategorySection';
import PromoSection from '../components/PromoSection';
import Features from '../components/Features';
import NewArrivals from '../components/NewArrivals';
import StoreGrid from '../components/StoreGrid';
import Footer from '../components/Footer';
import CartSidebar from '../components/CartSidebar';
import { useStores } from '../hooks/useStores';

export default function Home() {
  const {
    stores,
    newStores,
    loading,
    error,
    refetch,
    loadMore,
    hasMore,
  } = useStores();

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c] transition-colors duration-200 uppercase-selection">
      <Header />
      <CartSidebar />
      <main className="flex-1">
        <Hero />
        <HomeCategorySection />
        <PromoSection />
        <Features />
        <NewArrivals
          newStores={newStores}
          stores={stores}
          loading={loading}
          error={error}
          onRetry={refetch}
        />
        <StoreGrid
          stores={stores}
          loading={loading}
          error={error}
          onRetry={refetch}
          loadMore={loadMore}
          hasMore={hasMore}
        />
      </main>
      <Footer />
    </div>
  );
}
