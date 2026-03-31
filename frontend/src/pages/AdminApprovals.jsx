import { useState, useEffect } from "react";
import { Link } from "wouter";
import toast from "react-hot-toast";
import { Check, X, ArrowLeft, Loader2, User, Mail, Clock } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { getAdminApprovals, updateApproval } from "../lib/api";
import { getRoleLabel } from "../utils/roleLabels";

export default function AdminApprovals() {
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);
  const [rejectReason, setRejectReason] = useState({});
  const [showRejectModal, setShowRejectModal] = useState(null); // id or null

  const fetchApprovals = async () => {
    setLoading(true);
    try {
      const res = await getAdminApprovals("pending");
      setApprovals(res.data?.approvals ?? []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro ao carregar solicitações");
      setApprovals([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const handleApprove = async (id) => {
    setActingId(id);
    try {
      await updateApproval(id, { action: "approve" });
      toast.success("Solicitação aprovada!");
      setApprovals((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro ao aprovar");
    } finally {
      setActingId(null);
    }
  };

  const handleReject = async (id) => {
    const reason = rejectReason[id]?.trim() || "";
    setActingId(id);
    setShowRejectModal(null);
    try {
      await updateApproval(id, { action: "reject", rejectionReason: reason || undefined });
      toast.success("Solicitação rejeitada.");
      setApprovals((prev) => prev.filter((a) => a._id !== id));
      setRejectReason((prev) => ({ ...prev, [id]: "" }));
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro ao rejeitar");
    } finally {
      setActingId(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    return d.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
      <Header />
      <main className="flex-1 p-6 max-w-4xl mx-auto w-full">
        <div className="mb-6 flex items-center gap-4">
          <Link href="/">
            <span className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 transition">
              <ArrowLeft className="w-5 h-5" />
              Voltar
            </span>
          </Link>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Aprovações de conta
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          Solicitações de usuários que querem ser Lojista ou Entregador. Aprove ou rejeite para liberar ou negar o acesso.
        </p>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-green-600" />
          </div>
        ) : approvals.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              Nenhuma solicitação pendente no momento.
            </p>
          </div>
        ) : (
          <ul className="space-y-4">
            {approvals.map((item) => (
              <li
                key={item._id}
                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-gray-900 dark:text-white font-medium">
                    <User className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className="truncate">{item.user?.name ?? "—"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mt-1">
                    <Mail className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.user?.email ?? "—"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mt-1">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>{formatDate(item.createdAt)}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 text-xs font-medium">
                      {getRoleLabel(item.requestedRole)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleApprove(item._id)}
                    disabled={actingId === item._id}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 disabled:opacity-50 transition"
                  >
                    {actingId === item._id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    Aprovar
                  </button>
                  {showRejectModal === item._id ? (
                    <div className="flex flex-col sm:flex-row gap-2 flex-1 sm:flex-initial">
                      <input
                        type="text"
                        placeholder="Motivo (opcional)"
                        value={rejectReason[item._id] ?? ""}
                        onChange={(e) =>
                          setRejectReason((prev) => ({ ...prev, [item._id]: e.target.value }))
                        }
                        className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm min-w-[140px]"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleReject(item._id);
                          if (e.key === "Escape") setShowRejectModal(null);
                        }}
                        autoFocus
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleReject(item._id)}
                          disabled={actingId === item._id}
                          className="px-3 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-50"
                        >
                          Rejeitar
                        </button>
                        <button
                          onClick={() => setShowRejectModal(null)}
                          className="px-3 py-2 rounded-lg bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 text-sm font-medium hover:bg-gray-300 dark:hover:bg-gray-500"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowRejectModal(item._id)}
                      disabled={actingId === item._id}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 disabled:opacity-50 transition"
                    >
                      <X className="w-4 h-4" />
                      Rejeitar
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
      <Footer />
    </div>
  );
}
