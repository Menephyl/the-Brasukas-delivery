import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import {
  MapPin,
  Search,
  ShoppingBag,
  Bell,
  Moon,
  Sun,
  Menu,
  X,
  User,
  LogOut,
  ChevronDown,
  Package,
  UserCircle,
} from "lucide-react";
import { Link } from "wouter";
import AuthModal from "./AuthModal";
import NotificationDropdown from "./NotificationDropdown";
import { getRoleLabel } from "../utils/roleLabels";
import CartSidebar from "./CartSidebar";
import { useDevModal } from "../context/useDevModal";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";
import useCartStore from "../store/cartStore";
import useSocket from "../hooks/useSocket";

export default function Header() {
  const { openDevModal } = useDevModal();
  const { user, approvalStatus, loading: authLoading, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) return savedTheme === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useSocket(user?._id);

  const { cartCount, fetchCart, openCart, closeCart } = useCartStore();

  // Novo estado para notificações
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notifications, setNotifications] = useState([]);

  // Função para carregar notificações (adicione isso aqui!)
  const loadNotifications = async () => {
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data.notifications || []);
      setUnreadNotifications(res.data.unreadCount || 0);
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        console.error("Erro ao carregar notificações:", err);
      }
      setUnreadNotifications(0);
    }
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]); // só roda quando darkMode mudar

  // Carrega notificações quando logado (usuário vem do AuthContext)
  useEffect(() => {
    if (user) {
      loadNotifications();
    } else {
      setUnreadNotifications(0);
    }
  }, [user]);

  // Recarrega notificações quando dropdown abre
  useEffect(() => {
    if (isNotificationOpen && user) {
      loadNotifications();
    }
  }, [isNotificationOpen, user]);

  useEffect(() => {
    const handleNewNotification = (event) => {
      const notification = event.detail;

      // Incrementa contador (badge aparece/pisca)
      setUnreadNotifications((prev) => prev + 1);

      // Força piscada no badge
      const badge = document.querySelector(".notification-badge");
      if (badge) {
        badge.classList.add("animate-pulse-twice");
        setTimeout(() => badge.classList.remove("animate-pulse-twice"), 2000);
      }
    };

    window.addEventListener("newNotification", handleNewNotification);

    return () => {
      window.removeEventListener("newNotification", handleNewNotification);
    };
  }, []);

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const newMode = !prev;
      if (newMode) {
        document.documentElement.classList.add("dark");
        localStorage.setItem("theme", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        localStorage.setItem("theme", "light");
      }
      return newMode;
    });
  };

  const handleLogout = () => {
    logout();
    setUnreadNotifications(0);
    toast.success("Sessão encerrada.");
  };

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-[#161616] border-b border-gray-100 dark:border-white/5 shadow-sm transition-colors duration-200">
      <div className="container mx-auto px-4 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo & Location */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 group">
            <img
              src="/favicon.png"
              alt="Brazukas Delivery Logo"
              className="w-10 h-10 object-contain group-hover:scale-110 transition-transform"
            />
            <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white hidden sm:block">
              Brazukas<span className="text-green-600">Delivery</span>
            </span>
          </Link>

          <div
            onClick={() => openDevModal("Localização")}
            className="hidden md:flex items-center gap-2 text-sm bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-3 py-1.5 rounded-full font-medium cursor-pointer hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors"
          >
            <MapPin className="w-4 h-4" />
            <span>Ciudad del Este</span>
          </div>
        </div>

        {/* Search Bar - Desktop */}
        <div className="hidden lg:flex flex-1 max-w-xl mx-8 relative">
          <input
            type="text"
            onKeyDown={(e) => {
              if (e.key === "Enter") openDevModal("Busca");
            }}
            placeholder="Buscar locales..."
            className="w-full bg-gray-100 dark:bg-gray-800 border-none rounded-full py-2.5 pl-4 pr-12 text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:bg-white dark:focus:bg-gray-900 transition-all"
          />
          <button
            onClick={() => openDevModal("Busca")}
            className="absolute right-1 top-1 p-1.5 bg-green-500 text-white rounded-full hover:bg-green-600 transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-3">
            {/* Notificações */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsNotificationOpen(!isNotificationOpen);
                  if (!isNotificationOpen) loadNotifications(); // recarrega ao abrir
                }}
                className={`p-2 rounded-full transition-all ${isNotificationOpen ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400" : "text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"}`}
              >
                <Bell className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <span className="notification-badge absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-gray-900 animate-pulse"></span>
                )}
              </button>

              {isNotificationOpen && (
                <NotificationDropdown
                  isOpen={isNotificationOpen}
                  onClose={() => setIsNotificationOpen(false)}
                  notifications={notifications}
                  unreadCount={unreadNotifications}
                  onRefresh={loadNotifications} // para recarregar após marcar lida
                />
              )}
            </div>

            {/* Carrinho */}
            <button
              onClick={() => useCartStore.getState().openCart()}
              className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors relative"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-green-600 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Toggle Dark Mode */}
            <button
              onClick={toggleDarkMode}
              className="p-2 text-gray-500 dark:text-yellow-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
            >
              {darkMode ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserDropdownOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-full pl-1 pr-3 py-1.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors border border-transparent focus:ring-2 focus:ring-green-500"
                >
                  <span className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center text-sm font-bold">
                    {(user.name || "U").trim().charAt(0).toUpperCase()}
                  </span>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 max-w-[100px] truncate">
                    {user.name.split(" ")[0]}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-gray-500 dark:text-gray-400 transition-transform ${isUserDropdownOpen ? "rotate-180" : ""}`} />
                </button>
                {isUserDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      aria-hidden="true"
                      onClick={() => setIsUserDropdownOpen(false)}
                    />
                    <div className="absolute right-0 top-full mt-2 w-56 py-2 bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-100 dark:border-white/10 z-50">
                      <div className="px-4 py-2 border-b border-gray-100 dark:border-white/5">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
                        <span className={`inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${approvalStatus?.pending ? "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400" : "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400"}`}>
                          {approvalStatus?.pending ? "Solicitação em análise" : getRoleLabel(user.role)}
                        </span>
                      </div>
                      <Link href="/my-orders">
                        <span
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                        >
                          <Package className="w-4 h-4" />
                          Meus pedidos
                        </span>
                      </Link>
                      <Link href="/minha-conta">
                        <span
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                        >
                          <UserCircle className="w-4 h-4" />
                          Minha conta
                        </span>
                      </Link>
                      {user.role === "admin" && (
                        <Link href="/admin/approvals">
                          <span onClick={() => setIsUserDropdownOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                            Aprovações
                          </span>
                        </Link>
                      )}
                      {user.role === "store_owner" && !approvalStatus?.pending && (
                        <Link href="/store-dashboard">
                          <span onClick={() => setIsUserDropdownOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                            Painel da loja
                          </span>
                        </Link>
                      )}
                      {user.role === "delivery_person" && !approvalStatus?.pending && (
                        <Link href="/entregador">
                          <span onClick={() => setIsUserDropdownOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                            Área do entregador
                          </span>
                        </Link>
                      )}
                      <div className="border-t border-gray-100 dark:border-white/5 my-2" />
                      <button
                        onClick={() => {
                          setIsUserDropdownOpen(false);
                          handleLogout();
                        }}
                        className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <LogOut className="w-4 h-4" />
                        Sair
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-green-700 transition-all shadow-md hover:shadow-lg"
              >
                <User className="w-4 h-4" />
                Entrar
              </button>
            )}
          </div>
        </div>

        {/* Mobile Actions & Menu Button */}
        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={() => useCartStore.getState().openCart()}
            className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors relative"
          >
            <ShoppingBag className="w-6 h-6" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 bg-green-600 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          {user ? (
            <button
              onClick={handleLogout}
              className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
            >
              <LogOut className="w-6 h-6" />
            </button>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
            >
              <User className="w-6 h-6" />
            </button>
          )}

          <button
            className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Modals & Overlays */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
      <CartSidebar />

      {/* Mobile Menu Dropdown */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-gray-100 dark:border-white/5 bg-white dark:bg-[#161616] p-4 space-y-4 shadow-lg absolute w-full top-16 left-0 animate-in slide-in-from-top-2 z-50">
          <div
            onClick={() => openDevModal("Localização")}
            className="flex items-center gap-2 text-sm bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-3 py-2 rounded-lg font-medium w-fit mb-4 cursor-pointer"
          >
            <MapPin className="w-4 h-4" />
            <span>Ciudad del Este</span>
          </div>

          <input
            type="text"
            onKeyDown={(e) => {
              if (e.key === "Enter") openDevModal("Busca");
            }}
            placeholder="Buscar locales..."
            className="w-full bg-gray-100 dark:bg-gray-800 border-none rounded-lg py-3 px-4 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 mb-4"
          />

          <div className="flex items-center justify-between pt-2">
            <div className="flex gap-2 text-gray-500 dark:text-gray-400">
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  setIsNotificationOpen(true);
                }}
                className="p-2 bg-gray-50 dark:bg-gray-800 rounded-full relative"
              >
                <Bell className="w-5 h-5" />
                {/* {hasNewNotifications && (
                  <span className="notification-badge absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                )} */}
              </button>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 bg-gray-50 dark:bg-gray-800 rounded-full"
              >
                {darkMode ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )}
              </button>
            </div>

            {/* Mobile: condicional Entrar / Sair */}
            {user ? (
              <div className="flex flex-col gap-4">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {user.name.split(" ")[0]} · {approvalStatus?.pending ? "Solicitação em análise" : getRoleLabel(user.role)}
                </p>
                <Link href="/my-orders">
                  <button
                    onClick={() => setIsMenuOpen(false)}
                    className="text-md font-medium text-gray-700 dark:text-gray-300 hover:text-green-600"
                  >
                    Meus Pedidos
                  </button>
                </Link>
                <Link href="/minha-conta">
                  <button
                    onClick={() => setIsMenuOpen(false)}
                    className="text-md font-medium text-gray-700 dark:text-gray-300 hover:text-green-600"
                  >
                    Minha conta
                  </button>
                </Link>
                {user.role === "admin" && (
                  <Link href="/admin/approvals">
                    <button
                      onClick={() => setIsMenuOpen(false)}
                      className="text-md font-medium text-gray-700 dark:text-gray-300 hover:text-green-600"
                    >
                      Aprovações
                    </button>
                  </Link>
                )}
                {user.role === "store_owner" && !approvalStatus?.pending && (
                  <Link href="/store-dashboard">
                    <button
                      onClick={() => setIsMenuOpen(false)}
                      className="text-md font-medium text-gray-700 dark:text-gray-300 hover:text-green-600"
                    >
                      Painel da loja
                    </button>
                  </Link>
                )}
                {user.role === "delivery_person" && !approvalStatus?.pending && (
                  <Link href="/entregador">
                    <button
                      onClick={() => setIsMenuOpen(false)}
                      className="text-md font-medium text-gray-700 dark:text-gray-300 hover:text-green-600"
                    >
                      Área do entregador
                    </button>
                  </Link>
                )}
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    handleLogout();
                  }}
                  className="flex items-center gap-2 bg-red-600 text-white px-6 py-2 rounded-full text-sm font-semibold"
                >
                  <LogOut className="w-4 h-4" />
                  Sair
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  setIsAuthModalOpen(true);
                }}
                className="flex items-center gap-2 bg-green-600 text-white px-6 py-2 rounded-full text-sm font-semibold"
              >
                Entrar
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
