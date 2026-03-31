import React from 'react';

const PerformanceWidget = ({
  isNewUser,
  deliveryRate,
  avgPrepTimeMinutes,
}) => {
  const deliveryValue =
    deliveryRate != null ? `${deliveryRate}%` : isNewUser ? '0%' : '—';
  const deliveryWidth =
    deliveryRate != null ? Math.min(100, Math.max(0, deliveryRate)) : isNewUser ? 0 : 92;
  const prepValue =
    avgPrepTimeMinutes != null ? `~${avgPrepTimeMinutes} min` : isNewUser ? '—' : '—';
  const prepPercent =
    avgPrepTimeMinutes != null
      ? Math.min(100, Math.round((avgPrepTimeMinutes / 60) * 100))
      : isNewUser ? 0 : null;

  return (
    <div className="bg-[#161616] border border-white/10 rounded-[40px] p-8">
      <h3 className="text-xl font-bold mb-6">Desempenho</h3>
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">
              Taxa de Entrega (Meta)
            </span>
            <span className="font-bold">{deliveryValue}</span>
          </div>
          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand shadow-[0_0_10px_rgba(34,197,94,0.4)] transition-all duration-1000"
              style={{ width: `${deliveryWidth}%` }}
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">
              Tempo Médio de Preparo
            </span>
            <span className="font-bold">{prepValue}</span>
          </div>
          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all duration-1000"
              style={{
                width: prepPercent != null ? `${Math.min(100, prepPercent)}%` : isNewUser ? '0%' : '85%',
              }}
            />
          </div>
        </div>
      </div>
            <div className="mt-8 pt-8 border-t border-white/5 bg-brand/5 -mx-8 -mb-8 p-8 rounded-b-[40px]">
                <p className="text-xs font-bold text-brand uppercase tracking-[0.2em] mb-2">Primeiros Passos</p>
                <p className="text-sm text-gray-300 leading-relaxed font-medium italic">
                    {isNewUser
                        ? `"Complete o seu perfil e adicione fotos atraentes dos seus pratos. Isso aumenta as vendas em até 3x!"`
                        : `"Seus pedidos aumentam 40% às sextas-feiras. Que tal criar uma promoção 'Sextou'?"`}
                </p>
            </div>
        </div>
    );
};

export default PerformanceWidget;
