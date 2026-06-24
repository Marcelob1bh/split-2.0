import React, { useState } from 'react';
import { useApp } from '../../state/AppContext';
import { Search, Trash2, Check } from 'lucide-react';
import { Transaction } from '../../types';

interface TransactionsTabProps {
  onStartSplitFlow: (selectedTxIds: Set<string>) => void;
  selectMode: boolean;
  setSelectMode: (mode: boolean) => void;
  selectedTxIds: Set<string>;
  setSelectedTxIds: React.Dispatch<React.SetStateAction<Set<string>>>;
}

export const TransactionsTab: React.FC<TransactionsTabProps> = ({
  onStartSplitFlow,
  selectMode,
  setSelectMode,
  selectedTxIds,
  setSelectedTxIds
}) => {
  const { transactions } = useApp();
  const [currentFilter, setCurrentFilter] = useState<'ALL' | 'CREDITO' | 'DEBITO' | 'PIX'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const formatBRL = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const formatDateLabel = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-');
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  };

  const toggleSelectMode = () => {
    if (selectMode) {
      setSelectedTxIds(new Set());
    }
    setSelectMode(!selectMode);
  };

  const handleTxClick = (tx: Transaction) => {
    if (tx.status === 'DENIED') return;
    if (selectMode) {
      const newSet = new Set(selectedTxIds);
      if (newSet.has(tx.id)) {
        newSet.delete(tx.id);
      } else {
        newSet.add(tx.id);
      }
      setSelectedTxIds(newSet);
    }
  };

  const clearSelections = () => {
    setSelectedTxIds(new Set());
    setSelectMode(false);
  };

  // Filter lists
  const filteredList = transactions.filter(tx => {
    if (currentFilter !== 'ALL' && tx.method !== currentFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        tx.name.toLowerCase().includes(q) ||
        tx.code.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Group by date
  const grouped: { [key: string]: Transaction[] } = {};
  filteredList.forEach(tx => {
    const d = tx.date;
    if (!grouped[d]) grouped[d] = [];
    grouped[d].push(tx);
  });

  // Calculate sum for selection
  const selectedTransactions = transactions.filter(t => selectedTxIds.has(t.id));
  const selectionTotal = selectedTransactions.reduce((acc, t) => acc + t.net, 0);

  return (
    <div className="flex flex-col flex-1 bg-neutral-50 pb-20 relative">
      <div className="bg-white p-5 pb-2 border-b border-neutral-100">
        <div className="flex justify-between items-center pb-3">
          <h1 className="text-xl font-black text-neutral-900 tracking-tight">Transações</h1>
          <button 
            onClick={toggleSelectMode}
            className={`btn-sm flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition cursor-pointer ${selectMode ? 'bg-black text-white border-black' : 'bg-transparent text-neutral-800 border-neutral-200 hover:border-black'}`}
          >
            {selectMode ? 'Cancelar' : 'Selecionar'}
          </button>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 bg-neutral-100 rounded-xl px-3 py-2 mb-4 border border-transparent focus-within:border-neutral-300">
          <Search size={16} className="text-neutral-400" />
          <input 
            type="text" 
            placeholder="Buscar transação..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 border-none bg-transparent text-sm text-neutral-900 placeholder-neutral-400 outline-none"
          />
        </div>

        {/* Tab filters */}
        <div className="flex gap-1.5 bg-neutral-100 p-1 rounded-xl mb-2">
          {(['ALL', 'CREDITO', 'DEBITO', 'PIX'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setCurrentFilter(filter)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${currentFilter === filter ? 'bg-white text-black shadow-sm' : 'bg-transparent text-neutral-400 hover:text-neutral-800'}`}
            >
              {filter === 'ALL' ? 'Todas' : filter === 'CREDITO' ? 'Crédito' : filter === 'DEBITO' ? 'Débito' : 'PIX'}
            </button>
          ))}
        </div>
      </div>

      {/* Transaction List */}
      <div className="overflow-y-auto flex-1">
        {Object.entries(grouped)
          .sort((a, b) => b[0].localeCompare(a[0]))
          .map(([date, txs]) => {
            const dateNetSum = txs
              .filter(t => t.status === 'APPROVED')
              .reduce((acc, t) => acc + t.net, 0);

            return (
              <div key={date}>
                <div className="px-5 py-2.5 bg-neutral-50 border-b border-neutral-100 flex justify-between items-center text-[10px] font-black text-neutral-400 uppercase tracking-widest">
                  <span>{formatDateLabel(date)}</span>
                  <span className="font-bold text-neutral-600">{formatBRL(dateNetSum)}</span>
                </div>

                <div className="bg-white divide-y divide-neutral-100">
                  {txs.map((tx) => {
                    const isSelected = selectedTxIds.has(tx.id);
                    return (
                      <div 
                        key={tx.id} 
                        onClick={() => handleTxClick(tx)}
                        className={`flex gap-3 items-start p-4 cursor-pointer transition relative ${isSelected ? 'bg-neutral-50/60' : 'hover:bg-neutral-50/20'} ${tx.status === 'DENIED' ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {isSelected && (
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-black" />
                        )}

                        {selectMode && tx.status !== 'DENIED' && (
                          <div className={`w-5 h-5 rounded-md border flex-shrink-0 mt-2.5 flex items-center justify-center transition-colors ${isSelected ? 'bg-black border-black text-white' : 'bg-white border-neutral-300'}`}>
                            {isSelected && <Check size={12} strokeWidth={3} />}
                          </div>
                        )}

                        <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center text-white text-base flex-shrink-0">
                          {tx.flag}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-neutral-900 truncate">
                            {tx.name} {tx.installments > 1 ? `· ${tx.installments}x Parc.` : ''}
                          </div>
                          <div className="text-[10px] sm:text-xs text-neutral-500 mt-1 flex items-center gap-1.5">
                            <span>{tx.code}</span>
                            <span>·</span>
                            <span>{tx.time}</span>
                          </div>

                          <div className="flex gap-1 mt-2.5 flex-wrap">
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase tracking-wide ${tx.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                              {tx.status === 'APPROVED' ? 'Aprovada' : 'Negada'}
                            </span>
                            {tx.settle && (
                              <span className="px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase tracking-wide bg-neutral-100 text-neutral-600">
                                {tx.settle}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-right flex-shrink-0">
                          {tx.gross !== tx.net && (
                            <div className="text-[10px] text-neutral-400 line-through mb-0.5">
                              {formatBRL(tx.gross)}
                            </div>
                          )}
                          <div className="text-xs sm:text-sm font-extrabold text-neutral-900">
                            {formatBRL(tx.net)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

        {filteredList.length === 0 && (
          <div className="text-center py-16 px-5 text-neutral-400 text-sm">
            Nenhuma transação encontrada.
          </div>
        )}
      </div>

      {/* Floating Selection Bar */}
      <div className={`fixed bottom-20 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[398px] bg-black text-white rounded-2xl p-4 shadow-xl z-50 transition-all duration-300 ${selectMode && selectedTxIds.size > 0 ? 'translate-y-0 opacity-100 scale-100 visible' : 'translate-y-10 opacity-0 scale-95 invisible'}`}>
        <div className="flex justify-between items-center mb-2.5">
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
            {selectedTxIds.size} selecionada{selectedTxIds.size > 1 ? 's' : ''}
          </span>
          <button 
            onClick={clearSelections}
            className="text-xs text-neutral-400 hover:text-white cursor-pointer bg-transparent border-none outline-none"
          >
            Limpar
          </button>
        </div>

        <div className="text-2xl font-black tracking-tight mb-4 text-white">
          {formatBRL(selectionTotal)}
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => onStartSplitFlow(selectedTxIds)}
            className="flex-1 py-3 bg-white text-black rounded-xl text-xs font-black tracking-wide text-center uppercase cursor-pointer hover:bg-neutral-100 transition"
          >
            Iniciar Split →
          </button>
          <button 
            onClick={clearSelections}
            className="w-12 bg-neutral-800 hover:bg-neutral-700 text-white flex items-center justify-center rounded-xl cursor-pointer transition"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
