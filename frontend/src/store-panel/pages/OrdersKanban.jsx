import React, { useState, useMemo, useEffect } from "react";
import PropTypes from "prop-types";
import { useLocation, Link } from "wouter";
import api from "../../lib/api";
import useOrders from "../hooks/useOrders";
import AuthModal from "../../components/AuthModal";
import { useAuth } from "../../context/AuthContext";
import useConnectionStatus from "../hooks/useConnectionStatus";
import {
  Clock,
  ChefHat,
  Bike,
  CheckCircle,
  Package,
  LogIn,
  Loader2,
  ChevronRight,
  Search,
  Filter,
  BarChart3,
  Eye,
  EyeOff,
  Phone,
  MapPin,
} from "lucide-react";
import { motion } from "framer-motion";
import Sidebar from "../layout/Sidebar";
import Header from "../layout/Header";
import OrderDetailDrawer from "../components/OrderDetailDrawer";
import {
  getUrgencyPercent,
  getBadgeLabel,
  getUrgencyBarColor,
  getBadgeColorClasses,
  formatAddress,
  formatPhone,
  formatWaitingTime,
  sortOrdersByUrgency,
} from "../utils/orderUtils";

// Sequência de cores do fluxo: Vermelho (parado) → Azul (fazendo) → Laranja (a caminho) → Verde (concluído)
const columns = [
  {
    key: "pending",
    title: "Aguardando",
    icon: Clock,
    color: "bg-red-500/15 text-red-400 border-red-500/30",
  },
  {
    key: "preparing",
    title: "Em preparo",
    icon: ChefHat,
    color: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  },
  {
    key: "delivering",
    title: "Em entrega",
    icon: Bike,
    color: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  },
  {
    key: "delivered",
    title: "Concluído",
    icon: CheckCircle,
    color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
];

// Próximo status possível e label do botão
const nextStepByStatus = {
  pending: { status: "preparing", label: "Iniciar preparo", icon: ChefHat },
  preparing: { status: "delivering", label: "Saiu para entrega", icon: Bike },
  delivering: { status: "delivered", label: "Concluir", icon: CheckCircle },
  delivered: null,
};

const STATUS_OPTIONS = [
  { value: "pending", label: "Aguardando" },
  { value: "preparing", label: "Em preparo" },
  { value: "delivering", label: "Em entrega" },
  { value: "delivered", label: "Concluído" },
];

/** Retorna a data de hoje no fuso local em YYYY-MM-DD (para filtro "só hoje" por padrão). */
function getTodayString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseFiltersFromSearch() {
  if (typeof window === "undefined") {
    const today = getTodayString();
    return { search: "", statusFilter: [], dateFrom: today, dateTo: today };
  }
  const p = new URLSearchParams(window.location.search);
  const status = p.get("status");
  const from = p.get("from") || "";
  const to = p.get("to") || "";
  const today = getTodayString();
  return {
    search: p.get("search") || "",
    statusFilter: status ? status.split(",").filter(Boolean) : [],
    dateFrom: from || today,
    dateTo: to || today,
  };
}

export default function OrdersKanban() {
  const [pathname] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const initialFilters = useMemo(() => parseFiltersFromSearch(), []);
  const [search, setSearch] = useState(initialFilters.search);
  const [statusFilter, setStatusFilter] = useState(initialFilters.statusFilter);
  const [dateFrom, setDateFrom] = useState(initialFilters.dateFrom);
  const [dateTo, setDateTo] = useState(initialFilters.dateTo);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [hideCompleted, setHideCompleted] = useState(false);
  const [todayMetrics, setTodayMetrics] = useState({ todayOrders: null, todayCancelled: null });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { user: authUser } = useAuth();

  useEffect(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (statusFilter.length) params.set("status", statusFilter.join(","));
    if (dateFrom) params.set("from", dateFrom);
    if (dateTo) params.set("to", dateTo);
    const q = params.toString();
    window.history.replaceState(null, "", q ? `${pathname}?${q}` : pathname);
  }, [pathname, search, statusFilter, dateFrom, dateTo]);

  const filters = useMemo(() => {
    const f = { limit: 20 };
    if (search.trim()) f.search = search.trim();
    if (statusFilter.length) f.status = statusFilter.join(",");
    const today = getTodayString();
    const from = dateFrom || today;
    const to = dateTo || today;
    f.from = from;
    f.to = to;
    return f;
  }, [search, statusFilter, dateFrom, dateTo]);

  const {
    orders,
    total,
    store,
    loading,
    loadingMore,
    error,
    updatingId,
    updatingDetailsId,
    updateStatus,
    updateOrderDetails,
    refetch,
    loadMore,
  } = useOrders(filters);

  useEffect(() => {
    if (authUser && error === "unauthorized") {
      refetch();
    }
  }, [authUser, error, refetch]);

  const selectedOrder = selectedOrderId
    ? orders.find((o) => o._id === selectedOrderId) || null
    : null;
  const { isOnline, socketConnected, isFullyConnected } = useConnectionStatus();

  const openPrintWindow = (order) => {
    if (!order) return;
    const addressLine = formatAddress(order.deliveryAddress);
    const itemsHtml = (order.items || [])
      .map((i) => `<tr><td>${i.quantity}x ${i.name}</td><td>R$ ${(i.quantity * (i.price || 0)).toFixed(2)}</td></tr>`)
      .join("");
    const html = `
      <!DOCTYPE html>
      <html><head><meta charset="utf-8"><title>Pedido ${order._id.slice(-6)}</title>
      <style>
        body { font-family: sans-serif; padding: 16px; max-width: 400px; }
        h1 { font-size: 18px; margin-bottom: 8px; }
        p { margin: 4px 0; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; margin: 12px 0; }
        th, td { text-align: left; padding: 4px 0; border-bottom: 1px solid #eee; }
        .total { font-weight: bold; font-size: 16px; margin-top: 8px; }
      </style></head>
      <body>
        <h1>Pedido #${order._id.slice(-6).toUpperCase()}</h1>
        <p><strong>Cliente:</strong> ${order.user?.name || "Cliente"}</p>
        ${order.user?.phone ? `<p><strong>Tel:</strong> ${order.user.phone}</p>` : ""}
        ${addressLine ? `<p><strong>Endereço:</strong> ${addressLine}</p>` : ""}
        <table>
          <thead><tr><th>Item</th><th>Valor</th></tr></thead>
          <tbody>${itemsHtml}</tbody>
        </table>
        <p class="total">Total: R$ ${Number(order.total).toFixed(2)}</p>
      </body></html>`;
    const w = window.open("", "_blank");
    if (w) {
      w.document.write(html);
      w.document.close();
      w.focus();
      w.onload = () => {
        w.print();
        w.close();
      };
    }
  };

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (loading || error || !store?._id) return;
    api.get("/store-dashboard/metrics")
      .then((res) =>
        setTodayMetrics({
          todayOrders: res.data.todayOrders ?? null,
          todayCancelled: res.data.todayCancelled ?? null,
        })
      )
      .catch(() => setTodayMetrics({ todayOrders: null, todayCancelled: null }));
  }, [loading, error, store?._id]);

  const groupedOrders = useMemo(() => {
    const map = {
      pending: [],
      preparing: [],
      delivering: [],
      delivered: [],
    };
    for (const o of orders) {
      if (map[o.status]) map[o.status].push(o);
    }
    return map;
  }, [orders]);

  const activeOrders = useMemo(
    () => orders.filter((o) => o.status !== "delivered" && o.status !== "cancelled"),
    [orders]
  );
  const oldestActiveSeconds = useMemo(() => {
    if (activeOrders.length === 0) return null;
    const oldest = activeOrders.reduce((min, o) => {
      const t = new Date(o.createdAt).getTime();
      return t < min ? t : min;
    }, Infinity);
    return Math.floor((now - oldest) / 1000);
  }, [activeOrders, now]);

  const columnsToShow = useMemo(
    () => (hideCompleted ? columns.filter((c) => c.key !== "delivered") : columns),
    [hideCompleted]
  );

  return (
    <div className="min-h-screen bg-[#0c0c0c] text-white flex">
      <Sidebar
        isMobileOpen={isMobileMenuOpen}
        setIsMobileOpen={setIsMobileMenuOpen}
        storeName={store?.name}
      />
      <main className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />

        <div className="p-6 md:p-8 flex flex-col flex-1">
          <div className="mb-6 md:mb-8">
            <h1 className="text-2xl md:text-3xl font-black flex items-center gap-3">
              <span className="w-10 h-10 rounded-2xl bg-brand/20 border border-brand/40 flex items-center justify-center">
                <Package className="w-5 h-5 text-brand" />
              </span>
              Pedidos
            </h1>
            <p className="text-gray-500 mt-1 text-sm md:text-base">
              Exibindo pedidos de <strong className="text-white/80">hoje</strong> por padrão. Use &quot;Filtros&quot; para ver outros dias.
            </p>

            <div className="mt-4 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" aria-hidden />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por nome, telefone, rua ou bairro..."
                  maxLength={150}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/10 bg-black/30 text-white placeholder-gray-500 focus:border-brand/50 focus:ring-1 focus:ring-brand/30 outline-none text-sm"
                  aria-label="Buscar pedidos"
                />
              </div>
              <button
                type="button"
                onClick={() => setFiltersOpen((o) => !o)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${filtersOpen ? "bg-white/10 border-white/20 text-white" : "border-white/10 text-gray-400 hover:border-white/20 hover:text-white"}`}
                aria-expanded={filtersOpen}
                aria-label={filtersOpen ? "Ocultar filtros" : "Mostrar filtros"}
              >
                <Filter className="w-4 h-4" aria-hidden />
                Filtros
              </button>
              <button
                type="button"
                onClick={() => setHideCompleted((h) => !h)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${hideCompleted ? "bg-brand/20 border-brand/40 text-brand" : "border-white/10 text-gray-400 hover:border-white/20 hover:text-white"}`}
                aria-pressed={hideCompleted}
                aria-label={hideCompleted ? "Mostrar pedidos concluídos" : "Ocultar pedidos concluídos"}
              >
                {hideCompleted ? <EyeOff className="w-4 h-4" aria-hidden /> : <Eye className="w-4 h-4" aria-hidden />}
                {hideCompleted ? "Mostrar concluídos" : "Só ativos"}
              </button>
            </div>

            {filtersOpen && (
              <div className="mt-3 p-4 rounded-xl border border-white/10 bg-black/20 flex flex-wrap gap-4">
                <p className="w-full text-xs text-gray-500 mb-1">
                  Por padrão são exibidos apenas os pedidos de <strong className="text-gray-400">hoje</strong>. Altere as datas abaixo para ver outros períodos.
                </p>
                <fieldset className="flex flex-wrap gap-2 items-center">
                  <legend className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Status</legend>
                  {STATUS_OPTIONS.map((opt) => (
                    <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={statusFilter.includes(opt.value)}
                        onChange={(e) => {
                          if (e.target.checked) setStatusFilter((s) => [...s, opt.value]);
                          else setStatusFilter((s) => s.filter((x) => x !== opt.value));
                        }}
                        className="rounded border-white/20 bg-black/30 text-brand focus:ring-brand/50"
                      />
                      <span className="text-sm text-gray-300">{opt.label}</span>
                    </label>
                  ))}
                </fieldset>
                <div className="flex flex-wrap gap-3 items-end">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">De</span>
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-white/10 bg-black/30 text-white text-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Até</span>
                    <input
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-white/10 bg-black/30 text-white text-sm"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          {!isFullyConnected && (
            <div
              className="mb-4 px-4 py-2 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400 text-sm font-medium flex items-center gap-2"
              role="status"
              aria-live="polite"
            >
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              {!isOnline
                ? "Sem conexão com a internet. Pedidos em tempo real podem não aparecer."
                : !socketConnected
                  ? "Reconectando… Os novos pedidos aparecerão em instantes."
                  : "Verificando conexão…"}
            </div>
          )}

          {!loading && !error && (
            <div className="mb-4 p-4 rounded-xl border border-white/10 bg-black/20 flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-2 text-gray-400 text-sm font-medium">
                <BarChart3 className="w-4 h-4" aria-hidden />
                Resumo
              </span>
              <div className="flex flex-wrap gap-3 text-xs">
                <span className="text-red-400/90">
                  Aguardando: <strong>{groupedOrders.pending.length}</strong>
                </span>
                <span className="text-blue-400/90">
                  Em preparo: <strong>{groupedOrders.preparing.length}</strong>
                </span>
                <span className="text-orange-400/90">
                  Em entrega: <strong>{groupedOrders.delivering.length}</strong>
                </span>
                {!hideCompleted && (
                  <span className="text-emerald-400/90">
                    Concluído: <strong>{groupedOrders.delivered.length}</strong>
                  </span>
                )}
              </div>
              {todayMetrics.todayOrders != null && (
                <span className="text-gray-500 text-xs">
                  Hoje: <strong className="text-white">{todayMetrics.todayOrders}</strong> pedido{todayMetrics.todayOrders !== 1 ? "s" : ""}
                  {todayMetrics.todayCancelled != null && todayMetrics.todayCancelled > 0 && (
                    <span className="text-amber-400/90 ml-1">
                      (<strong>{todayMetrics.todayCancelled}</strong> cancelado{todayMetrics.todayCancelled !== 1 ? "s" : ""})
                    </span>
                  )}
                </span>
              )}
              {oldestActiveSeconds !== null && (
                <span className="text-gray-500 text-xs ml-auto">
                  Pedido mais antigo: <strong className="text-white">{formatWaitingTime(oldestActiveSeconds)}</strong>
                </span>
              )}
            </div>
          )}

          {loading ? (
            <div className="flex-1 flex items-center justify-center min-h-[50vh]">
              <div className="flex flex-col items-center gap-4 text-gray-400">
                <Loader2 className="w-12 h-12 animate-spin text-brand" />
                <p className="text-sm font-medium">Carregando pedidos...</p>
              </div>
            </div>
          ) : error === "unauthorized" ? (
            <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center">
              <LogIn className="w-16 h-16 text-gray-500" />
              <p className="text-white font-medium">Sessão expirada. Faça login para continuar.</p>
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand text-black font-bold hover:bg-brand/90 transition-colors"
              >
                <LogIn className="w-5 h-5" />
                Fazer login
              </button>
              <Link href="/">
                <span className="text-gray-500 hover:text-white text-sm font-medium">Ir para página inicial</span>
              </Link>
              <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
            </div>
          ) : error ? (
            <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center">
              <p className="text-gray-400 font-medium">Erro ao carregar pedidos.</p>
              <button
                type="button"
                onClick={() => refetch()}
                aria-label="Tentar carregar pedidos novamente"
                className="px-4 py-2 rounded-xl bg-brand text-black font-bold text-sm hover:bg-brand/90 transition-colors"
              >
                Tentar novamente
              </button>
            </div>
          ) : (
            <>
              <div className={`grid gap-4 md:gap-6 flex-1 ${columnsToShow.length === 4 ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4" : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"}`}>
                {columnsToShow.map((col) => (
                  <Column
                    key={col.key}
                    column={col}
                    orders={groupedOrders[col.key]}
                    now={now}
                    onUpdateStatus={updateStatus}
                    updatingId={updatingId}
                    onSelectOrder={setSelectedOrderId}
                  />
                ))}
              </div>
              {orders.length < total && total > 0 && (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={loadMore}
                    disabled={loadingMore}
                    className="px-6 py-3 rounded-xl border border-white/20 bg-white/5 text-white font-medium text-sm hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    aria-label="Carregar mais pedidos"
                  >
                    {loadingMore ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
                        Carregando...
                      </>
                    ) : (
                      `Carregar mais (${orders.length} de ${total})`
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {selectedOrder && (
        <OrderDetailDrawer
          order={selectedOrder}
          onClose={() => setSelectedOrderId(null)}
          onUpdateStatus={updateStatus}
          onUpdateOrderDetails={updateOrderDetails}
          isUpdating={updatingId === selectedOrder._id}
          isUpdatingDetails={updatingDetailsId === selectedOrder._id}
          nextStep={nextStepByStatus[selectedOrder.status]}
          onPrint={openPrintWindow}
        />
      )}
    </div>
  );
}

const orderShape = {
  _id: PropTypes.string.isRequired,
  status: PropTypes.string.isRequired,
  createdAt: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
  user: PropTypes.shape({ name: PropTypes.string, phone: PropTypes.string }),
  deliveryAddress: PropTypes.object,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      quantity: PropTypes.number,
      name: PropTypes.string,
      price: PropTypes.number,
    })
  ),
  total: PropTypes.number.isRequired,
};

function Column({ column, orders, now, onUpdateStatus, updatingId, onSelectOrder }) {
  const Icon = column.icon;
  const sortedOrders = sortOrdersByUrgency(orders, column.key);

  return (
    <div
      className="rounded-2xl border border-white/10 bg-[#161616] flex flex-col min-h-[420px]"
      role="region"
      aria-label={`${column.title}: ${orders.length} pedido${orders.length !== 1 ? "s" : ""}`}
    >
      <div
        className={`p-4 border-b flex items-center justify-between rounded-t-2xl ${column.color} border-b-current/20`}
      >
        <div className="flex items-center gap-2">
          <Icon className="w-5 h-5 shrink-0" aria-hidden />
          <h2 className="font-bold text-sm uppercase tracking-wide">
            {column.title}
          </h2>
        </div>
        <span
          className="text-xs font-black bg-white/10 px-2.5 py-1 rounded-lg min-w-[28px] text-center"
          aria-hidden
        >
          {orders.length}
        </span>
      </div>

      <div className="p-3 flex-1 overflow-y-auto space-y-3">
        {orders.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500 text-center px-2">
            <Icon className="w-10 h-10 mb-2 opacity-50" aria-hidden />
            <p className="text-xs font-medium">Nenhum pedido</p>
          </div>
        )}
        {sortedOrders.map((order) => (
          <OrderCard
            key={order._id}
            order={order}
            now={now}
            onUpdateStatus={onUpdateStatus}
            isUpdating={updatingId === order._id}
            onSelectOrder={onSelectOrder}
          />
        ))}
      </div>
    </div>
  );
}

Column.propTypes = {
  column: PropTypes.shape({
    key: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    icon: PropTypes.elementType.isRequired,
    color: PropTypes.string.isRequired,
  }).isRequired,
  orders: PropTypes.arrayOf(PropTypes.shape(orderShape)).isRequired,
  now: PropTypes.number.isRequired,
  onUpdateStatus: PropTypes.func.isRequired,
  updatingId: PropTypes.string,
  onSelectOrder: PropTypes.func,
};

const OrderCard = React.memo(function OrderCard({
  order,
  now = Date.now(),
  onUpdateStatus,
  isUpdating,
  onSelectOrder,
}) {
  const [highlight, setHighlight] = useState(true);
  const isLocked = order.status === "delivered";
  const nextStep = nextStepByStatus[order.status];
  const canCancel = order.status === "pending" || order.status === "preparing";

  useEffect(() => {
    const t = setTimeout(() => setHighlight(false), 2800);
    return () => clearTimeout(t);
  }, []);

  const createdAtMs = new Date(order.createdAt).getTime();
  const elapsedSeconds = Math.floor((now - createdAtMs) / 1000);
  const waitingLabel = formatWaitingTime(elapsedSeconds);

  const percent = getUrgencyPercent(order.createdAt, now);
  const badgeLabel = getBadgeLabel(percent);
  const barColor = getUrgencyBarColor(percent);
  const badgeColorClasses = getBadgeColorClasses(percent);

  const shortId = order._id.slice(-6).toUpperCase();
  const userName = order.user?.name || "Cliente";
  const phoneRaw = order.user?.phone;
  const phoneFormatted = formatPhone(phoneRaw);
  const addressLine = formatAddress(order.deliveryAddress);
  const items = order.items || [];
  const showItems = items.slice(0, 3);
  const hasMore = items.length > 3;
  const telHref = phoneRaw ? `tel:${phoneRaw.replace(/\D/g, "")}` : null;

  const handleCardClick = (e) => {
    if (e.target.closest("button")) return;
    onSelectOrder?.(order._id);
  };

  return (
    <motion.div
      layout
      role="button"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelectOrder?.(order._id);
        }
      }}
      className={`rounded-xl border p-4 transition-all cursor-pointer
        ${highlight ? "border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)] ring-1 ring-emerald-400/30" : ""}
        ${!highlight && isLocked ? "border-emerald-500/50 opacity-85" : ""}
        ${!highlight && !isLocked ? "border-white/10 hover:border-white/20 bg-black/30" : "bg-black/40"}
      `}
    >
      {/* Topo: ID + badge + tempo de espera */}
      <div className="flex justify-between items-center gap-2 mb-2">
        <span className="font-mono font-bold text-brand text-sm shrink-0">
          #{shortId}
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          {isLocked ? (
            <span className="text-[10px] font-medium text-emerald-400/90 px-1.5 py-0.5 rounded bg-emerald-500/20">
              Concluído
            </span>
          ) : (
            <>
              <span className="text-[10px] text-gray-500 tabular-nums" title="Tempo de espera">
                {waitingLabel}
              </span>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${badgeColorClasses}`}
              >
                {badgeLabel}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Valor em destaque */}
      <p className="text-xl font-black text-white mb-2">
        R$ {Number(order.total).toFixed(2)}
      </p>

      {/* Barra de urgência só para pedidos ativos */}
      {!isLocked && (
        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mb-3">
          <div
            className={`h-full ${barColor} transition-all duration-500 rounded-full`}
            style={{ width: `${percent * 100}%` }}
          />
        </div>
      )}

      {/* Cliente: nome em destaque + contato + endereço */}
      <div className="mb-3">
        <p className="text-sm font-semibold text-white truncate mb-1" title={userName}>
          {userName}
        </p>
        {phoneFormatted && (
          <p className="mb-1">
            {telHref ? (
              <a
                href={telHref}
                onClick={(e) => e.stopPropagation()}
                className="text-[11px] text-brand font-medium truncate flex items-center gap-1 hover:underline"
                title={`Ligar para ${phoneFormatted}`}
              >
                <Phone className="w-3 h-3 shrink-0" aria-hidden />
                {phoneFormatted}
              </a>
            ) : (
              <span className="text-[11px] text-gray-500 truncate flex items-center gap-1">
                <Phone className="w-3 h-3 shrink-0" aria-hidden />
                {phoneFormatted}
              </span>
            )}
          </p>
        )}
        {addressLine && (
          <p
            className="text-[11px] text-gray-500 truncate flex items-start gap-1"
            title={addressLine}
          >
            <MapPin className="w-3 h-3 shrink-0 mt-0.5" aria-hidden />
            <span>{addressLine}</span>
          </p>
        )}
      </div>

      {/* Separador sutil + itens */}
      <div className="border-t border-white/5 pt-3 mb-3">
        <p className="text-[10px] text-gray-600 uppercase tracking-wider mb-1.5">Itens</p>
        <div className="text-xs text-gray-400 space-y-0.5">
          {showItems.map((i, idx) => (
            <div key={idx}>
              {i.quantity}x {i.name}
            </div>
          ))}
          {hasMore && (
            <div className="text-gray-500 pt-0.5">+{items.length - 3} itens</div>
          )}
        </div>
      </div>

      {/* Botão de próximo status */}
      {nextStep && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onUpdateStatus(order._id, nextStep.status);
          }}
          disabled={isUpdating}
          aria-label={`Avançar para ${nextStep.label}`}
          className="w-full py-2.5 px-3 rounded-xl bg-brand text-black font-bold text-sm flex items-center justify-center gap-2 hover:bg-brand/90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
        >
          {isUpdating ? (
            <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden />
          ) : (
            <>
              <span>{nextStep.label}</span>
              <ChevronRight className="w-4 h-4 shrink-0" aria-hidden />
            </>
          )}
        </button>
      )}
      {canCancel && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (window.confirm("Cancelar este pedido? O cliente pode ser notificado.")) {
              onUpdateStatus(order._id, "cancelled");
            }
          }}
          disabled={isUpdating}
          aria-label="Cancelar pedido"
          className="mt-2 w-full py-2 px-3 rounded-xl border border-white/20 text-gray-400 font-medium text-sm hover:bg-white/5 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancelar pedido
        </button>
      )}
      {isLocked && (
        <div className="flex items-center justify-center gap-1.5 py-2 text-emerald-400/80 text-xs font-medium">
          <CheckCircle className="w-4 h-4" />
          Pedido concluído
        </div>
      )}
    </motion.div>
  );
});

OrderCard.propTypes = {
  order: PropTypes.shape(orderShape).isRequired,
  now: PropTypes.number,
  onUpdateStatus: PropTypes.func.isRequired,
  isUpdating: PropTypes.bool,
  onSelectOrder: PropTypes.func,
};
