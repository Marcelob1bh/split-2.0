import React from 'react';
import { useApp } from '../../state/AppContext';
import { Check } from 'lucide-react';

export const PlansTab: React.FC = () => {
  const { serviceFee, plans, updatePlans } = useApp();

  const formatBRL = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  // Mock table of MDR by Brand
  const mdrBrands = [
    { brand: 'Visa', icon: '🔵', deb: 1.49, c1: 1.99, c26: 2.69, c712: 3.49, antecip: 1.89 },
    { brand: 'Mastercard', icon: '🔴', deb: 1.49, c1: 1.99, c26: 2.79, c712: 3.59, antecip: 1.89 },
    { brand: 'Elo', icon: '🟡', deb: 1.59, c1: 2.09, c26: 3.09, c712: 3.79, antecip: 1.89 },
    { brand: 'Amex', icon: '⬜', deb: null, c1: 2.39, c26: 3.39, c712: 4.19, antecip: 1.89 },
    { brand: 'Cabal', icon: '🟢', deb: 1.69, c1: 2.19, c26: 3.19, c712: 3.99, antecip: 1.89 },
  ];

  const handleSelectPlan = (planName: string) => {
    const nextPlans = plans.map(p => ({
      ...p,
      isCurrent: p.name === planName
    }));
    updatePlans(nextPlans);
  };

  const activePlan = plans.find(p => p.isCurrent) || plans[1];

  return (
    <div className="flex flex-col flex-1 bg-neutral-50 pb-20">
      <div className="bg-white p-5 pb-3 border-b border-neutral-100">
        <h1 className="text-xl font-black text-neutral-900 tracking-tight">Planos & Tarifas</h1>
      </div>

      <div className="p-5 overflow-y-auto flex-1">
        {/* Active Plan Card */}
        <div className="bg-black text-white p-6 rounded-3xl relative overflow-hidden shadow-lg mb-6">
          <div className="absolute -right-5 -top-5 w-24 h-24 rounded-full bg-white/5" />
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[9px] font-black tracking-widest text-red-500 bg-red-500/10 border border-red-500/20 rounded-full uppercase mb-4">
            ● Plano Ativo
          </span>
          <h2 className="text-xl font-black mb-1">B1 {activePlan.name}</h2>
          <div className="text-xs text-neutral-400 mb-5">
            Mensalidade: <strong className="text-white text-xl sm:text-2xl font-black">{formatBRL(activePlan.price)}</strong> /mês
          </div>

          <div className="flex flex-col gap-2.5 border-t border-neutral-800/80 pt-4">
            {activePlan.features.map((feat, idx) => (
              <div key={idx} className="flex items-center gap-2.5 text-xs text-neutral-300">
                <span className="w-4 h-4 rounded-full bg-white/10 flex items-center justify-center text-[10px] text-white">
                  ✓
                </span>
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* MDR Matrix */}
        <div className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-3">
          MDR por Bandeira contratado
        </div>

        <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm mb-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[10px] sm:text-xs">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-200 text-[9px] font-bold text-neutral-400 uppercase tracking-wider">
                  <th className="p-3">Bandeira</th>
                  <th className="p-3 text-center">Débito <span className="block text-[8px] font-normal text-neutral-400">D+1</span></th>
                  <th className="p-3 text-center">Créd. 1x <span className="block text-[8px] font-normal text-neutral-400">D+30</span></th>
                  <th className="p-3 text-center">Créd. 2-6x <span className="block text-[8px] font-normal text-neutral-400">D+30</span></th>
                  <th className="p-3 text-center">Antecip. <span className="block text-[8px] font-normal text-neutral-400">ao mês</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-bold">
                {mdrBrands.map((b, idx) => (
                  <tr key={idx} className="hover:bg-neutral-50/50">
                    <td className="p-3 font-extrabold flex items-center gap-1.5 text-neutral-800">
                      <span>{b.icon}</span> {b.brand}
                    </td>
                    <td className="p-3 text-center font-mono text-neutral-700">
                      {b.deb ? `${b.deb.toFixed(2).replace('.', ',')}%` : '—'}
                    </td>
                    <td className="p-3 text-center font-mono text-neutral-700">
                      {b.c1 ? `${b.c1.toFixed(2).replace('.', ',')}%` : '—'}
                    </td>
                    <td className="p-3 text-center font-mono text-neutral-700">
                      {b.c26 ? `${b.c26.toFixed(2).replace('.', ',')}%` : '—'}
                    </td>
                    <td className="p-3 text-center font-mono text-amber-600">
                      {b.antecip ? `${b.antecip.toFixed(2).replace('.', ',')}%` : '—'}
                    </td>
                  </tr>
                ))}
                {/* PIX row */}
                <tr className="bg-neutral-50/50">
                  <td className="p-3 font-extrabold text-neutral-800">⚡ PIX</td>
                  <td colSpan={3} className="p-3 text-center text-emerald-600 font-extrabold font-mono text-xs">
                    0,99%
                  </td>
                  <td className="p-3 text-center text-neutral-400 font-mono">—</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Core service fees */}
        <div className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-3">
          Tarifas de Serviço Complementares
        </div>
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm">
            <div className="text-[18px] mb-2">⚡</div>
            <div className="text-[9px] font-bold text-neutral-400 uppercase tracking-wide">PIX Cash-Out</div>
            <div className="text-base sm:text-lg font-black text-neutral-900 mt-1">
              {formatBRL(serviceFee.pixCashOut)}
            </div>
            <div className="text-[10px] text-neutral-400 mt-1">por transferência</div>
          </div>
          <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm">
            <div className="text-[18px] mb-2">⏱</div>
            <div className="text-[9px] font-bold text-neutral-400 uppercase tracking-wide">Antecipação</div>
            <div className="text-base sm:text-lg font-black text-neutral-900 mt-1">
              {serviceFee.antecip.toFixed(2).replace('.', ',')}%
            </div>
            <div className="text-[10px] text-neutral-400 mt-1">ao mês</div>
          </div>
        </div>

        {/* Upgrade Plan Options */}
        <div className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-3">
          Upgrade / Outros Planos
        </div>

        <div className="flex flex-col gap-2.5">
          {plans.map((p, idx) => {
            const isCurrent = p.isCurrent;
            return (
              <div 
                key={idx}
                onClick={() => handleSelectPlan(p.name)}
                className={`bg-white border p-4 rounded-xl flex items-center justify-between cursor-pointer transition ${isCurrent ? 'border-black ring-1 ring-black' : 'border-neutral-200 hover:border-neutral-400'}`}
              >
                <div className="flex-1 pr-4">
                  {isCurrent && (
                    <span className="bg-black text-white text-[8px] font-black tracking-widest px-2 py-0.5 rounded uppercase mb-1.5 inline-block">
                      Plano Atual
                    </span>
                  )}
                  <div className="text-xs sm:text-sm font-black text-neutral-900">B1 {p.name}</div>
                  <div className="text-[10px] sm:text-xs text-neutral-500 mt-1">
                    Split Fee: {formatBRL(p.splitFee)} · PIX: {formatBRL(p.pixCashOut)}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm font-extrabold text-neutral-900">{formatBRL(p.price)}</div>
                  <div className="text-[9px] text-neutral-400">/mês</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
