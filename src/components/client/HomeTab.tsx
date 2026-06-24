import React, { useState } from 'react';
import { useApp } from '../../state/AppContext';
import { Bell, Eye, EyeOff, Scissors, FileText, Calendar, Gem } from 'lucide-react';
import { Transaction } from '../../types';

interface HomeTabProps {
  onSwitchTab: (tab: 'home' | 'transactions' | 'agenda' | 'plans') => void;
  onOpenVouchers: () => void;
  onStartSplitSelection: () => void;
}

export const HomeTab: React.FC<HomeTabProps> = ({ 
  onSwitchTab, 
  onOpenVouchers, 
  onStartSplitSelection 
}) => {
  const { transactions, clientBalance, splitSentTotal } = useApp();
  const [balanceVisible, setBalanceVisible] = useState(true);

  const formatBRL = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const approvedTransactions = transactions.filter(t => t.status === 'APPROVED');
  const recentTransactions = approvedTransactions.slice(0, 4);

  // Day summary metrics
  const sumGross = approvedTransactions.reduce((acc, t) => acc + t.gross, 0);
  const sumNet = approvedTransactions.reduce((acc, t) => acc + t.net, 0);

  return (
    <div className="flex flex-col flex-1 bg-neutral-50 pb-20">
      {/* Home Header */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-5 pb-6 rounded-b-3xl shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <div className="text-xl font-extrabold tracking-tight text-white">
            B1 <span className="text-blue-100">Pay</span>
          </div>
          <div className="flex items-center gap-3">
            <button className="text-blue-200 hover:text-white transition cursor-pointer p-1">
              <Bell size={20} />
            </button>
            <div className="w-9 h-9 rounded-full bg-blue-500/30 flex items-center justify-center text-xs font-black text-white border border-blue-400/20">
              MA
            </div>
          </div>
        </div>

        {/* Balance Hero */}
        <div className="mb-4">
          <div className="text-[10px] font-bold text-blue-200 uppercase tracking-widest mb-1">
            Disponível para Split
          </div>
          <div className="flex items-center gap-3">
            <div 
              onClick={() => setBalanceVisible(!balanceVisible)}
              className={`text-3xl sm:text-4xl font-black tracking-tight cursor-pointer select-none transition-all duration-200 ${!balanceVisible ? 'blur-md' : ''}`}
            >
              {formatBRL(clientBalance)}
            </div>
            <button 
              onClick={() => setBalanceVisible(!balanceVisible)}
              className="text-blue-200 hover:text-white cursor-pointer"
            >
              {balanceVisible ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-white/10">
            <div>
              <div className="text-[9px] text-blue-200 uppercase">Saldo bruto</div>
              <div className="text-xs sm:text-sm font-bold mt-1 text-slate-100">
                {formatBRL(clientBalance + (splitSentTotal * 0.05))}
              </div>
            </div>
            <div className="text-center">
              <div className="text-[9px] text-blue-200 uppercase">Líquido</div>
              <div className="text-xs sm:text-sm font-bold mt-1 text-emerald-300">
                {formatBRL(clientBalance)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[9px] text-blue-200 uppercase">Split Enviado</div>
              <div className="text-xs sm:text-sm font-bold mt-1 text-amber-300">
                {formatBRL(splitSentTotal)}
              </div>
            </div>
          </div>
        </div>

        {/* Cutoff bar */}
        <div className="bg-blue-800/40 -mx-5 px-5 py-2.5 flex items-center gap-2 text-[11px] text-blue-100 border-t border-white/5 mt-2">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-300 animate-pulse" />
          <span>Corte diário às <strong className="text-white">20:00h</strong> — Saldo restante liquidado à CIP</span>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-3 p-5">
        <button 
          onClick={onStartSplitSelection}
          className="flex flex-col items-center gap-1.5 cursor-pointer group bg-transparent border-none outline-none"
        >
          <div className="w-12 h-12 rounded-2xl bg-white border border-neutral-200 shadow-sm flex items-center justify-center text-neutral-800 group-active:scale-95 group-active:bg-neutral-100 transition duration-150">
            <Scissors size={20} />
          </div>
          <span className="text-[10px] font-bold text-neutral-600 text-center leading-tight">Fazer Split</span>
        </button>

        <button 
          onClick={onOpenVouchers}
          className="flex flex-col items-center gap-1.5 cursor-pointer group bg-transparent border-none outline-none"
        >
          <div className="w-12 h-12 rounded-2xl bg-white border border-neutral-200 shadow-sm flex items-center justify-center text-neutral-800 group-active:scale-95 group-active:bg-neutral-100 transition duration-150">
            <FileText size={20} />
          </div>
          <span className="text-[10px] font-bold text-neutral-600 text-center leading-tight">Comprovantes</span>
        </button>

        <button 
          onClick={() => onSwitchTab('agenda')}
          className="flex flex-col items-center gap-1.5 cursor-pointer group bg-transparent border-none outline-none"
        >
          <div className="w-12 h-12 rounded-2xl bg-white border border-neutral-200 shadow-sm flex items-center justify-center text-neutral-800 group-active:scale-95 group-active:bg-neutral-100 transition duration-150">
            <Calendar size={20} />
          </div>
          <span className="text-[10px] font-bold text-neutral-600 text-center leading-tight">Agenda</span>
        </button>

        <button 
          onClick={() => onSwitchTab('plans')}
          className="flex flex-col items-center gap-1.5 cursor-pointer group bg-transparent border-none outline-none"
        >
          <div className="w-12 h-12 rounded-2xl bg-white border border-neutral-200 shadow-sm flex items-center justify-center text-neutral-800 group-active:scale-95 group-active:bg-neutral-100 transition duration-150">
            <Gem size={20} />
          </div>
          <span className="text-[10px] font-bold text-neutral-600 text-center leading-tight">Meu Plano</span>
        </button>
      </div>

      {/* Recent sales */}
      <div className="px-5">
        <div className="flex justify-between items-center mb-3">
          <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Vendas Recentes</span>
          <button 
            onClick={() => onSwitchTab('transactions')}
            className="text-[11px] font-bold text-black hover:underline cursor-pointer bg-transparent border-none outline-none"
          >
            Ver todas →
          </button>
        </div>

        <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden divide-y divide-neutral-100 shadow-sm">
          {recentTransactions.map((tx) => (
            <div key={tx.id} className="flex justify-between items-center p-4 hover:bg-neutral-50/50 transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100/50 flex items-center justify-center text-xs font-black shadow-2xs">
                  {tx.flag}
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-neutral-900">
                    {tx.name} {tx.installments > 1 ? `${tx.installments}x` : ''}
                  </div>
                  <div className="text-[10px] sm:text-xs text-neutral-500 mt-0.5">
                    {tx.code} · {tx.time}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs sm:text-sm font-extrabold text-neutral-900">
                  {formatBRL(tx.net)}
                </div>
                {tx.gross !== tx.net && (
                  <div className="text-[10px] text-neutral-400 mt-0.5 line-through">
                    {formatBRL(tx.gross)}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Day summary */}
      <div className="px-5 mt-6">
        <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-3 block">Resumo de Hoje</span>
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white border border-neutral-200 rounded-xl p-3.5 shadow-sm">
            <div className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Bruto</div>
            <div className="text-sm font-extrabold text-neutral-900">{formatBRL(sumGross)}</div>
          </div>
          <div className="bg-white border border-neutral-200 rounded-xl p-3.5 shadow-sm">
            <div className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Líquido</div>
            <div className="text-sm font-extrabold text-emerald-600">{formatBRL(sumNet)}</div>
          </div>
          <div className="bg-white border border-neutral-200 rounded-xl p-3.5 shadow-sm">
            <div className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Vendas</div>
            <div className="text-sm font-extrabold text-neutral-900">{approvedTransactions.length}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
