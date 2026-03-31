import React from "react";
import { AlertTriangle } from "lucide-react";

const AlertWidget = () => {
  return (
    <div className="bg-orange-500/10 border border-orange-500/20 rounded-[32px] p-6 flex items-start gap-4">
      <AlertTriangle className="w-6 h-6 text-orange-500 shrink-0" />
      <div>
        <p className="text-orange-500 font-black text-sm uppercase tracking-widest leading-none mb-1">
          ATENÇÃO
        </p>
        <p className="text-xs text-white/90 font-bold leading-relaxed">
          Sua loja fechará em 1 horas conforme o horário configurado.
        </p>
      </div>
    </div>
  );
};

export default AlertWidget;
