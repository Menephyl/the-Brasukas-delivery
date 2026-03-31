import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Lock, Check, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { resetPassword as apiResetPassword } from "../lib/api";
import Header from "../components/Header";
import Footer from "../components/Footer";

export default function ResetPassword() {
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("token");
    setToken(t || "");
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 6) {
      setError("A senha deve ter no mínimo 6 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }
    if (!token) {
      setError("Link inválido ou expirado. Solicite uma nova redefinição de senha.");
      return;
    }
    setLoading(true);
    try {
      await apiResetPassword(token, newPassword);
      setSuccess(true);
      toast.success("Senha alterada! Faça login com a nova senha.");
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Link inválido ou expirado. Solicite uma nova redefinição de senha.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
          <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-xl p-8 text-center">
            <Check className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Senha alterada com sucesso
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Faça login com sua nova senha.
            </p>
            <Link href="/">
              <span className="inline-flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-full font-medium hover:bg-green-700 transition">
                Ir para página inicial
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
      <Header />
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-xl p-8">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2 text-center">
            Nova senha
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 text-center">
            Digite e confirme sua nova senha (mín. 6 caracteres).
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-xl text-center text-sm">
              {error}
            </div>
          )}

          {!token ? (
            <div className="text-center text-gray-500 dark:text-gray-400">
              <p className="mb-4">Link inválido ou expirado.</p>
              <Link href="/" className="text-green-600 dark:text-green-400 hover:underline">
                Voltar ao início
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">
                  Nova senha
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full h-12 pl-12 pr-4 bg-gray-50 dark:bg-gray-800 border-none rounded-xl focus:ring-2 focus:ring-green-500 text-gray-900 dark:text-white"
                    minLength={6}
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">
                  Confirmar senha
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full h-12 pl-12 pr-4 bg-gray-50 dark:bg-gray-800 border-none rounded-xl focus:ring-2 focus:ring-green-500 text-gray-900 dark:text-white"
                    minLength={6}
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 bg-green-600 text-white rounded-xl font-bold text-lg hover:bg-green-700 transition-all shadow-xl flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? "Alterando..." : "Alterar senha"}
              </button>
              <Link href="/" className="block text-center text-sm text-gray-500 hover:text-green-600 mt-2">
                Voltar ao início
              </Link>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
