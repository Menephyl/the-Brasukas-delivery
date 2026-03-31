import { Link } from "wouter";
import { Package, ArrowLeft } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";

/**
 * Página estática para usuários com perfil Entregador.
 * A área de corridas ainda não está disponível; esta tela deixa claro que o perfil existe e que virá em breve.
 */
export default function EntregadorEmBreve() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0c0c0c]">
      <Header />
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        <div className="max-w-md w-full text-center">
          <div className="inline-flex p-6 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 mb-6">
            <Package className="w-16 h-16" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Área do entregador
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Estamos preparando a área para você aceitar corridas e gerenciar entregas. Você será notificado assim que estiver disponível.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500 mb-8">
            Enquanto isso, você pode fazer pedidos como cliente e explorar as lojas parceiras.
          </p>
          <Link href="/">
            <span className="inline-flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-full font-semibold hover:bg-green-700 transition">
              <ArrowLeft className="w-5 h-5" />
              Voltar ao início
            </span>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
