import { useEffect, useState, useMemo } from "react";
import { useRoute, Link } from "wouter";
import api, { getStoreReviews } from "../lib/api";
import ProductCard from "../components/ProductCard";
import ProductGridSkeleton from "../components/ProductGridSkeleton";
import StoreHeaderSkeleton from "../components/StoreHeaderSkeleton";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Star, Clock, Search, X } from "lucide-react";

export default function StoreDetails() {
  const [, params] = useRoute("/store/:id");
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    const id = params?.id;
    if (!id) return;

    const loadStoreAndProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const [storeResult, productsResult] = await Promise.allSettled([
          api.get(`/stores/${id}`),
          api.get("/products", { params: { storeId: id } }),
        ]);

        if (storeResult.status === "rejected") {
          setError("Erro ao carregar loja ou produtos.");
          setStore(null);
          setProducts([]);
          console.error(storeResult.reason);
          return;
        }

        setStore(storeResult.value.data);
        const storeId = storeResult.value.data?._id;
        if (storeId) {
          getStoreReviews(storeId).then((r) => setReviews(r.data || [])).catch(() => setReviews([]));
        }

        if (productsResult.status === "rejected") {
          setProducts([]);
          console.error(productsResult.reason);
        } else {
          const data = productsResult.value.data;
          setProducts(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        setError("Erro ao carregar loja ou produtos.");
        setStore(null);
        setProducts([]);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadStoreAndProducts();
  }, [params?.id]);

  const filteredProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (product.description &&
            product.description
              .toLowerCase()
              .includes(searchQuery.toLowerCase())),
      ),
    [products, searchQuery],
  );

  const categoryGroups = useMemo(
    () =>
      filteredProducts.reduce((acc, product) => {
        const cat = product.category || "Outros";
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(product);
        return acc;
      }, {}),
    [filteredProducts],
  );

  const categories = useMemo(
    () => (filteredProducts.length > 0 ? ["Todos", ...Object.keys(categoryGroups)] : ["Todos"]),
    [filteredProducts.length, categoryGroups],
  );

  if (!params?.id) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
        <Header />
        <StoreHeaderSkeleton />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="relative mb-8">
            <div className="h-12 bg-gray-200 dark:bg-white/10 rounded-lg animate-pulse" />
          </div>
          <ProductGridSkeleton count={6} />
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center flex-col gap-4">
        <h2 className="text-2xl font-bold dark:text-white">
          Loja não encontrada
        </h2>
        <Link href="/" className="text-green-600 hover:underline">
          Voltar para Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
      <Header />

      {/* Banner e Info da Loja */}
      <div className="bg-white dark:bg-[#161616] border-b border-gray-200 dark:border-white/5">
        <div className="h-32 md:h-48 bg-gray-200 w-full overflow-hidden relative">
          <img
            src={
              store.coverImage ||
              "https://via.placeholder.com/1200x400?text=Capa+da+Loja"
            }
            alt="Capa"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        </div>

        <div className="container mx-auto px-4 -mt-10 relative pb-6">
          <div className="flex flex-col md:flex-row items-start md:items-end gap-4 md:gap-6">
            <div className="w-24 h-24 rounded-full border-4 border-white dark:border-[#161616] overflow-hidden shadow-lg bg-white">
              <img
                src={
                  store.image ||
                  `https://api.dicebear.com/7.x/initials/svg?seed=${store.name}`
                }
                alt={store.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 mb-2">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-1">
                {store.name}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                <span className="text-green-600 font-medium">
                  {store.category || "Geral"}
                </span>
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  {store.rating || "Novo"}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  30-45 min
                </span>
                <span className="text-gray-400">•</span>
                <span>Entrega R$ 5,00</span> {/* fixo por enquanto */}
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Busca de produtos */}

        <div className="relative mb-8">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Buscar em ${store.name}...`}
            className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 dark:border-white/5 bg-white dark:bg-[#161616] text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 outline-none transition-all"
          />
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Lista de Categorias (Scroll Horizontal) */}
        {categories.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  activeCategory === cat
                    ? "bg-green-600 text-white"
                    : "bg-white dark:bg-[#161616] text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-white/5 hover:border-green-500"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Grid de Produtos */}
        <div className="space-y-10">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-20 text-gray-500 dark:text-gray-400">
              Nenhum produto encontrado para "{searchQuery}"
              <button
                onClick={() => setSearchQuery("")}
                className="ml-2 text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 font-medium"
              >
                Limpar busca
              </button>
            </div>
          ) : (
            Object.entries(categoryGroups).map(([category, categoryProducts]) => {
              // Só mostra a categoria se for "Todos" ou a categoria ativa
              if (activeCategory !== "Todos" && activeCategory !== category)
                return null;

              return (
                <div key={category}>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 border-l-4 border-green-500 pl-3">
                    {category}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {categoryProducts.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {reviews.length > 0 && (
          <section className="mt-12 border-t border-gray-200 dark:border-white/5 pt-8">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
              Avaliações ({reviews.length})
            </h2>
            <ul className="space-y-4">
              {reviews.map((rev) => (
                <li
                  key={rev._id}
                  className="bg-white dark:bg-[#161616] rounded-lg p-4 border border-gray-200 dark:border-white/5"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-900 dark:text-white">{rev.user?.name || "Anônimo"}</span>
                    <span className="flex items-center gap-0.5 text-amber-500">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className={`w-4 h-4 ${i <= rev.rating ? "fill-current" : "text-gray-300 dark:text-gray-600"}`} />
                      ))}
                    </span>
                  </div>
                  {rev.comment && <p className="text-sm text-gray-600 dark:text-gray-400">{rev.comment}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
