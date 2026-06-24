import React, { useState, useEffect } from 'react';
import { useApp } from '../../state/AppContext';
import { Transaction, Recipient } from '../../types';
import { ArrowLeft, Check, Plus, Star, Copy, FileDown } from 'lucide-react';

interface SplitFlowProps {
  selectedTxIds: Set<string>;
  onClose: () => void;
  onOpenNewBeneficiary: () => void;
}

export const SplitFlow: React.FC<SplitFlowProps> = ({
  selectedTxIds,
  onClose,
  onOpenNewBeneficiary
}) => {
  const { transactions, recipients, addSplitHistory, addLog } = useApp();
  const [step, setStep] = useState(1);
  
  // Selected Tx list
  const selectedTxs = transactions.filter(t => selectedTxIds.has(t.id));
  const totalNetValue = selectedTxs.reduce((acc, t) => acc + t.net, 0);
  const totalGrossValue = selectedTxs.reduce((acc, t) => acc + t.gross, 0);

  // Step 2: Selected Recipients
  const [selectedRecipIds, setSelectedRecipIds] = useState<string[]>([]);

  // Step 3: Division amounts
  const [division, setDivision] = useState<{ recipient: Recipient; amount: number }[]>([]);
  const [isCopied, setIsCopied] = useState(false);
  const [protocolCode, setProtocolCode] = useState('');

  const formatBRL = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const toggleRecipient = (id: string) => {
    const idx = selectedRecipIds.indexOf(id);
    if (idx >= 0) {
      const next = [...selectedRecipIds];
      next.splice(idx, 1);
      setSelectedRecipIds(next);
    } else {
      setSelectedRecipIds([...selectedRecipIds, id]);
    }
  };

  // When proceeding from step 2 to step 3, setup initial division evenly
  useEffect(() => {
    if (step === 3 && selectedRecipIds.length > 0) {
      const evenShare = Math.floor((totalNetValue / selectedRecipIds.length) * 100) / 100;
      const initialDivision = selectedRecipIds.map((id) => {
        const r = recipients.find(x => x.id === id)!;
        return { recipient: r, amount: evenShare };
      });

      // Fix rounding cents remainder
      const sum = initialDivision.reduce((acc, d) => acc + d.amount, 0);
      const remainder = Math.round((totalNetValue - sum) * 100) / 100;
      if (remainder !== 0 && initialDivision.length > 0) {
        initialDivision[0].amount = Math.round((initialDivision[0].amount + remainder) * 100) / 100;
      }
      setDivision(initialDivision);
    }
  }, [step, selectedRecipIds, totalNetValue, recipients]);

  // Handle amount update in manual split input fields
  const handleAmountChange = (index: number, value: string) => {
    const num = parseFloat(value) || 0;
    const nextDiv = [...division];
    nextDiv[index].amount = num;
    setDivision(nextDiv);
  };

  const equilibrate = () => {
    const evenShare = Math.floor((totalNetValue / division.length) * 100) / 100;
    const nextDiv = division.map((item) => ({ ...item, amount: evenShare }));
    
    // Fix rounding remainder
    const sum = nextDiv.reduce((acc, d) => acc + d.amount, 0);
    const remainder = Math.round((totalNetValue - sum) * 100) / 100;
    if (remainder !== 0 && nextDiv.length > 0) {
      nextDiv[0].amount = Math.round((nextDiv[0].amount + remainder) * 100) / 100;
    }
    setDivision(nextDiv);
  };

  const removeParticipant = (index: number) => {
    if (division.length <= 1) return;
    const itemToRemove = division[index];
    const nextRecipIds = selectedRecipIds.filter(id => id !== itemToRemove.recipient.id);
    setSelectedRecipIds(nextRecipIds);
    
    const nextDiv = [...division];
    nextDiv.splice(index, 1);
    setDivision(nextDiv);
  };

  // Division checks
  const totalDistributed = division.reduce((acc, d) => acc + d.amount, 0);
  const discrepancy = Math.round((totalNetValue - totalDistributed) * 100) / 100;
  const isDivisionValid = Math.abs(discrepancy) < 0.01;

  const handleConfirmDivision = () => {
    if (!isDivisionValid) return;
    const generatedProtocol = '#' + Math.floor(100000 + Math.random() * 899999);
    setProtocolCode(generatedProtocol);
    
    // Save to global split history
    addSplitHistory({
      id: 'sh-' + Date.now(),
      date: new Date().toLocaleDateString('pt-BR'),
      total: totalNetValue,
      protocol: generatedProtocol,
      participants: division.map(d => ({
        recipient: d.recipient,
        amount: d.amount
      }))
    });

    setStep(4);
  };

  const handleConclude = () => {
    onClose();
  };

  const handleCopyProtocol = () => {
    navigator.clipboard?.writeText(protocolCode);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="flex flex-col flex-1 bg-white">
      {/* Step 1: Summary */}
      {step === 1 && (
        <div className="flex flex-col flex-1">
          <div className="px-5 py-4 border-b border-neutral-100 flex items-center gap-3">
            <button onClick={onClose} className="p-1 text-neutral-600 hover:text-black cursor-pointer">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-lg font-black tracking-tight text-neutral-900">Resumo do Lote</h1>
          </div>

          {/* Progress Indicators */}
          <div className="flex gap-1 px-5 py-3 border-b border-neutral-100 bg-neutral-50/50">
            <div className="flex-1 h-1 bg-black rounded" />
            <div className="flex-1 h-1 bg-neutral-200 rounded" />
            <div className="flex-1 h-1 bg-neutral-200 rounded" />
            <div className="flex-1 h-1 bg-neutral-200 rounded" />
          </div>

          <div className="flex-1 overflow-y-auto p-5 pb-24">
            <div className="bg-black text-white p-6 rounded-3xl mb-6 shadow-md">
              <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">
                Valor Total do Lote
              </div>
              <div className="text-3xl font-black text-white tracking-tight mb-4">
                {formatBRL(totalNetValue)}
              </div>
              <div className="flex justify-between items-center text-xs text-neutral-400 border-t border-neutral-800/80 pt-3">
                <span>Bruto total</span>
                <span className="font-extrabold text-white">{formatBRL(totalGrossValue)}</span>
              </div>
              <div className="flex justify-between items-center text-xs text-neutral-400 mt-2">
                <span>Transações</span>
                <span className="font-extrabold text-white">
                  {selectedTxs.length} transaç{selectedTxs.length === 1 ? 'ão' : 'ões'}
                </span>
              </div>
            </div>

            <div className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-3">
              Vendas no Lote
            </div>
            <div className="border border-neutral-200 rounded-2xl divide-y divide-neutral-100 overflow-hidden shadow-sm">
              {selectedTxs.map((tx) => (
                <div key={tx.id} className="flex justify-between items-center p-4 bg-white">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center text-base">
                      {tx.flag}
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-neutral-900">{tx.name}</div>
                      <div className="text-[10px] text-neutral-400 mt-0.5">{tx.code} · {tx.time}</div>
                    </div>
                  </div>
                  <div className="text-right text-xs font-black text-neutral-900">
                    {formatBRL(tx.net)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-5 bg-white border-t border-neutral-100 z-10">
            <button 
              onClick={() => setStep(2)}
              className="w-full py-4 bg-black text-white rounded-xl text-sm font-black tracking-wider uppercase text-center cursor-pointer hover:bg-neutral-900"
            >
              Adicionar Participantes →
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Recipients */}
      {step === 2 && (
        <div className="flex flex-col flex-1">
          <div className="px-5 py-4 border-b border-neutral-100 flex items-center gap-3">
            <button onClick={() => setStep(1)} className="p-1 text-neutral-600 hover:text-black cursor-pointer">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-lg font-black tracking-tight text-neutral-900">Participantes</h1>
          </div>

          <div className="flex gap-1 px-5 py-3 border-b border-neutral-100 bg-neutral-50/50">
            <div className="flex-1 h-1 bg-black rounded" />
            <div className="flex-1 h-1 bg-black rounded" />
            <div className="flex-1 h-1 bg-neutral-200 rounded" />
            <div className="flex-1 h-1 bg-neutral-200 rounded" />
          </div>

          <div className="flex-1 overflow-y-auto p-5 pb-24">
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div 
                onClick={onOpenNewBeneficiary}
                className="bg-white border border-neutral-200 rounded-2xl p-4 cursor-pointer hover:border-black transition flex flex-col items-center justify-center text-center shadow-sm"
              >
                <span className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center text-xl mb-2">
                  <Plus size={18} />
                </span>
                <span className="text-[10px] font-black text-neutral-400 uppercase tracking-wide">Cadastrar</span>
                <h4 className="font-extrabold text-xs text-neutral-900 mt-1">Novo Favorecido</h4>
              </div>
              <div 
                onClick={() => alert('Lista de favoritos carregada.')}
                className="bg-white border border-neutral-200 rounded-2xl p-4 cursor-pointer hover:border-black transition flex flex-col items-center justify-center text-center shadow-sm"
              >
                <span className="w-10 h-10 rounded-full bg-neutral-150 flex items-center justify-center text-xl mb-2 text-amber-500">
                  <Star size={18} fill="currentColor" />
                </span>
                <span className="text-[10px] font-black text-neutral-400 uppercase tracking-wide">Usar Existente</span>
                <h4 className="font-extrabold text-xs text-neutral-900 mt-1">Favoritos</h4>
              </div>
            </div>

            {/* Quick strip of avatars */}
            <div className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-3">
              Destaques
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 mb-4 select-none">
              {recipients.map((r) => {
                const isSel = selectedRecipIds.includes(r.id);
                return (
                  <div key={r.id} onClick={() => toggleRecipient(r.id)} className="flex flex-col items-center gap-1 cursor-pointer flex-shrink-0">
                    <div 
                      style={{ backgroundColor: isSel ? r.color : '#e4e4e4', color: isSel ? '#fff' : '#666' }}
                      className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-extrabold border-2 transition-all duration-150 ${isSel ? 'border-black ring-2 ring-black/10' : 'border-transparent'}`}
                    >
                      {r.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}
                    </div>
                    <span className="text-[10px] font-semibold text-neutral-600 max-w-[48px] truncate">
                      {r.name.split(' ')[0]}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Recipients detailed list */}
            <div className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-3">
              Contatos Recentes
            </div>
            <div className="border border-neutral-200 rounded-2xl overflow-hidden divide-y divide-neutral-100 shadow-sm">
              {recipients.map((r) => {
                const isSel = selectedRecipIds.includes(r.id);
                return (
                  <div 
                    key={r.id} 
                    onClick={() => toggleRecipient(r.id)}
                    className="flex justify-between items-center p-3.5 hover:bg-neutral-50/50 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div 
                        style={{ backgroundColor: r.color }}
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-black relative flex-shrink-0"
                      >
                        {r.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}
                        {r.pix && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 rounded-full border border-white flex items-center justify-center text-[8px] font-bold text-white">
                            ✓
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-neutral-900">{r.name}</div>
                        <div className="text-[10px] text-neutral-400 mt-0.5">{r.doc}</div>
                      </div>
                    </div>

                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs transition ${isSel ? 'bg-black border-black text-white' : 'border-neutral-300'}`}>
                      {isSel && <Check size={12} strokeWidth={3} />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-5 bg-white border-t border-neutral-100 z-10">
            <button 
              disabled={selectedRecipIds.length === 0}
              onClick={() => setStep(3)}
              className={`w-full py-4 text-white rounded-xl text-sm font-black tracking-wider uppercase text-center cursor-pointer transition ${selectedRecipIds.length > 0 ? 'bg-black hover:bg-neutral-900' : 'bg-neutral-300 cursor-not-allowed opacity-50'}`}
            >
              {selectedRecipIds.length > 0 ? `${selectedRecipIds.length} Configurar Divisão →` : 'Configurar Divisão →'}
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Division percentages & manual setup */}
      {step === 3 && (
        <div className="flex flex-col flex-1">
          <div className="px-5 py-4 border-b border-neutral-100 flex items-center gap-3">
            <button onClick={() => setStep(2)} className="p-1 text-neutral-600 hover:text-black cursor-pointer">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-lg font-black tracking-tight text-neutral-900">Divisão de Valores</h1>
          </div>

          <div className="flex gap-1 px-5 py-3 border-b border-neutral-100 bg-neutral-50/50">
            <div className="flex-1 h-1 bg-black rounded" />
            <div className="flex-1 h-1 bg-black rounded" />
            <div className="flex-1 h-1 bg-black rounded" />
            <div className="flex-1 h-1 bg-neutral-200 rounded" />
          </div>

          <div className="flex-1 overflow-y-auto pb-28">
            {/* Split value header card */}
            <div className="bg-emerald-600 text-white p-5 pb-6">
              <div className="text-[9px] font-bold text-white/70 uppercase tracking-widest mb-1">
                Valor Total do Lote
              </div>
              <div className="text-3xl font-black text-white mb-4">
                {formatBRL(totalNetValue)}
              </div>
              <div className="grid grid-cols-2 gap-4 border-t border-white/20 pt-4 mt-1">
                <div>
                  <div className="text-[10px] text-white/70">Distribuído</div>
                  <strong className="text-sm font-black text-white">{formatBRL(totalDistributed)}</strong>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-white/70">Diferença</div>
                  <strong className={`text-sm font-black ${isDivisionValid ? 'text-white' : 'text-amber-200 font-black animate-pulse'}`}>
                    {formatBRL(Math.abs(discrepancy))}
                  </strong>
                </div>
              </div>
            </div>

            {/* Participant values */}
            <div className="p-5">
              <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Participantes</span>
                <div className="flex gap-2">
                  <button 
                    onClick={equilibrate}
                    className="px-2.5 py-1.5 border border-neutral-200 text-xs font-bold text-neutral-800 rounded-lg bg-white shadow-sm hover:border-black cursor-pointer"
                  >
                    ⚖ Equilibrar
                  </button>
                  <button 
                    onClick={() => setStep(2)}
                    className="px-2.5 py-1.5 border border-neutral-200 text-xs font-bold text-neutral-800 rounded-lg bg-white shadow-sm hover:border-black cursor-pointer"
                  >
                    + Adicionar
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-3.5">
                {division.map((dp, idx) => (
                  <div key={dp.recipient.id} className="bg-white border border-neutral-200 p-4 rounded-2xl shadow-sm relative">
                    <div className="flex items-center gap-3 mb-3">
                      <div 
                        style={{ backgroundColor: dp.recipient.color }}
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-black flex-shrink-0"
                      >
                        {dp.recipient.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-bold text-neutral-900 truncate">{dp.recipient.name}</div>
                        <div className="text-[10px] text-neutral-500 mt-0.5">{dp.recipient.doc}</div>
                      </div>
                      <div className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                        {totalNetValue > 0 ? ((dp.amount / totalNetValue) * 100).toFixed(1) : '0.0'}%
                      </div>
                      <button 
                        onClick={() => removeParticipant(idx)}
                        className="text-neutral-300 hover:text-red-500 transition cursor-pointer p-1"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="flex items-center bg-neutral-50 rounded-xl px-3 py-2 border border-transparent focus-within:bg-white focus-within:border-black transition">
                      <span className="text-xs font-bold text-neutral-400 mr-2">R$</span>
                      <input 
                        type="number" 
                        value={dp.amount === 0 ? '' : dp.amount}
                        placeholder="0,00"
                        step="0.01"
                        onChange={(e) => handleAmountChange(idx, e.target.value)}
                        className="flex-1 border-none bg-transparent text-lg font-extrabold text-neutral-900 outline-none font-mono"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Status Banner */}
              <div className={`mt-5 p-3.5 rounded-xl border flex items-center gap-2 text-xs font-black ${isDivisionValid ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-amber-50 border-amber-200 text-amber-700'}`}>
                {isDivisionValid ? (
                  <span>✅ Divisão validada — valores conferem com o total do lote.</span>
                ) : (
                  <span>⚠️ Diferença de {formatBRL(discrepancy)}. Ajuste os valores para prosseguir.</span>
                )}
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-5 bg-white border-t border-neutral-100 z-10 flex flex-col gap-2">
            <button 
              disabled={!isDivisionValid}
              onClick={handleConfirmDivision}
              className={`w-full py-4 text-white rounded-xl text-sm font-black tracking-wider uppercase text-center cursor-pointer transition ${isDivisionValid ? 'bg-black hover:bg-neutral-900' : 'bg-neutral-300 cursor-not-allowed opacity-50'}`}
            >
              Confirmar Divisão
            </button>
            <button 
              onClick={onClose}
              className="w-full py-2 bg-transparent text-neutral-500 text-xs font-extrabold tracking-wider hover:text-black uppercase cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Success / Receipt Voucher */}
      {step === 4 && (
        <div className="flex flex-col flex-1 bg-neutral-50">
          <div className="flex-1 overflow-y-auto p-5 pb-24">
            <div className="text-center py-6">
              <span className="w-14 h-14 bg-emerald-50 rounded-full border border-emerald-200 flex items-center justify-center text-3xl mx-auto mb-3 shadow-sm">
                ✓
              </span>
              <h2 className="text-xl font-black text-neutral-900 tracking-tight">Operação Autorizada</h2>
              <p className="text-xs text-neutral-500 mt-1">A divisão do split foi processada com sucesso.</p>
            </div>

            <div className="bg-white border border-neutral-200 rounded-3xl overflow-hidden shadow-sm">
              <div className="p-5 bg-neutral-50/50 border-b border-neutral-200/50">
                <div className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1">
                  Total da Divisão
                </div>
                <div className="text-3xl font-black text-neutral-900">
                  {formatBRL(totalNetValue)}
                </div>
              </div>

              {/* Items */}
              <div className="p-5 border-b border-neutral-100 divide-y divide-neutral-100">
                <div className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-2">
                  Detalhamento por Favorecido
                </div>
                {division.map((dp) => (
                  <div key={dp.recipient.id} className="flex items-center justify-between py-2.5">
                    <div className="flex items-center gap-2">
                      <div 
                        style={{ backgroundColor: dp.recipient.color }}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-black"
                      >
                        {dp.recipient.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}
                      </div>
                      <span className="text-xs font-bold text-neutral-800">{dp.recipient.name}</span>
                    </div>
                    <span className="text-xs font-extrabold text-neutral-900">{formatBRL(dp.amount)}</span>
                  </div>
                ))}
              </div>

              <div className="p-5 bg-neutral-50/30 flex justify-between items-center text-xs">
                <div>
                  <div className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider">Protocolo Split</div>
                  <div className="font-mono font-bold text-neutral-700 mt-0.5">{protocolCode}</div>
                </div>
                <button 
                  onClick={handleCopyProtocol}
                  className="px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 border border-neutral-200/50 rounded-lg text-xs font-bold cursor-pointer transition"
                >
                  {isCopied ? 'Copiado!' : '📋 Copiar'}
                </button>
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-5 bg-white border-t border-neutral-100 z-10 flex flex-col gap-2">
            <button 
              onClick={handleConclude}
              className="w-full py-4 bg-black text-white rounded-xl text-sm font-black tracking-wider uppercase text-center cursor-pointer hover:bg-neutral-900 shadow-md"
            >
              Concluir e Voltar
            </button>
            <button 
              onClick={() => alert('Comprovante em PDF baixado com sucesso.')}
              className="w-full py-2.5 border border-neutral-200 hover:border-black text-black text-xs font-black tracking-wider uppercase rounded-xl flex items-center justify-center gap-1.5 cursor-pointer bg-white"
            >
              <FileDown size={14} />
              <span>Baixar Comprovante</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
