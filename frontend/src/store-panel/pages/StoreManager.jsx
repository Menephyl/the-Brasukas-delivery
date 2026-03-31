import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  GripVertical,
  Plus,
  Search,
  Trash2,
  X,
  ChevronRight,
  Image as ImageIcon,
  Save,
  UtensilsCrossed,
  Loader2,
} from 'lucide-react';
import { Link } from "wouter";
import toast from 'react-hot-toast';
import useStoreProducts from '../hooks/useStoreProducts';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { compressAndResizeImage } from '../../lib/imageUtils';
import AuthModal from '../../components/AuthModal';
import Sidebar from '../layout/Sidebar';
import Header from '../layout/Header';

const CATEGORIES_FIXED = ['Lanches', 'Acompanhamentos', 'Bebidas', 'Sobremesas', 'Combos'];

/** Mapeamento das categorias do app para categorias da Foodish API (https://foodish-api.com). Bebidas usa TheCocktailDB. */
const CATEGORY_TO_FOODISH = {
  Lanches: ['burger', 'pizza'],
  Acompanhamentos: ['pasta', 'rice'],
  Sobremesas: ['dessert'],
  Combos: ['biryani', 'butter-chicken'],
};
const COCKTAIL_DB_RANDOM = 'https://www.thecocktaildb.com/api/json/v1/1/random.php';

const StoreIcon = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="48"
    height="48"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
    <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
    <path d="M2 7h20" />
    <path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7" />
  </svg>
);

const SortableProductRow = ({
  product,
  onEdit,
  onToggleStatus,
  onDelete,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: product._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <Motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ backgroundColor: 'rgba(255,255,255,0.02)' }}
      onClick={() => onEdit(product)}
      className={`px-6 md:px-10 py-5 flex items-center border-b border-white/5 group cursor-pointer transition-colors relative ${isDragging ? 'opacity-50 bg-white/5' : ''}`}
    >
      <div
        {...attributes}
        {...listeners}
        className="hidden md:flex w-8 items-center justify-center text-gray-700 group-hover:text-gray-400 transition-colors shrink-0 cursor-grab active:cursor-grabbing touch-none"
      >
        <GripVertical size={20} />
      </div>

      <button
        onClick={(e) => onToggleStatus(product._id, e)}
        className={`w-3 h-3 rounded-full md:ml-4 shrink-0 shadow-[0_0_10px_currentColor] transition-all hover:scale-150 ${
          product.isAvailable !== false ? 'text-brand bg-brand' : 'text-gray-600 bg-gray-600'
        }`}
        title={product.isAvailable !== false ? 'Ativo' : 'Pausado'}
      />

      <div className="flex-1 ml-4 md:ml-6 flex items-center gap-4 overflow-hidden min-w-0">
        <img
          src={product.image || 'https://via.placeholder.com/100'}
          alt={product.name}
          className="w-12 h-12 md:w-14 md:h-14 rounded-2xl object-cover border border-white/10 shrink-0 bg-[#1a1a1a]"
        />
        <div className="min-w-0">
          <h4 className="font-bold text-sm text-white group-hover:text-brand transition-colors truncate">
            {product.name}
          </h4>
          <p className="text-xs text-gray-500 truncate mt-0.5 md:max-w-md">
            {product.description}
          </p>
        </div>
      </div>

      <div className="text-right ml-4 shrink-0">
        <span className="font-mono text-xs md:text-sm font-black text-gray-300 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
          R$ {Number(product.price ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </span>
      </div>

      <div className="hidden md:flex w-16 justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <button
          onClick={(e) => onDelete(product._id, e)}
          className="p-2 hover:bg-red-500/20 hover:text-red-500 rounded-lg text-gray-600 transition-colors"
        >
          <Trash2 size={16} />
        </button>
        <div className="p-2 text-brand">
          <ChevronRight size={18} />
        </div>
      </div>

      <div className="md:hidden ml-4 text-gray-700 shrink-0">
        <ChevronRight size={16} />
      </div>
    </Motion.div>
  );
};

const StoreManager = () => {
  const { store, user, loading: storeLoading, error: storeError, refetch: refetchStore } = useStore();
  const { user: authUser } = useAuth();
  const {
    products,
    total,
    loading,
    loadingMore,
    error: productsError,
    refetch,
    loadMore,
    hasMore,
    createProduct,
    updateProduct,
    toggleProduct,
    deleteProduct,
    reorderProducts,
  } = useStoreProducts();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isCompressingImage, setIsCompressingImage] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isReordering, setIsReordering] = useState(false);
  const imageInputRef = useRef(null);

  const categoriesForFilter = useMemo(() => {
    const unique = [...new Set(products.map((p) => (p.category || '').trim()).filter(Boolean))].sort();
    const base = ['Todos'];
    const cats = unique.length ? unique : CATEGORIES_FIXED;
    return [...base, ...cats];
  }, [products]);

  const normalizeForSearch = (s) =>
    (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  const filteredProducts = products.filter((p) => {
    const matchCategory = selectedCategory === 'Todos' || (p.category || '').trim() === selectedCategory;
    const q = searchQuery.trim();
    const matchSearch = !q
      || normalizeForSearch(p.name).includes(normalizeForSearch(q))
      || normalizeForSearch(p.description).includes(normalizeForSearch(q));
    return matchCategory && matchSearch;
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = filteredProducts.findIndex((p) => p._id === active.id);
    const newIndex = filteredProducts.findIndex((p) => p._id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const newFilteredOrder = arrayMove(filteredProducts, oldIndex, newIndex);
    const filteredIds = new Set(newFilteredOrder.map((p) => p._id));
    const rest = products.filter((p) => !filteredIds.has(p._id));
    const fullNewOrder = [...newFilteredOrder, ...rest];
    const payload = fullNewOrder.map((p, i) => ({ id: p._id, order: i }));

    setIsReordering(true);
    try {
      await reorderProducts(payload);
      toast.success('Ordem atualizada');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erro ao reordenar');
    } finally {
      setIsReordering(false);
    }
  };

  const sortableIds = useMemo(() => filteredProducts.map((p) => p._id), [filteredProducts]);

  const [formData, setFormData] = useState({
    id: '',
    name: '',
    description: '',
    price: '',
    category: 'Lanches',
    status: 'active',
    image: '',
  });

  const error = productsError || storeError;
  const isUnauthorized = error === 'unauthorized';
  const isNoStore = error === 'no_store' || (!store && !storeLoading);

  useEffect(() => {
    if (authUser && isUnauthorized) {
      refetch();
      refetchStore?.();
    }
  }, [authUser, isUnauthorized, refetch, refetchStore]);

  const handleNewProduct = () => {
    setEditingProduct(null);
    setFormData({
      id: '',
      name: '',
      description: '',
      price: '',
      category: selectedCategory === 'Todos' ? 'Lanches' : selectedCategory,
      status: 'active',
      image: '',
    });
    setIsDrawerOpen(true);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setFormData({
      id: product._id,
      name: product.name || '',
      description: product.description || '',
      price: product.price ?? '',
      category: (product.category || '').trim() || 'Lanches',
      status: product.isAvailable !== false ? 'active' : 'paused',
      image: product.image || '',
    });
    setIsDrawerOpen(true);
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageFile = async (file) => {
    if (!file?.type?.startsWith('image/')) {
      toast.error('Selecione um arquivo de imagem (JPG, PNG, etc.).');
      return;
    }
    setIsCompressingImage(true);
    try {
      const dataUrl = await compressAndResizeImage(file);
      handleInputChange('image', dataUrl);
    } catch (err) {
      toast.error('Não foi possível processar a imagem. Tente outra.');
    } finally {
      setIsCompressingImage(false);
      if (imageInputRef.current) imageInputRef.current.value = '';
    }
  };

  const handleGenerateRandomImage = async () => {
    setIsGeneratingImage(true);
    try {
      const cat = (formData.category || '').trim() || 'Lanches';

      if (cat === 'Bebidas') {
        const res = await fetch(COCKTAIL_DB_RANDOM);
        const data = await res.json();
        const drink = data?.drinks?.[0];
        const thumb = drink?.strDrinkThumb;
        if (thumb) {
          handleInputChange('image', thumb);
        } else {
          throw new Error('Resposta inválida');
        }
        return;
      }

      const foodishOptions = CATEGORY_TO_FOODISH[cat];
      let url;
      if (foodishOptions && foodishOptions.length > 0) {
        const foodish = foodishOptions[Math.floor(Math.random() * foodishOptions.length)];
        url = `https://foodish-api.com/api/images/${foodish}`;
      } else {
        url = 'https://foodish-api.com/api/';
      }
      const res = await fetch(url);
      const data = await res.json();
      if (data?.image) {
        handleInputChange('image', data.image);
      } else {
        throw new Error('Resposta inválida');
      }
    } catch (err) {
      toast.error('Não foi possível gerar a imagem. Tente novamente.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleSave = async () => {
    if (!formData.name?.trim()) {
      toast.error('Nome é obrigatório!');
      return;
    }
    const priceNum = Number(formData.price);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      toast.error('Preço deve ser um número válido >= 0');
      return;
    }

    setIsSaving(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct._id, {
          name: formData.name.trim(),
          description: formData.description?.trim() || undefined,
          price: priceNum,
          image: formData.image?.trim() || undefined,
          category: formData.category?.trim() || undefined,
          isAvailable: formData.status === 'active',
        });
        toast.success('Produto atualizado!');
      } else {
        await createProduct({
          name: formData.name.trim(),
          description: formData.description?.trim() || undefined,
          price: priceNum,
          image: formData.image?.trim() || undefined,
          category: formData.category?.trim() || undefined,
          isAvailable: true,
        });
        toast.success('Produto criado com sucesso!');
      }
      setIsDrawerOpen(false);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erro ao salvar produto');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id, e) => {
    e?.stopPropagation();
    if (!window.confirm('Tem certeza que deseja excluir este produto?')) return;
    try {
      await deleteProduct(id);
      toast.info('Produto removido.');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erro ao excluir produto');
    }
  };

  const handleToggleStatus = async (id, e) => {
    e?.stopPropagation();
    try {
      await toggleProduct(id);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erro ao alterar status');
    }
  };

  if (isUnauthorized) {
    return (
      <div className="min-h-screen bg-[#0c0c0c] text-white flex">
        <Sidebar
          isMobileOpen={isMobileMenuOpen}
          setIsMobileOpen={setIsMobileMenuOpen}
          storeName={store?.name}
          userName={user?.name}
        />
        <main className="flex-1 lg:ml-64 flex flex-col min-h-screen">
          <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
          <div className="flex-1 flex flex-col items-center justify-center p-8">
            <p className="text-gray-400 mb-4">Faça login para gerenciar seus produtos.</p>
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="px-6 py-3 bg-brand text-black font-bold rounded-xl"
            >
              Fazer Login
            </button>
          </div>
        </main>
        <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      </div>
    );
  }

  if (isNoStore) {
    return (
      <div className="min-h-screen bg-[#0c0c0c] text-white flex">
        <Sidebar
          isMobileOpen={isMobileMenuOpen}
          setIsMobileOpen={setIsMobileMenuOpen}
          storeName="Sua Loja"
          userName={user?.name}
        />
        <main className="flex-1 lg:ml-64 flex flex-col min-h-screen">
          <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <StoreIcon className="text-gray-600 mb-4" />
            <p className="text-gray-400 mb-2">Você ainda não tem uma loja cadastrada.</p>
            <p className="text-gray-500 text-sm mb-6">Crie sua loja em Configurações para adicionar produtos.</p>
            <Link
              href="/store/settings"
              className="px-6 py-3 bg-brand text-black font-bold rounded-xl hover:bg-brand/90"
            >
              Ir para Configurações
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0c0c0c] text-white flex">
      <Sidebar
        isMobileOpen={isMobileMenuOpen}
        setIsMobileOpen={setIsMobileMenuOpen}
        storeName={store?.name}
        userName={user?.name}
      />
      <main className="flex-1 lg:ml-64 flex flex-col min-h-screen overflow-hidden">
        <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header com título e ações */}
          <div className="shrink-0 px-6 md:px-10 py-6 border-b border-white/5 bg-[#0c0c0c]">
            <div className="mb-6 md:mb-6">
              <h1 className="text-2xl md:text-3xl font-black flex items-center gap-3">
                <span className="w-10 h-10 rounded-2xl bg-brand/20 border border-brand/40 flex items-center justify-center">
                  <UtensilsCrossed className="w-5 h-5 text-brand" />
                </span>
                Cardápio
              </h1>
              <p className="text-gray-500 mt-1 text-sm md:text-base">
                Gerencie os produtos do seu cardápio. Arraste para reordenar.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
              <div className="relative group flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-brand transition-colors" aria-hidden />
                <input
                  type="text"
                  placeholder="Buscar produto..."
                  aria-label="Buscar produtos por nome ou descrição"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-sm focus:outline-none focus:border-brand/40 focus:ring-1 focus:ring-brand/20 transition-all placeholder:text-gray-600"
                />
              </div>
              <button
                onClick={handleNewProduct}
                disabled={loading}
                aria-label="Adicionar novo produto"
                className="shrink-0 bg-brand hover:bg-brand/90 active:scale-[0.98] disabled:opacity-50 text-black px-6 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)]"
              >
                <Plus size={18} /> Novo Produto
              </button>
            </div>
          </div>

          {/* Categorias - topo em todas as telas */}
          <div className="categories-scroll border-b border-white/5 flex items-center gap-2 p-4 shrink-0 bg-[#0a0a0a]/50">
            {categoriesForFilter.map((cat) => {
              const count = cat === 'Todos' ? products.length : products.filter((p) => (p.category || '').trim() === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`whitespace-nowrap px-4 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                    selectedCategory === cat ? 'bg-brand text-black shadow-lg shadow-brand/20' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {cat}
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                    selectedCategory === cat ? 'bg-black/20 text-black' : 'bg-white/10 text-gray-500'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

            {/* Table Header - Desktop */}
            <div className="hidden md:flex px-6 md:px-10 py-4 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] items-center border-b border-white/5 shrink-0">
              <div className="w-8 ml-2">#</div>
              <div className="flex-1 ml-4">Produto & Descrição</div>
              <div className="w-32 text-right">Preço</div>
              <div className="w-16" />
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar pb-20">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                  <Loader2 className="w-12 h-12 animate-spin mb-4" />
                  <p className="text-sm">Carregando produtos...</p>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-gray-500 opacity-80">
                  <StoreIcon />
                  <p className="mt-4 text-sm font-medium">
                    {searchQuery.trim() ? 'Nenhum produto encontrado na busca.' : selectedCategory === 'Todos' ? 'Nenhum produto cadastrado.' : 'Nenhum produto nesta categoria.'}
                  </p>
                  {!searchQuery.trim() && selectedCategory !== 'Todos' && (
                    <p className="text-xs mt-2 text-gray-600">Tente "Todos" para ver todos os produtos.</p>
                  )}
                </div>
              ) : (
                <>
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
                    {filteredProducts.map((product) => (
                      <SortableProductRow
                        key={product._id}
                        product={product}
                        onEdit={handleEditProduct}
                        onToggleStatus={handleToggleStatus}
                        onDelete={handleDelete}
                      />
                    ))}
                  </SortableContext>
                </DndContext>

                {hasMore && (
                  <div className="flex justify-center py-8 border-t border-white/5">
                    <button
                      onClick={loadMore}
                      disabled={loadingMore}
                      className="px-6 py-3 rounded-2xl border border-white/10 text-gray-400 hover:bg-white/5 hover:text-white disabled:opacity-50 font-bold text-sm transition-all flex items-center gap-2"
                    >
                      {loadingMore ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Carregando...
                        </>
                      ) : (
                        <>
                          Carregar mais ({products.length} de {total})
                        </>
                      )}
                    </button>
                  </div>
                )}
                </>
              )}
            </div>
          </div>

        {/* Slide-over Edit Panel (Novo/Editar Produto) */}
        <AnimatePresence>
          {isDrawerOpen && (
            <>
              <Motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setIsDrawerOpen(false)}
                className="fixed inset-0 bg-black/70 backdrop-blur-md z-40"
                aria-hidden
              />
              <Motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 28, stiffness: 220 }}
                className="fixed right-0 top-0 h-full w-full max-w-md bg-[#0d0d0d] border-l border-white/10 z-50 flex flex-col rounded-l-2xl overflow-hidden shadow-[-8px_0_48px_rgba(0,0,0,0.5),-2px_0_0_0_rgba(255,255,255,0.03)]"
              >
                <div className="shrink-0 px-6 md:px-8 py-5 border-b border-white/5 bg-[#121212]/90 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[10px] font-black text-brand uppercase tracking-[0.2em] mb-0.5">
                      {editingProduct ? 'Editar Produto' : 'Novo Produto'}
                    </p>
                    <h2 className="text-lg md:text-xl font-black text-white truncate">
                      {editingProduct ? 'Detalhes do Item' : 'Criar Item'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDrawerOpen(false)}
                    className="shrink-0 p-2.5 rounded-xl text-gray-500 hover:text-white hover:bg-white/10 transition-colors"
                    aria-label="Fechar"
                  >
                    <X size={22} />
                  </button>
                </div>

                <div className="flex-1 px-6 md:px-8 py-6 pb-10 space-y-6 overflow-y-auto custom-scrollbar">
                  <div className="rounded-2xl bg-[#141414] border border-white/10 p-4 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
                        Imagem do Produto
                      </label>
                      <div className="flex gap-2 flex-wrap">
                        <input
                          ref={imageInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleImageFile(file);
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => imageInputRef.current?.click()}
                          disabled={isCompressingImage}
                          className="text-[10px] font-bold text-brand hover:underline cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isCompressingImage ? 'Comprimindo...' : 'Fazer upload'}
                        </button>
                        <span className="text-gray-700">|</span>
                        <button
                          onClick={handleGenerateRandomImage}
                          disabled={isGeneratingImage}
                          className="text-[10px] font-bold text-brand hover:underline cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isGeneratingImage ? 'Gerando...' : 'Gerar Aleatória'}
                        </button>
                        <span className="text-gray-700">|</span>
                        <button
                          onClick={() => handleInputChange('image', '')}
                          className="text-[10px] font-bold text-red-500 hover:underline cursor-pointer"
                        >
                          Remover
                        </button>
                      </div>
                    </div>

                    <div
                      onClick={() => !isCompressingImage && imageInputRef.current?.click()}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if ((e.key === 'Enter' || e.key === ' ') && !isCompressingImage) imageInputRef.current?.click();
                      }}
                      onPaste={(e) => {
                        const file = e.clipboardData?.files?.[0];
                        if (file) {
                          e.preventDefault();
                          handleImageFile(file);
                        }
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const file = e.dataTransfer?.files?.[0];
                        if (file) handleImageFile(file);
                      }}
                      className="relative group rounded-[32px] overflow-hidden aspect-video border-2 border-dashed border-white/10 hover:border-brand/40 transition-colors bg-[#1a1a1a] flex flex-col items-center justify-center cursor-pointer"
                    >
                      {formData.image ? (
                        <>
                          <img
                            src={formData.image}
                            alt="Preview"
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                            <ImageIcon size={32} className="text-white" />
                            <p className="text-xs font-bold text-white">Clique, arraste ou cole para trocar</p>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-3 text-gray-500 p-6 text-center">
                          <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                            <ImageIcon size={24} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-300">Clique para enviar ou arraste a imagem aqui</p>
                            <p className="text-xs mt-1">Será redimensionada e comprimida automaticamente</p>
                          </div>
                        </div>
                      )}
                    </div>

                    <input
                      type="text"
                      value={formData.image}
                      onChange={(e) => handleInputChange('image', e.target.value)}
                      placeholder="Ou cole uma URL externa aqui..."
                      className="w-full bg-[#1a1a1a] border-2 border-white/15 rounded-xl px-4 py-3 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-brand/50 font-mono"
                    />
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                        Nome do Produto
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        placeholder="Ex: X-Bacon Monster"
                        className="w-full bg-[#1a1a1a] border-2 border-white/15 rounded-xl p-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/20 font-medium"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                        Descrição Curta
                      </label>
                      <textarea
                        rows={3}
                        value={formData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        placeholder="Descreva os ingredientes..."
                        className="w-full bg-[#1a1a1a] border-2 border-white/15 rounded-xl p-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/20 resize-none font-medium"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                          Preço (R$)
                        </label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-mono text-sm">
                            R$
                          </span>
                          <input
                            type="number"
                            value={formData.price}
                            onChange={(e) => handleInputChange('price', e.target.value)}
                            step="0.01"
                            placeholder="0.00"
                            className="w-full bg-[#1a1a1a] border-2 border-white/15 rounded-xl py-3.5 pl-11 pr-4 text-sm font-mono text-white placeholder:text-gray-500 focus:outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/20"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                          Categoria
                        </label>
                        <div className="relative">
                          <select
                            value={formData.category}
                            onChange={(e) => handleInputChange('category', e.target.value)}
                            className="w-full bg-[#1a1a1a] border-2 border-white/15 rounded-xl py-3.5 pl-4 pr-10 text-sm text-white font-medium focus:outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/20 appearance-none cursor-pointer"
                          >
                            {CATEGORIES_FIXED.map((cat) => (
                              <option key={cat} value={cat} className="bg-[#1a1a1a] text-white">
                                {cat}
                              </option>
                            ))}
                          </select>
                          <ChevronRight size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none rotate-90" />
                        </div>
                      </div>
                    </div>

                    {editingProduct && (
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">
                          Status
                        </label>
                        <button
                          onClick={() =>
                            handleInputChange('status', formData.status === 'active' ? 'paused' : 'active')
                          }
                          className={`w-full h-[54px] rounded-2xl border flex items-center justify-center gap-3 font-black text-[10px] uppercase tracking-[0.15em] transition-all ${
                            formData.status === 'active'
                              ? 'bg-brand/10 border-brand/40 text-brand shadow-[0_0_15px_rgba(16,185,129,0.1)]'
                              : 'bg-white/5 border-white/10 text-gray-500'
                          }`}
                        >
                          <div
                            className={`w-2 h-2 rounded-full ${
                              formData.status === 'active' ? 'bg-brand animate-pulse' : 'bg-gray-500'
                            }`}
                          />
                          {formData.status === 'active'
                            ? 'Em Estoque (Ativo)'
                            : 'Pausado (Indisponível)'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="shrink-0 px-6 md:px-8 py-5 border-t border-white/5 bg-[#0d0d0d]/95 backdrop-blur-sm">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="w-full bg-brand hover:bg-brand/90 disabled:opacity-50 text-black py-4 rounded-xl font-black text-base flex items-center justify-center gap-2.5 shadow-[0_0_24px_rgba(16,185,129,0.25)] active:scale-[0.99] transition-all"
                  >
                    {isSaving ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <Save size={20} /> Salvar Produto
                      </>
                    )}
                  </button>
                </div>
              </Motion.div>
            </>
          )}
        </AnimatePresence>

        <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      </main>
    </div>
  );
};

export default StoreManager;
