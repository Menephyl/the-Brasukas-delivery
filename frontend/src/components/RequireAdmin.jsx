import { Link } from "wouter";
import { ShieldAlert, LogIn } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Header from "./Header";
import Footer from "./Footer";

/**
 * Protege rotas admin: só renderiza children se o usuário estiver
 * logado e com role admin. Caso contrário exibe "Faça login" ou "Acesso negado".
 */
export default function RequireAdmin({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="animate-pulse text-gray-400 dark:text-gray-500">Carregando…</div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center px-4">
          <LogIn className="w-16 h-16 text-gray-400 dark:text-gray-500 mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2 text-center">
            Faça login para acessar
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6 text-center">
            Você precisa estar logado como administrador.
          </p>
          <Link href="/">
            <span className="inline-flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-full font-medium hover:bg-green-700 transition">
              Ir para página inicial
            </span>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center px-4">
          <ShieldAlert className="w-16 h-16 text-amber-500 dark:text-amber-400 mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2 text-center">
            Acesso negado
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6 text-center">
            Apenas administradores podem acessar esta página.
          </p>
          <Link href="/">
            <span className="inline-flex items-center gap-2 bg-gray-700 dark:bg-gray-600 text-white px-6 py-3 rounded-full font-medium hover:bg-gray-600 dark:hover:bg-gray-500 transition">
              Ir para página inicial
            </span>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return children;
}
