import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import {
    Camera,
    Save,
    Clock,
    DollarSign,
    ShoppingBag,
    Truck,
    ChevronLeft,
    Check,
    Store,
    MessageSquare,
    Settings,
    CreditCard,
    User,
    RefreshCcw,
    X,
    Plus,
    Trash2,
    Ban,
    Loader2
} from 'lucide-react';
import { Link } from "wouter";
import toast from 'react-hot-toast';
import { getMyStore, updateStore } from '../../lib/api';
import { compressAndResizeImage } from '../../lib/imageUtils';
import { useStore } from '../context/StoreContext';
import { useLocation } from 'wouter';

// --- Constants ---

/** Categorias aceitas pela API (enum do modelo Store). Alinha form com backend. */
const STORE_CATEGORIES_API = ['Restaurantes', 'Mercados', 'Padaria', 'Bebidas', 'Farmácia', 'Outros'];

/** Mapeia categoria vinda do localStorage (valores antigos do form) para valor da API. */
const LEGACY_CATEGORY_TO_API = {
    lanches: 'Restaurantes',
    pizza: 'Restaurantes',
    japonesa: 'Restaurantes',
    brasileira: 'Restaurantes',
    doces: 'Restaurantes',
    bebidas: 'Bebidas',
    mercado: 'Mercados',
};

/**
 * Converte documento da loja (API) para o formato do form (config).
 * Usado ao carregar dados da API na tela de configurações.
 */
function apiStoreToConfig(store) {
    const addr = store.address && typeof store.address === 'object'
        ? [store.address.street, store.address.number, store.address.neighborhood, store.address.city, store.address.country]
            .filter(Boolean)
            .join(', ')
        : '';
    const defaultHours = INITIAL_CONFIG.openingHours;
    const hours = store.openingHours && typeof store.openingHours === 'object'
        ? { ...defaultHours, ...store.openingHours }
        : defaultHours;
    return {
        ...INITIAL_CONFIG,
        storeName: store.name ?? '',
        description: store.description ?? '',
        category: store.category && STORE_CATEGORIES_API.includes(store.category) ? store.category : 'Restaurantes',
        deliveryFee: typeof store.deliveryFee === 'number' ? store.deliveryFee : INITIAL_CONFIG.deliveryFee,
        minOrder: typeof store.minOrder === 'number' ? store.minOrder : INITIAL_CONFIG.minOrder,
        minTime: typeof store.estimatedDeliveryMin === 'number' ? store.estimatedDeliveryMin : INITIAL_CONFIG.minTime,
        maxTime: typeof store.estimatedDeliveryMax === 'number' ? store.estimatedDeliveryMax : INITIAL_CONFIG.maxTime,
        address: addr,
        phone: store.phone ?? '',
        email: store.email ?? '',
        ruc: store.ruc ?? '',
        coverImage: store.coverImage || null,
        avatarImage: store.image || null,
        openingHours: hours,
    };
}

/**
 * Converte o estado do form (config) para o payload do PATCH /api/stores/:id.
 * Usado ao salvar "Dados da Loja" na API.
 */
function configToApiPayload(config) {
    const payload = {
        name: config.storeName?.trim() || '',
        description: config.description?.trim() ?? '',
        category: config.category && STORE_CATEGORIES_API.includes(config.category) ? config.category : 'Restaurantes',
        image: config.avatarImage ?? undefined,
        coverImage: config.coverImage ?? undefined,
        address: config.address?.trim() || undefined,
        phone: config.phone?.trim() || undefined,
        email: config.email?.trim() || undefined,
        ruc: config.ruc?.trim() || undefined,
        deliveryFee: typeof config.deliveryFee === 'number' ? config.deliveryFee : 0,
        minOrder: typeof config.minOrder === 'number' ? config.minOrder : 0,
        estimatedDeliveryMin: typeof config.minTime === 'number' ? config.minTime : 30,
        estimatedDeliveryMax: typeof config.maxTime === 'number' ? config.maxTime : 50,
        openingHours: config.openingHours && typeof config.openingHours === 'object' ? config.openingHours : undefined,
    };
    return payload;
}

/** Limites alinhados ao backend (storeValidator) para validação no cliente. */
const VALIDATION = {
    MAX_NAME: 200,
    MAX_DESCRIPTION: 2000,
};

/**
 * Valida "Dados da Loja" (config) antes de enviar à API ou salvar localmente.
 * @returns {{ valid: boolean, message?: string }}
 */
function validateConfig(config) {
    const name = config.storeName?.trim() ?? '';
    if (!name) return { valid: false, message: 'Nome da loja é obrigatório.' };
    if (name.length > VALIDATION.MAX_NAME) {
        return { valid: false, message: `Nome deve ter no máximo ${VALIDATION.MAX_NAME} caracteres.` };
    }
    const deliveryFee = typeof config.deliveryFee === 'number' ? config.deliveryFee : NaN;
    if (Number.isNaN(deliveryFee) || deliveryFee < 0) {
        return { valid: false, message: 'Taxa de entrega deve ser um número ≥ 0.' };
    }
    const minOrder = typeof config.minOrder === 'number' ? config.minOrder : NaN;
    if (Number.isNaN(minOrder) || minOrder < 0) {
        return { valid: false, message: 'Pedido mínimo deve ser um número ≥ 0.' };
    }
    const minTime = typeof config.minTime === 'number' ? config.minTime : NaN;
    if (Number.isNaN(minTime) || minTime < 0) {
        return { valid: false, message: 'Tempo mínimo de entrega deve ser um número ≥ 0.' };
    }
    const maxTime = typeof config.maxTime === 'number' ? config.maxTime : NaN;
    if (Number.isNaN(maxTime) || maxTime < 0) {
        return { valid: false, message: 'Tempo máximo de entrega deve ser um número ≥ 0.' };
    }
    if (minTime > maxTime) {
        return { valid: false, message: 'Tempo mínimo de entrega não pode ser maior que o máximo.' };
    }
    if (!config.category || !STORE_CATEGORIES_API.includes(config.category)) {
        return { valid: false, message: 'Selecione uma categoria válida.' };
    }
    const desc = (config.description ?? '').toString();
    if (desc.length > VALIDATION.MAX_DESCRIPTION) {
        return { valid: false, message: `Descrição deve ter no máximo ${VALIDATION.MAX_DESCRIPTION} caracteres.` };
    }
    return { valid: true };
}

const DAYS_OF_WEEK = [
    { key: 'seg', label: 'Segunda-feira' },
    { key: 'ter', label: 'Terça-feira' },
    { key: 'qua', label: 'Quarta-feira' },
    { key: 'qui', label: 'Quinta-feira' },
    { key: 'sex', label: 'Sexta-feira' },
    { key: 'sab', label: 'Sábado' },
    { key: 'dom', label: 'Domingo' }
];

const INITIAL_CONFIG = {
    description: "",
    category: "Restaurantes",
    deliveryFee: 5.00,
    minOrder: 15.00,
    minTime: 30,
    maxTime: 50,
    address: "",
    phone: "",
    email: "",
    ruc: "",
    coverImage: null,
    avatarImage: null,
    openingHours: {
        seg: { open: true, start: '18:00', end: '23:00' },
        ter: { open: true, start: '18:00', end: '23:00' },
        qua: { open: true, start: '18:00', end: '23:00' },
        qui: { open: true, start: '18:00', end: '23:00' },
        sex: { open: true, start: '18:00', end: '23:00' },
        sab: { open: true, start: '17:00', end: '00:00' },
        dom: { open: true, start: '17:00', end: '23:00' },
    }
};

const DEFAULT_ADMIN = {
    atendimento: {
        informacoes: {
            supportPhone: "",
            whatsapp: "",
            instagram: "",
            defaultMessage: "Olá! Como posso ajudar?",
        },
        recuperacaoConversas: {
            enabled: true,
            coupon: {
                code: "VOLTA10",
                type: "PERCENT",
                value: 10,
                minOrder: 0,
                active: true,
            },
            rules: {
                afterMinutesInactive: 15,
                maxUsesPerClient: 1,
            }
        },
        bloqueio: {
            blocked: []
        }
    },
    configuracoes: {
        produtosAgendados: {
            enabled: true,
            allowWhenClosed: true,
            maxDaysAhead: 7,
            timeSlots: []
        },
        pagamentos: {
            status: "EM_PRODUCAO"
        },
        motoboys: {
            partners: []
        },
        statusEntrega: {
            enabled: true,
            steps: [
                { id: "s1", label: "Seu pedido em produção", key: "PRODUCAO" },
                { id: "s2", label: "Seu pedido está a caminho", key: "CAMINHO" },
                { id: "s3", label: "Entregue", key: "ENTREGUE" }
            ],
            confirmDelivery: {
                clientCanConfirm: true,
                courierCanConfirm: true
            }
        }
    }
};

const StoreSettings = () => {
    const { store, refetch } = useStore();
    const [, setLocation] = useLocation();

    // --- Refs & State ---
    const coverInputRef = useRef(null);
    const avatarInputRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const [loadingStore, setLoadingStore] = useState(true);
    const [isCompressingImage, setIsCompressingImage] = useState(false);

    // Tab State
    const [activeTab, setActiveTab] = useState('dados'); // dados, atendimento, configuracoes
    const [activeSubTab, setActiveSubTab] = useState('informacoes'); // informacoes, recuperacao, bloqueio

    // Drawer State
    const [isBlockDrawerOpen, setIsBlockDrawerOpen] = useState(false);
    const [isMotoboyDrawerOpen, setIsMotoboyDrawerOpen] = useState(false);

    // --- Data State (Merged from both files) ---

    // Function to get current user key suffix
    const getUserKey = () => {
        const email = localStorage.getItem('activeUserEmail');
        return email ? `_${email}` : '';
    };

    // 1. Store Identity & Operations (Old Config) — inicializado com localStorage; API pode sobrescrever no useEffect
    const [config, setConfig] = useState(() => {
        const userKey = getUserKey();
        const savedConfig = localStorage.getItem(`brazukas_store_config${userKey}`);
        const activeStoreName = localStorage.getItem('activeUserStore') || 'Sua Loja';
        const base = savedConfig ? JSON.parse(savedConfig) : {};
        const category = base.category && STORE_CATEGORIES_API.includes(base.category)
            ? base.category
            : (LEGACY_CATEGORY_TO_API[base.category] || 'Restaurantes');
        return {
            ...INITIAL_CONFIG,
            ...base,
            storeName: base.storeName || activeStoreName,
            category,
        };
    });
    const [initialConfig, setInitialConfig] = useState(JSON.stringify(config));

    // 2. Admin Settings (New Data)
    const [adminData, setAdminData] = useState(() => {
        const userKey = getUserKey();
        const savedData = localStorage.getItem(`brazukas_store_admin${userKey}`);
        const base = savedData ? JSON.parse(savedData) : {};
        return {
            ...DEFAULT_ADMIN,
            ...base,
            atendimento: { ...DEFAULT_ADMIN.atendimento, ...base.atendimento },
            configuracoes: { ...DEFAULT_ADMIN.configuracoes, ...base.configuracoes }
        };
    });
    const [initialAdminData, setInitialAdminData] = useState(JSON.stringify(adminData));

    // --- Effect Update Initial State on Mount (if needed doubly sure) ---
    useEffect(() => {
        setInitialConfig(JSON.stringify(config));
        setInitialAdminData(JSON.stringify(adminData));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // --- Carregar loja da API (Fase 5): sobrescreve config com dados do backend; 404/erro mantém localStorage
    useEffect(() => {
        let cancelled = false;
        getMyStore()
            .then((res) => {
                if (cancelled) return;
                const next = apiStoreToConfig(res.data);
                setConfig(next);
                setInitialConfig(JSON.stringify(next));
            })
            .catch(() => {
                // 404 ou erro de rede: não alterar estado (mantém valor vindo do localStorage)
            })
            .finally(() => {
                if (!cancelled) setLoadingStore(false);
            });
        return () => { cancelled = true; };
    }, []);

    // --- Handlers Old (Config) ---
    const handleChange = (field, value) => {
        setConfig(prev => ({ ...prev, [field]: value }));
    };

    const handleHourChange = (day, field, value) => {
        setConfig(prev => ({
            ...prev,
            openingHours: {
                ...prev.openingHours,
                [day]: { ...prev.openingHours[day], [field]: value }
            }
        }));
    };

    const handleImageUpload = async (e, field) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!file.type?.startsWith('image/')) {
            toast.error('Selecione um arquivo de imagem (JPG, PNG, etc.).');
            return;
        }
        setIsCompressingImage(true);
        try {
            const dataUrl = await compressAndResizeImage(file, { maxSize: 800, quality: 0.82 });
            handleChange(field, dataUrl);
        } catch (err) {
            toast.error('Não foi possível processar a imagem. Tente outra.');
        } finally {
            setIsCompressingImage(false);
            if (field === 'coverImage' && coverInputRef.current) coverInputRef.current.value = '';
            if (field === 'avatarImage' && avatarInputRef.current) avatarInputRef.current.value = '';
        }
    };

    // --- Handlers New (Admin Data) ---
    const updateNestedData = (path, value) => {
        setAdminData(prev => {
            const newData = { ...prev };
            const keys = path.split('.');
            let current = newData;
            for (let i = 0; i < keys.length - 1; i++) {
                current = current[keys[i]];
            }
            current[keys[keys.length - 1]] = value;
            return newData;
        });
    };

    // --- Shared Save ---
    const isDirty = useMemo(() => {
        return (JSON.stringify(config) !== initialConfig) || (JSON.stringify(adminData) !== initialAdminData);
    }, [config, initialConfig, adminData, initialAdminData]);

    // --- Confirmar ao sair com alterações não salvas (Fase 7) ---
    useEffect(() => {
        const onBeforeUnload = (e) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', onBeforeUnload);
        return () => window.removeEventListener('beforeunload', onBeforeUnload);
    }, [isDirty]);

    const handleSave = async () => {
        const validation = validateConfig(config);
        if (!validation.valid) {
            toast.error(validation.message);
            return;
        }
        setLoading(true);
        const userKey = getUserKey();
        try {
            if (store?._id) {
                const payload = configToApiPayload(config);
                await updateStore(store._id, payload);
                setInitialConfig(JSON.stringify(config));
                refetch?.();
            } else {
                setInitialConfig(JSON.stringify(config));
            }

            localStorage.setItem(`brazukas_store_config${userKey}`, JSON.stringify(config));
            localStorage.setItem('activeUserStore', config.storeName);
            localStorage.setItem(`brazukas_store_admin${userKey}`, JSON.stringify(adminData));
            setInitialAdminData(JSON.stringify(adminData));

            toast.success(
                <div className="flex items-center gap-2">
                    <Check size={18} className="text-brand" />
                    <span className="font-bold">Alterações salvas com sucesso!</span>
                </div>
            );
        } catch (err) {
            const msg = err.response?.data?.message || err.message || 'Erro ao salvar. Tente novamente.';
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    // --- Component Render ---

    return (
        <div className="min-h-screen bg-[#0c0c0c] text-white font-sans pb-24">

            {/* Header / Navbar */}
            <nav className="fixed top-0 w-full z-50 bg-[#0c0c0c]/90 backdrop-blur-md border-b border-white/5 h-16 flex items-center justify-between px-6">
                <div className="flex items-center gap-4">
                    <Link
                        href="/store-dashboard"
                        className="p-2 hover:bg-white/5 rounded-xl text-gray-400 hover:text-white transition-colors"
                        onClick={(e) => {
                            if (isDirty) {
                                e.preventDefault();
                                if (window.confirm('Descartar alterações?')) setLocation('/store-dashboard');
                            }
                        }}
                    >
                        <ChevronLeft size={24} />
                    </Link>
                    <span className="font-black text-lg tracking-tight">Gerenciar Loja</span>
                </div>

                {/* Desktop Tabs */}
                <div className="hidden md:flex items-center gap-1 bg-[#161616] p-1 rounded-xl border border-white/5">
                    <TabButton id="dados" label="Dados da Loja" icon={Store} active={activeTab === 'dados'} onClick={() => setActiveTab('dados')} />
                    <TabButton id="atendimento" label="Atendimento" icon={MessageSquare} active={activeTab === 'atendimento'} onClick={() => setActiveTab('atendimento')} />
                    <TabButton id="configuracoes" label="Configurações" icon={Settings} active={activeTab === 'configuracoes'} onClick={() => setActiveTab('configuracoes')} />
                </div>

                <button
                    onClick={handleSave}
                    disabled={loading || !isDirty}
                    className={`px-6 py-2 rounded-xl font-bold text-sm flex items-center gap-2 transition-all 
                        ${isDirty
                            ? 'bg-brand text-black hover:brightness-110 active:scale-95 cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                            : 'bg-white/5 text-gray-500 cursor-default opacity-50'}`}
                >
                    {loading ? <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> : <Save size={18} />}
                    <span className="hidden sm:inline">Salvar</span>
                </button>
            </nav>

            {/* Mobile Tabs */}
            <div className="md:hidden fixed top-16 w-full z-40 bg-[#0c0c0c] border-b border-white/5 overflow-x-auto">
                <div className="flex items-center gap-4 px-6 py-3 min-w-max">
                    <TabButtonMobile label="Dados" active={activeTab === 'dados'} onClick={() => setActiveTab('dados')} />
                    <TabButtonMobile label="Atendimento" active={activeTab === 'atendimento'} onClick={() => setActiveTab('atendimento')} />
                    <TabButtonMobile label="Configurações" active={activeTab === 'configuracoes'} onClick={() => setActiveTab('configuracoes')} />
                </div>
            </div>

            {/* Main Content */}
            <div className="pt-32 md:pt-24 max-w-5xl mx-auto px-6">
                <AnimatePresence mode="wait">
                    <Motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        {activeTab === 'dados' && (
                            loadingStore ? (
                                <div className="flex flex-col items-center justify-center py-20 gap-3 text-white/70">
                                    <Loader2 className="w-10 h-10 animate-spin" aria-hidden />
                                    <span className="text-sm font-medium">Carregando dados da loja…</span>
                                </div>
                            ) : (
                                <DadosLojaTab
                                    config={config}
                                    handleChange={handleChange}
                                    handleHourChange={handleHourChange}
                                    handleImageUpload={handleImageUpload}
                                    coverInputRef={coverInputRef}
                                    avatarInputRef={avatarInputRef}
                                    isCompressingImage={isCompressingImage}
                                />
                            )
                        )}
                        {activeTab === 'atendimento' && (
                            <AtendimentoTab
                                data={adminData.atendimento}
                                update={updateNestedData}
                                activeSubTab={activeSubTab}
                                setActiveSubTab={setActiveSubTab}
                                openDrawer={() => setIsBlockDrawerOpen(true)}
                            />
                        )}
                        {activeTab === 'configuracoes' && (
                            <ConfiguracoesTab
                                data={adminData.configuracoes}
                                update={updateNestedData}
                                openMotoboyDrawer={() => setIsMotoboyDrawerOpen(true)}
                            />
                        )}
                    </Motion.div>
                </AnimatePresence>
            </div>

            {/* Drawers */}
            <Drawer
                isOpen={isBlockDrawerOpen}
                onClose={() => setIsBlockDrawerOpen(false)}
                title="Adicionar Bloqueio"
            >
                <AddBlockForm
                    onAdd={(item) => {
                        const newBlocked = [...adminData.atendimento.bloqueio.blocked, item];
                        updateNestedData('atendimento.bloqueio.blocked', newBlocked);
                        setIsBlockDrawerOpen(false);
                    }}
                />
            </Drawer>

            <Drawer
                isOpen={isMotoboyDrawerOpen}
                onClose={() => setIsMotoboyDrawerOpen(false)}
                title="Adicionar Motoboy"
            >
                <AddMotoboyForm
                    onAdd={(item) => {
                        const newPartners = [...adminData.configuracoes.motoboys.partners, item];
                        updateNestedData('configuracoes.motoboys.partners', newPartners);
                        setIsMotoboyDrawerOpen(false);
                    }}
                />
            </Drawer>
        </div>
    );
};

// --- Sub-Components ---

const DadosLojaTab = ({ config, handleChange, handleHourChange, handleImageUpload, coverInputRef, avatarInputRef, isCompressingImage }) => (
    <div className="space-y-10 animate-in fade-in duration-500">
        {/* Visual Header Input */}
        <div className="relative h-48 md:h-64 w-full group overflow-hidden rounded-3xl border border-white/10">
            {config.coverImage ? (
                <img src={config.coverImage} alt="Capa" className="w-full h-full object-cover" />
            ) : (
                <div className="w-full h-full bg-linear-to-r from-gray-900 via-[#161616] to-gray-900 flex items-center justify-center">
                    <Store className="text-white/5 w-24 h-24" />
                </div>
            )}
            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                    type="button"
                    onClick={() => !isCompressingImage && coverInputRef.current?.click()}
                    disabled={isCompressingImage}
                    className="bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-black/80 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isCompressingImage ? (
                        <><Loader2 size={16} className="animate-spin" /> Comprimindo…</>
                    ) : (
                        <><Camera size={16} /> Alterar Capa</>
                    )}
                </button>
                <input
                    type="file"
                    ref={coverInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'coverImage')}
                />
            </div>
            {/* Avatar Overlapping */}
            <div className="absolute -bottom-10 left-6 md:left-10 group z-20">
                <div className="w-32 h-32 rounded-full border-4 border-[#0c0c0c] bg-[#1a1a1a] flex items-center justify-center overflow-hidden relative shadow-2xl">
                    {config.avatarImage ? (
                        <img src={config.avatarImage} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-4xl font-black text-brand">{config.storeName ? config.storeName.substring(0, 2).toUpperCase() : 'LO'}</span>
                    )}
                    <div
                        onClick={() => !isCompressingImage && avatarInputRef.current?.click()}
                        className={`absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center ${isCompressingImage ? 'pointer-events-none' : 'cursor-pointer'}`}
                    >
                        {isCompressingImage ? (
                            <Loader2 size={24} className="text-white animate-spin" />
                        ) : (
                            <Camera size={24} className="text-white" />
                        )}
                    </div>
                    <input
                        type="file"
                        ref={avatarInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, 'avatarImage')}
                    />
                </div>
            </div>
        </div>

        <div className="pt-8 space-y-12">
            {/* Identidade */}
            <section>
                <SectionTitle icon={<Store />} title="Identidade da Loja" subtitle="Informações básicas visualizadas pelo cliente" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    <div className="space-y-4 md:col-span-2">
                        <Input
                            label="Nome da Loja"
                            value={config.storeName}
                            onChange={e => handleChange('storeName', e.target.value)}
                            placeholder="Ex: Brazukas Burger"
                        />
                        <Input
                            label="Endereço Completo"
                            value={config.address}
                            onChange={e => handleChange('address', e.target.value)}
                            placeholder="Rua das Acácias, 123 - Centro"
                        />
                        <div className="grid grid-cols-2 gap-4">
                            <Input
                                label="E-mail de Contato"
                                value={config.email}
                                onChange={e => handleChange('email', e.target.value)}
                                placeholder="contato@loja.com"
                            />
                            <Input
                                label="Telefone / WhatsApp"
                                value={config.phone}
                                onChange={e => handleChange('phone', e.target.value)}
                                placeholder="(00) 00000-0000"
                            />
                        </div>
                        <Input
                            label="RUC / CNPJ"
                            value={config.ruc}
                            onChange={e => handleChange('ruc', e.target.value)}
                            placeholder="00.000.000/0001-00"
                        />
                    </div>
                    <div className="space-y-4 md:col-span-2">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Descrição / Bio</label>
                        <textarea
                            rows={3}
                            value={config.description}
                            onChange={e => handleChange('description', e.target.value)}
                            className="w-full bg-[#161616] border border-white/10 rounded-2xl p-4 text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all resize-none placeholder:text-gray-700 font-medium text-white"
                            placeholder="Conte um pouco sobre sua história..."
                        />
                    </div>
                    <div className="space-y-4">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Categoria Principal</label>
                        <div className="relative">
                            <select
                                value={config.category}
                                onChange={e => handleChange('category', e.target.value)}
                                className="w-full bg-[#161616] border border-white/10 rounded-2xl p-4 text-sm focus:outline-none focus:border-brand/50 appearance-none text-gray-300 font-medium cursor-pointer"
                            >
                                {STORE_CATEGORIES_API.map((cat) => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">▼</div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="w-full h-px bg-white/5" />

            {/* Operacional */}
            <section>
                <SectionTitle icon={<Truck />} title="Regras Operacionais" subtitle="Taxas e tempos de entrega" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
                    <Input
                        label="Taxa de Entrega (R$)"
                        type="number"
                        icon={<DollarSign size={14} />}
                        value={config.deliveryFee}
                        onChange={e => handleChange('deliveryFee', e.target.value)}
                    />
                    <Input
                        label="Pedido Mínimo (R$)"
                        type="number"
                        icon={<ShoppingBag size={14} />}
                        value={config.minOrder}
                        onChange={e => handleChange('minOrder', e.target.value)}
                    />
                    <Input
                        label="Tempo Mín (min)"
                        type="number"
                        icon={<Clock size={14} />}
                        value={config.minTime}
                        onChange={e => handleChange('minTime', e.target.value)}
                    />
                    <Input
                        label="Tempo Máx (min)"
                        type="number"
                        icon={<Clock size={14} />}
                        value={config.maxTime}
                        onChange={e => handleChange('maxTime', e.target.value)}
                    />
                </div>
            </section>

            <div className="w-full h-px bg-white/5" />

            {/* Horários */}
            <section>
                <SectionTitle icon={<Clock />} title="Horários de Funcionamento" subtitle="Gerencie quando sua loja está aberta" />
                <div className="bg-[#161616] border border-white/5 rounded-3xl p-6 mt-6 space-y-4">
                    {DAYS_OF_WEEK.map(({ key, label }) => (
                        <div key={key} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 hover:bg-white/5 rounded-2xl transition-colors group">
                            <div className="flex items-center gap-4 min-w-[150px]">
                                <Toggle
                                    checked={config.openingHours[key].open}
                                    onChange={() => handleHourChange(key, 'open', !config.openingHours[key].open)}
                                />
                                <span className={`font-bold text-sm ${config.openingHours[key].open ? 'text-white' : 'text-gray-600'}`}>
                                    {label}
                                </span>
                            </div>
                            <div className={`flex items-center gap-2 transition-opacity duration-300 ${config.openingHours[key].open ? 'opacity-100' : 'opacity-30 pointer-events-none'}`}>
                                <div className="bg-[#0c0c0c] border border-white/10 rounded-xl px-3 py-2 flex items-center gap-2">
                                    <input
                                        type="time"
                                        value={config.openingHours[key].start}
                                        onChange={(e) => handleHourChange(key, 'start', e.target.value)}
                                        className="bg-transparent focus:outline-none text-sm font-mono text-gray-300"
                                    />
                                </div>
                                <span className="text-gray-600 font-bold">-</span>
                                <div className="bg-[#0c0c0c] border border-white/10 rounded-xl px-3 py-2 flex items-center gap-2">
                                    <input
                                        type="time"
                                        value={config.openingHours[key].end}
                                        onChange={(e) => handleHourChange(key, 'end', e.target.value)}
                                        className="bg-transparent focus:outline-none text-sm font-mono text-gray-300"
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    </div>
);

const AtendimentoTab = ({ data, update, activeSubTab, setActiveSubTab, openDrawer }) => (
    <div>
        <div className="flex gap-2 pb-6 border-b border-white/5 mb-6 overflow-x-auto">
            <SubTabButton label="Informações" active={activeSubTab === 'informacoes'} onClick={() => setActiveSubTab('informacoes')} />
            <SubTabButton label="Recuperação" active={activeSubTab === 'recuperacao'} onClick={() => setActiveSubTab('recuperacao')} />
            <SubTabButton label="Bloqueio" active={activeSubTab === 'bloqueio'} onClick={() => setActiveSubTab('bloqueio')} />
        </div>

        {activeSubTab === 'informacoes' && (
            <div className="space-y-6 max-w-2xl animate-in fade-in slide-in-from-left-4 duration-300">
                <Input label="WhatsApp" icon={<MessageSquare size={16} />} value={data.informacoes.whatsapp} onChange={e => update('atendimento.informacoes.whatsapp', e.target.value)} />
                <Input label="Telefone Suporte" icon={<User size={16} />} value={data.informacoes.supportPhone} onChange={e => update('atendimento.informacoes.supportPhone', e.target.value)} />
                <Input label="Instagram" icon={<Store size={16} />} value={data.informacoes.instagram} onChange={e => update('atendimento.informacoes.instagram', e.target.value)} />
                <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-400">Mensagem Padrão (Saudação)</label>
                    <textarea
                        className="w-full bg-[#161616] border border-white/10 rounded-xl p-3 text-sm text-white focus:border-brand/50 focus:outline-none"
                        value={data.informacoes.defaultMessage}
                        onChange={e => update('atendimento.informacoes.defaultMessage', e.target.value)}
                    />
                </div>
            </div>
        )}

        {activeSubTab === 'recuperacao' && (
            <div className="space-y-8 max-w-3xl animate-in fade-in slide-in-from-left-4 duration-300">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-bold">Recuperação Automática</h3>
                        <p className="text-sm text-gray-400">Mensagens para clientes que somem.</p>
                    </div>
                    <Toggle checked={data.recuperacaoConversas.enabled} onChange={v => update('atendimento.recuperacaoConversas.enabled', v)} />
                </div>
                {data.recuperacaoConversas.enabled && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/5">
                        <Input label="Minutos Inativo" type="number" value={data.recuperacaoConversas.rules.afterMinutesInactive} onChange={e => update('atendimento.recuperacaoConversas.rules.afterMinutesInactive', e.target.value)} />
                        <Input label="Max Usos/Cliente" type="number" value={data.recuperacaoConversas.rules.maxUsesPerClient} onChange={e => update('atendimento.recuperacaoConversas.rules.maxUsesPerClient', e.target.value)} />
                        <div className="col-span-full bg-white/5 p-4 rounded-xl space-y-4">
                            <div className="flex justify-between">
                                <span className="font-bold flex gap-2"><CreditCard size={18} /> Cupom</span>
                                <Toggle checked={data.recuperacaoConversas.coupon.active} onChange={v => update('atendimento.recuperacaoConversas.coupon.active', v)} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <Input label="Código" value={data.recuperacaoConversas.coupon.code} onChange={e => update('atendimento.recuperacaoConversas.coupon.code', e.target.value.toUpperCase())} />
                                <Input label="Valor" type="number" value={data.recuperacaoConversas.coupon.value} onChange={e => update('atendimento.recuperacaoConversas.coupon.value', e.target.value)} />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        )}

        {activeSubTab === 'bloqueio' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-300">
                <div className="flex justify-between items-center">
                    <h3 className="font-bold">Lista de Bloqueio</h3>
                    <button onClick={openDrawer} className="flex gap-2 items-center bg-white/5 hover:bg-white/10 px-3 py-2 rounded-lg text-xs font-bold transition-colors">
                        <Plus size={14} /> Adicionar
                    </button>
                </div>
                {data.bloqueio.blocked.length === 0 ? (
                    <div className="text-center py-12 text-gray-500 border border-dashed border-white/5 rounded-2xl">
                        <Ban className="mx-auto w-8 h-8 opacity-50 mb-2" />
                        <p>Nenhum cliente bloqueado.</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {data.bloqueio.blocked.map((item, i) => (
                            <div key={i} className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/5">
                                <div>
                                    <p className="font-bold">{item.name}</p>
                                    <p className="text-xs text-gray-400">{item.phone} • {item.reason}</p>
                                </div>
                                <button
                                    onClick={() => update('atendimento.bloqueio.blocked', data.bloqueio.blocked.filter((_, idx) => idx !== i))}
                                    className="text-red-400 hover:bg-red-500/10 p-2 rounded-lg"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        )}
    </div>
);

const ConfiguracoesTab = ({ data, update, openMotoboyDrawer }) => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">

        {/* Produtos Agendados */}
        <SectionCard title="Pedidos Agendados" icon={Clock}>
            <div className="flex justify-between mb-4">
                <span className="text-gray-400 text-sm">Permitir agendamento?</span>
                <Toggle checked={data.produtosAgendados.enabled} onChange={v => update('configuracoes.produtosAgendados.enabled', v)} />
            </div>
            {data.produtosAgendados.enabled && (
                <div className="space-y-4">
                    <div className="flex justify-between p-3 bg-white/5 rounded-lg">
                        <span className="text-sm">Mesmo fechado?</span>
                        <Toggle checked={data.produtosAgendados.allowWhenClosed} onChange={v => update('configuracoes.produtosAgendados.allowWhenClosed', v)} />
                    </div>
                    <Input label="Dias Futuros" type="number" value={data.produtosAgendados.maxDaysAhead} onChange={e => update('configuracoes.produtosAgendados.maxDaysAhead', parseInt(e.target.value))} />
                    <div className="flex flex-wrap gap-2">
                        {data.produtosAgendados.timeSlots.map((slot, i) => (
                            <div key={i} className="bg-brand/10 text-brand text-xs px-2 py-1 rounded flex items-center gap-1">
                                {slot}
                                <button onClick={() => update('configuracoes.produtosAgendados.timeSlots', data.produtosAgendados.timeSlots.filter((_, idx) => idx !== i))}><X size={12} /></button>
                            </div>
                        ))}
                        <button
                            onClick={() => {
                                const t = prompt("Horário HH:MM", "12:00");
                                if (t) update('configuracoes.produtosAgendados.timeSlots', [...data.produtosAgendados.timeSlots, t]);
                            }}
                            className="bg-white/5 px-2 py-1 rounded text-xs text-gray-400 hover:text-white"
                        >+ Add</button>
                    </div>
                </div>
            )}
        </SectionCard>

        {/* Pagamento */}
        <SectionCard title="Pagamento" icon={CreditCard}>
            <div className="p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-xl flex items-center gap-4">
                <RefreshCcw className="text-yellow-500 animate-spin-slow" />
                <div>
                    <p className="text-yellow-500 font-bold text-sm">Em Desenvolvimento</p>
                    <p className="text-xs text-gray-400">Integração em breve.</p>
                </div>
            </div>
        </SectionCard>

        {/* Motoboys */}
        <SectionCard title="Motoboys" icon={Truck}>
            <div className="flex justify-between mb-4">
                <span className="text-gray-400 text-sm">Parceiros de entrega</span>
                <button onClick={openMotoboyDrawer} className="text-brand text-xs font-bold hover:underline">+ Novo</button>
            </div>
            <div className="space-y-2">
                {data.motoboys.partners.map((p, i) => (
                    <div key={i} className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                        <div>
                            <p className="font-bold text-sm">{p.name}</p>
                            <p className="text-xs text-gray-500">{p.phone}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Toggle checked={p.active} onChange={v => {
                                const n = [...data.motoboys.partners];
                                n[i].active = v;
                                update('configuracoes.motoboys.partners', n);
                            }} />
                            <button onClick={() => update('configuracoes.motoboys.partners', data.motoboys.partners.filter((_, idx) => idx !== i))} className="text-gray-500 hover:text-red-400"><Trash2 size={14} /></button>
                        </div>
                    </div>
                ))}
                {data.motoboys.partners.length === 0 && <p className="text-xs text-center text-gray-600">Nenhum parceiro.</p>}
            </div>
        </SectionCard>

        {/* Status Entrega */}
        <SectionCard title="Status de Entrega" icon={Check}>
            <div className="flex justify-between mb-4">
                <span className="text-gray-400 text-sm">Exibir etapas?</span>
                <Toggle checked={data.statusEntrega.enabled} onChange={v => update('configuracoes.statusEntrega.enabled', v)} />
            </div>
            {data.statusEntrega.enabled && (
                <div className="space-y-2">
                    <div className="flex justify-between items-center p-2 bg-white/5 rounded">
                        <span className="text-xs">Cliente confirma?</span>
                        <Toggle checked={data.statusEntrega.confirmDelivery.clientCanConfirm} onChange={v => update('configuracoes.statusEntrega.confirmDelivery.clientCanConfirm', v)} />
                    </div>
                    <div className="flex justify-between items-center p-2 bg-white/5 rounded">
                        <span className="text-xs">Motoboy confirma?</span>
                        <Toggle checked={data.statusEntrega.confirmDelivery.courierCanConfirm} onChange={v => update('configuracoes.statusEntrega.confirmDelivery.courierCanConfirm', v)} />
                    </div>
                </div>
            )}
        </SectionCard>

    </div>
);


// --- Generic UI Helpers ---

const TabButton = ({ active, label, icon, onClick }) => {
    const Icon = icon;
    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${active
                ? 'bg-brand text-black shadow-lg shadow-brand/20'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
        >
            <Icon size={16} />
            {label}
        </button>
    );
};

const TabButtonMobile = ({ active, label, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${active
            ? 'bg-brand text-black'
            : 'bg-white/5 text-gray-400'
            }`}
    >
        {label}
    </button>
);

const SubTabButton = ({ active, label, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${active
            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/50'
            : 'text-gray-400 border border-transparent hover:bg-white/5'
            }`}
    >
        {label}
    </button>
);

const SectionTitle = ({ icon, title, subtitle }) => (
    <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-brand/10 flex items-center justify-center text-brand shrink-0">
            {icon}
        </div>
        <div>
            <h3 className="text-lg font-bold leading-tight">{title}</h3>
            <p className="text-sm text-gray-500">{subtitle}</p>
        </div>
    </div>
);

const SectionCard = ({ title, icon, children }) => {
    const Icon = icon;
    return (
        <div className="bg-[#161616] border border-white/5 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-white/5 rounded-lg t
                ext-emerald-500"><Icon size={16} /></div>
                <h3 className="font-bold text-lg">{title}</h3>
            </div>
            {children}
        </div>
    );
};

const Input = ({ label, icon, ...props }) => (
    <div className="space-y-2 w-full">
        {label && <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">{label}</label>}
        <div className="relative group">
            {icon && (
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-brand transition-colors">
                    {icon}
                </div>
            )}
            <input
                {...props}
                className={`w-full bg-[#161616] border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/50 transition-all placeholder:text-gray-700 font-medium text-white ${icon ? 'pl-11' : ''}`}
            />
        </div>
    </div>
);

const Toggle = ({ checked, onChange }) => (
    <button
        onClick={() => onChange(!checked)}
        className={`w-10 h-6 rounded-full p-1 transition-colors duration-300 relative ${checked ? 'bg-brand' : 'bg-gray-800'}`}
    >
        <Motion.div
            layout
            className="w-4 h-4 bg-white rounded-full shadow-md"
            animate={{ x: checked ? 16 : 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
    </button>
);

const Drawer = ({ isOpen, onClose, title, children }) => (
    <AnimatePresence>
        {isOpen && (
            <>
                <Motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-60"
                />
                <Motion.div
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="fixed inset-y-0 right-0 w-full max-w-sm bg-[#161616] border-l border-white/10 shadow-2xl z-70 p-6 flex flex-col"
                >
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-xl font-bold text-white">{title}</h2>
                        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                            <X size={20} />
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {children}
                    </div>
                </Motion.div>
            </>
        )}
    </AnimatePresence>
);

const AddBlockForm = ({ onAdd }) => {
    const [form, setForm] = useState({ name: '', phone: '', reason: '' });
    const handleSubmit = () => {
        if (!form.name || !form.phone) return toast.error("Preencha campos!");
        onAdd({ ...form, id: Date.now().toString() });
        setForm({ name: '', phone: '', reason: '' });
    };
    return (
        <div className="space-y-4">
            <Input label="Nome" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <Input label="Telefone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <textarea className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-sm text-white" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} placeholder="Motivo" />
            <button onClick={handleSubmit} className="w-full bg-red-500/20 text-red-500 py-3 rounded-xl font-bold hover:bg-red-500 hover:text-white transition-all">Bloquear</button>
        </div>
    );
};

const AddMotoboyForm = ({ onAdd }) => {
    const [form, setForm] = useState({ name: '', phone: '', active: true });
    const handleSubmit = () => {
        if (!form.name || !form.phone) return toast.error("Preencha campos!");
        onAdd({ ...form, id: Date.now().toString() });
        setForm({ name: '', phone: '', active: true });
    };
    return (
        <div className="space-y-4">
            <Input label="Nome" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <Input label="Telefone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <div className="flex justify-between bg-white/5 p-3 rounded-lg"><span className="text-sm">Ativo</span><Toggle checked={form.active} onChange={v => setForm({ ...form, active: v })} /></div>
            <button onClick={handleSubmit} className="w-full bg-emerald-500 text-black py-3 rounded-xl font-bold hover:bg-emerald-400 transition-all">Salvar</button>
        </div>
    );
};

export default StoreSettings;
