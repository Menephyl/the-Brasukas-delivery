import { useAuth } from "../context/AuthContext";
import EntregadorPanel from "./EntregadorPanel";
import EntregadorEmBreve from "./EntregadorEmBreve";

/**
 * Rota /entregador: se o usuário for delivery_person aprovado, mostra o painel de corridas;
 * caso contrário, mostra a página "Em breve".
 */
export default function EntregadorPage() {
  const { user } = useAuth();
  if (user?.role === "delivery_person") {
    return <EntregadorPanel />;
  }
  return <EntregadorEmBreve />;
}
