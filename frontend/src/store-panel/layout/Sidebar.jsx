import React from "react";
import { Link, useLocation } from "wouter";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Receipt,
  ShoppingBag,
  BarChart3,
  Settings,
  ChevronRight,
  X,
} from "lucide-react";

const Logo = () => (
  <div className="flex items-center gap-2 mb-12">
    <div className="w-8 h-8 bg-brand rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.3)] shrink-0">
      <ShoppingBag className="w-5 h-5 text-white" />
    </div>
    <span className="text-2xl font-black tracking-tighter uppercase italic text-white inline-flex items-baseline">
      BRAZUKAS
      <p className="text-brand ml-0.5">P</p>
    </span>
  </div>
);

const SidebarLink = ({ icon, label, to = "#", onClick, disabled = false, title }) => {
  const [pathname] = useLocation();
  const path = (pathname || "").replace(/\/$/, "") || "/";
  const toNormalized = (to || "").replace(/\/$/, "") || "/";
  const active = !disabled && path === toNormalized;

  if (disabled) {
    return (
      <span
        title={title}
        className="w-full flex items-center gap-3 pl-4 pr-4 py-3.5 rounded-2xl text-sm text-gray-600 cursor-not-allowed opacity-50"
      >
        <span className="shrink-0 [&>svg]:w-5 [&>svg]:h-5">{icon}</span>
        <span className="flex-1">{label}</span>
      </span>
    );
  }

  return (
    <Link
      href={to}
      onClick={onClick}
      className={`w-full flex items-center gap-3 pl-4 pr-4 py-3.5 rounded-2xl text-sm transition-all group ${
        active
          ? "bg-brand text-white font-bold shadow-lg shadow-brand/20"
          : "text-white font-normal hover:bg-white/5"
      }`}
    >
      <span className="shrink-0 text-white [&>svg]:w-5 [&>svg]:h-5">
        {icon}
      </span>
      <span className="flex-1">{label}</span>
      {active && (
        <ChevronRight className="w-4 h-4 shrink-0 text-white" />
      )}
    </Link>
  );
};

const SidebarLinks = ({ initials, userName, storeName, onLinkClick }) => (
  <>
    <div className="space-y-1">
      <SidebarLink
        to="/store-dashboard"
        icon={<LayoutDashboard size={20} />}
        label="Visão Geral"
        onClick={onLinkClick}
      />
      <SidebarLink
        to="/store/manager"
        icon={<UtensilsCrossed size={20} />}
        label="Cardápio & Loja"
        onClick={onLinkClick}
      />
      <SidebarLink
        to="/pdv"
        icon={<Receipt size={20} />}
        label="PDV (Caixa)"
        onClick={onLinkClick}
      />
      <SidebarLink
        to="/pedidos"
        icon={<ShoppingBag size={20} />}
        label="Pedidos"
        onClick={onLinkClick}
      />
      <SidebarLink
        to="/financeiro"
        icon={<BarChart3 size={20} />}
        label="Financeiro"
        onClick={onLinkClick}
      />
      <SidebarLink
        to="/store/settings"
        icon={<Settings size={20} />}
        label="Configurações"
        onClick={onLinkClick}
      />
    </div>

    <div className="mt-auto pt-6 border-t border-white/5">
      <div className="flex items-center gap-3 p-3 bg-[#161616] rounded-2xl">
        <div className="w-10 h-10 rounded-full bg-brand flex items-center justify-center font-bold text-white uppercase shrink-0 text-lg">
          {initials}
        </div>
        <div className="overflow-hidden min-w-0">
          <p className="text-sm font-bold truncate text-white">{userName}</p>
          <p className="text-[10px] text-brand font-semibold uppercase tracking-widest truncate mt-0.5">
            SUA LOJA
          </p>
        </div>
      </div>
    </div>
  </>
);

const Sidebar = ({ isMobileOpen, setIsMobileOpen, storeName, userName: userNameProp }) => {
  const userName = userNameProp || "Painel da Loja";

  const initials = userNameProp
    ? userNameProp.substring(0, 1).toUpperCase()
    : storeName
      ? storeName.substring(0, 1).toUpperCase()
      : "L";

  return (
    <>
      {/* Sidebar Desktop - fundo escuro distinto do conteúdo */}
      <aside className="w-64 border-r border-white/5 bg-[#0a0a0a] hidden lg:flex flex-col p-6 fixed h-full z-40">
        <Logo />
        <nav className="flex-1 flex flex-col">
          <SidebarLinks
            initials={initials}
            userName={userName}
            storeName={storeName}
          />
        </nav>
      </aside>

      {/* Sidebar Mobile */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-60 lg:hidden"
            />
            <Motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-[#0a0a0a] border-r border-white/5 p-6 z-70 lg:hidden flex flex-col"
            >
              <div className="flex items-center justify-between mb-12">
                <Logo />
                <button
                  onClick={() => setIsMobileOpen(false)}
                  className="p-2 text-gray-500 hover:text-white"
                >
                  <X size={24} />
                </button>
              </div>
              <nav className="flex-1 flex flex-col">
                <SidebarLinks
                  initials={initials}
                  userName={userName}
                  storeName={storeName}
                  onLinkClick={() => setIsMobileOpen(false)}
                />
              </nav>
            </Motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
