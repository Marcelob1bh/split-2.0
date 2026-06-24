import React, { useState } from 'react';
import { useApp } from '../state/AppContext';
import { HomeTab } from './client/HomeTab';
import { TransactionsTab } from './client/TransactionsTab';
import { AgendaTab } from './client/AgendaTab';
import { PlansTab } from './client/PlansTab';
import { SplitFlow } from './client/SplitFlow';
import { Home, CreditCard, Calendar, Gem, X } from 'lucide-react';

export const ClientView: React.FC = () => {
  const { recipients, addRecipient, splitHistory } = useApp();
  
  const [activeTab, setActiveTab] = useState<'home' | 'transactions' | 'agenda' | 'plans'>('home');
  const [isNewBeneficiaryOpen, setIsNewBeneficiaryOpen] = useState(false);
  const [isVouchersOpen, setIsVouchersOpen] = useState(false);
  
  // Split selection flow state
  const [isSplitFlowOpen, setIsSplitFlowOpen] = useState(false);
  const [selectedTxIds, setSelectedTxIds] = useState<Set<string>>(new Set());
  const [selectMode, setSelectMode] = useState(false);

  // New beneficiary form state
  const [nfName, setNfName] = useState('');
  const [nfDocType, setNfDocType] = useState<'cpf' | 'cnpj'>('cpf');
  const [nfDoc, setNfDoc] = useState('');
  const [benefTab, setBenefTab] = useState<'pix' | 'bank'>('pix');
  const [pixType, setPixType] = useState('cpf_cnpj');
  const [nfPix, setNfPix] = useState('');
  const [nfBank, setNfBank] = useState('');
  const [nfAgency, setNfAgency] = useState('');
  const [nfAccount, setNfAccount] = useState('');
  const [nfAcctType, setNfAcctType] = useState('CC');
  const [saveToFav, setSaveToFav] = useState(false);

  const handleStartSplitFlow = (txIds: Set<string>) => {
    setSelectedTxIds(txIds);
    setIsSplitFlowOpen(true);
  };

  const handleCloseSplitFlow = () => {
    setIsSplitFlowOpen(false);
    setSelectedTxIds(new Set());
    setSelectMode(false);
  };

  const formatBRL = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const handleSaveBeneficiary = () => {
    if (!nfName.trim()) {
      alert('Informe o nome do favorecido.');
      return;
    }
    if (!nfDoc.trim()) {
      alert('Informe o documento (CPF/CNPJ).');
      return;
    }
    if (benefTab === 'pix' && !nfPix.trim()) {
      alert('Informe a chave PIX.');
      return;
    }
    if (benefTab === 'bank' && (!nfBank || !nfAgency || !nfAccount)) {
      alert('Preencha todos os dados bancários.');
      return;
    }

    const COLORS = ['#059669', '#7c3aed', '#0284c7', '#d97706', '#db2777', '#4338ca', '#065f46'];
    const newRecipient = {
      id: 'r-' + Date.now(),
      name: nfName.trim(),
      doc: nfDoc.trim(),
      pix: benefTab === 'pix' ? nfPix.trim() : null,
      bank: benefTab === 'bank' ? nfBank : null,
      agency: benefTab === 'bank' ? nfAgency.trim() : null,
      account: benefTab === 'bank' ? nfAccount.trim() : null,
      color: COLORS[recipients.length % COLORS.length]
    };

    addRecipient(newRecipient);
    setIsNewBeneficiaryOpen(false);

    // Reset Form
    setNfName('');
    setNfDoc('');
    setNfPix('');
    setNfBank('');
    setNfAgency('');
    setNfAccount('');
    setSaveToFav(false);
  };

  return (
    <div className="w-full max-w-[430px] min-h-[750px] max-h-[880px] bg-white rounded-[40px] shadow-2xl overflow-hidden border-[10px] border-neutral-900 flex flex-col relative font-sans">
      
      {/* Mobile Shell Status Bar */}
      <div className="h-6 bg-black text-white px-6 pt-1 flex justify-between items-center text-[10px] font-bold shrink-0 select-none">
        <span>B1 MOBILE</span>
        <div className="w-16 h-3.5 bg-neutral-900 rounded-full mx-auto" /> {/* Dynamic notch */}
        <div className="flex items-center gap-1.5">
          <span>5G</span>
          <span>100%</span>
        </div>
      </div>

      {/* Screen Body Router */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {isSplitFlowOpen ? (
          <SplitFlow 
            selectedTxIds={selectedTxIds}
            onClose={handleCloseSplitFlow}
            onOpenNewBeneficiary={() => setIsNewBeneficiaryOpen(true)}
          />
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeTab 
                onSwitchTab={setActiveTab}
                onOpenVouchers={() => setIsVouchersOpen(true)}
                onStartSplitSelection={() => {
                  setActiveTab('transactions');
                  setSelectMode(true);
                }}
              />
            )}
            {activeTab === 'transactions' && (
              <TransactionsTab 
                onStartSplitFlow={handleStartSplitFlow}
                selectMode={selectMode}
                setSelectMode={setSelectMode}
                selectedTxIds={selectedTxIds}
                setSelectedTxIds={setSelectedTxIds}
              />
            )}
            {activeTab === 'agenda' && <AgendaTab />}
            {activeTab === 'plans' && <PlansTab />}

            {/* Bottom Simulated Navigation */}
            <nav className="absolute bottom-0 left-0 right-0 h-16 bg-white border-t border-neutral-200 grid grid-cols-4 z-40 shadow-lg">
              <button 
                onClick={() => { setActiveTab('home'); handleCloseSplitFlow(); }}
                className={`flex flex-col items-center justify-center gap-0.5 border-none bg-transparent cursor-pointer transition ${activeTab === 'home' ? 'text-black' : 'text-neutral-400 hover:text-neutral-600'}`}
              >
                <Home size={18} />
                <span className="text-[9px] font-bold">Home</span>
              </button>
              <button 
                onClick={() => { setActiveTab('transactions'); handleCloseSplitFlow(); }}
                className={`flex flex-col items-center justify-center gap-0.5 border-none bg-transparent cursor-pointer transition relative ${activeTab === 'transactions' ? 'text-black' : 'text-neutral-400 hover:text-neutral-600'}`}
              >
                <CreditCard size={18} />
                <span className="text-[9px] font-bold">Vendas</span>
              </button>
              <button 
                onClick={() => { setActiveTab('agenda'); handleCloseSplitFlow(); }}
                className={`flex flex-col items-center justify-center gap-0.5 border-none bg-transparent cursor-pointer transition ${activeTab === 'agenda' ? 'text-black' : 'text-neutral-400 hover:text-neutral-600'}`}
              >
                <Calendar size={18} />
                <span className="text-[9px] font-bold">Agenda</span>
              </button>
              <button 
                onClick={() => { setActiveTab('plans'); handleCloseSplitFlow(); }}
                className={`flex flex-col items-center justify-center gap-0.5 border-none bg-transparent cursor-pointer transition ${activeTab === 'plans' ? 'text-black' : 'text-neutral-400 hover:text-neutral-600'}`}
              >
                <Gem size={18} />
                <span className="text-[9px] font-bold">Planos</span>
              </button>
            </nav>
          </>
        )}
      </div>

      {/* MODAL: NEW BENEFICIARY */}
      <div className={`fixed inset-0 bg-black/60 backdrop-blur-[1px] flex items-end justify-center z-50 transition-all duration-300 ${isNewBeneficiaryOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
        <div className={`bg-neutral-50 rounded-t-[24px] w-full max-w-[430px] p-5 pb-6 border-t border-neutral-200 transition-all duration-300 ${isNewBeneficiaryOpen ? 'translate-y-0' : 'translate-y-full'}`}>
          <div className="w-10 h-1 bg-neutral-300 rounded-full mx-auto mb-4" />
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-black text-neutral-900">Novo Favorecido</h3>
            <button 
              onClick={() => setIsNewBeneficiaryOpen(false)}
              className="w-7 h-7 rounded-full bg-neutral-200 flex items-center justify-center hover:bg-neutral-300 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>

          <div className="flex bg-neutral-200/60 p-0.5 rounded-xl mb-4 font-bold">
            <button 
              onClick={() => setBenefTab('pix')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${benefTab === 'pix' ? 'bg-white text-black shadow-sm' : 'bg-transparent text-neutral-500'}`}
            >
              Chave PIX
            </button>
            <button 
              onClick={() => setBenefTab('bank')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${benefTab === 'bank' ? 'bg-white text-black shadow-sm' : 'bg-transparent text-neutral-500'}`}
            >
              Dados Bancários
            </button>
          </div>

          <div className="space-y-3 mb-5">
            <div>
              <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wide block mb-1">Nome completo / Razão social</label>
              <input 
                type="text" 
                placeholder="Ex: Maria Oliveira Santos"
                value={nfName}
                onChange={(e) => setNfName(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs sm:text-sm text-neutral-900 placeholder-neutral-300 outline-none focus:border-black"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-1">
                <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wide block mb-1">Tipo Doc</label>
                <select 
                  value={nfDocType}
                  onChange={(e) => setNfDocType(e.target.value as 'cpf' | 'cnpj')}
                  className="w-full px-2.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs sm:text-sm text-neutral-900 outline-none focus:border-black"
                >
                  <option value="cpf">CPF</option>
                  <option value="cnpj">CNPJ</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wide block mb-1">Documento</label>
                <input 
                  type="text" 
                  placeholder={nfDocType === 'cpf' ? '000.000.000-00' : '00.000.000/0001-00'}
                  value={nfDoc}
                  onChange={(e) => setNfDoc(e.target.value)}
                  className="w-full px-3 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs sm:text-sm text-neutral-900 placeholder-neutral-300 outline-none focus:border-black font-mono"
                />
              </div>
            </div>

            {/* PIX Form */}
            {benefTab === 'pix' && (
              <div>
                <div className="flex gap-1.5 mb-2.5">
                  {(['cpf_cnpj', 'email', 'phone', 'random'] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setPixType(type)}
                      className={`px-2 py-1.5 border rounded-lg text-[9px] font-extrabold uppercase transition cursor-pointer ${pixType === type ? 'bg-black text-white border-black' : 'bg-white text-neutral-500 border-neutral-200'}`}
                    >
                      {type === 'cpf_cnpj' ? 'CPF/CNPJ' : type === 'email' ? 'Email' : type === 'phone' ? 'Celular' : 'Chave Aleatória'}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wide block mb-1">Chave PIX</label>
                  <input 
                    type="text" 
                    placeholder="Digite a chave PIX"
                    value={nfPix}
                    onChange={(e) => setNfPix(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs sm:text-sm text-neutral-900 placeholder-neutral-300 outline-none focus:border-black font-mono"
                  />
                </div>
              </div>
            )}

            {/* Bank Form */}
            {benefTab === 'bank' && (
              <div className="space-y-3 pt-1 border-t border-neutral-100">
                <div>
                  <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wide block mb-1">Banco / Instituição</label>
                  <select 
                    value={nfBank}
                    onChange={(e) => setNfBank(e.target.value)}
                    className="w-full px-2.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs sm:text-sm text-neutral-900 outline-none focus:border-black"
                  >
                    <option value="">Selecione o banco</option>
                    <option value="260">260 – Nubank</option>
                    <option value="341">341 – Itaú</option>
                    <option value="237">237 – Bradesco</option>
                    <option value="001">001 – Banco do Brasil</option>
                    <option value="077">077 – Inter</option>
                    <option value="033">033 – Santander</option>
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wide block mb-1">Agência</label>
                    <input 
                      type="text" 
                      placeholder="0001"
                      value={nfAgency}
                      onChange={(e) => setNfAgency(e.target.value)}
                      className="w-full px-2.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs text-neutral-900 placeholder-neutral-300 outline-none focus:border-black font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wide block mb-1">Tipo</label>
                    <select 
                      value={nfAcctType}
                      onChange={(e) => setNfAcctType(e.target.value)}
                      className="w-full px-2 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:border-black"
                    >
                      <option value="CC">Corrente</option>
                      <option value="CP">Poupança</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wide block mb-1">Conta</label>
                    <input 
                      type="text" 
                      placeholder="12345-6"
                      value={nfAccount}
                      onChange={(e) => setNfAccount(e.target.value)}
                      className="w-full px-2.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs text-neutral-900 placeholder-neutral-300 outline-none focus:border-black font-mono"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-between items-center bg-white border border-neutral-100 rounded-xl p-3 mb-4">
            <div>
              <div className="text-xs font-bold text-neutral-900">Salvar nos Favoritos</div>
              <div className="text-[10px] text-neutral-400 mt-0.5">Disponível para splits rápidos</div>
            </div>
            <button 
              onClick={() => setSaveToFav(!saveToFav)}
              className={`w-10 h-6 rounded-full transition-colors flex items-center p-0.5 cursor-pointer ${saveToFav ? 'bg-black' : 'bg-neutral-300'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow transition-all duration-200 ${saveToFav ? 'translate-x-4' : 'translate-x-0'}`} />
            </button>
          </div>

          <button 
            onClick={handleSaveBeneficiary}
            className="w-full py-4 bg-black text-white rounded-xl text-xs font-black uppercase tracking-wider text-center cursor-pointer hover:bg-neutral-900"
          >
            Confirmar e Salvar ✓
          </button>
        </div>
      </div>

      {/* MODAL: COMPROVANTES / VOUCHERS LIST */}
      <div className={`fixed inset-0 bg-black/60 backdrop-blur-[1px] flex items-end justify-center z-50 transition-all duration-300 ${isVouchersOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
        <div className={`bg-neutral-50 rounded-t-[24px] w-full max-w-[430px] max-h-[80vh] overflow-y-auto p-5 pb-6 border-t border-neutral-200 transition-all duration-300 ${isVouchersOpen ? 'translate-y-0' : 'translate-y-full'}`}>
          <div className="w-10 h-1 bg-neutral-300 rounded-full mx-auto mb-4" />
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-black text-neutral-900">Comprovantes de Split</h3>
            <button 
              onClick={() => setIsVouchersOpen(false)}
              className="w-7 h-7 rounded-full bg-neutral-200 flex items-center justify-center hover:bg-neutral-300 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {splitHistory.map((history) => (
              <div key={history.id} className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-sm">
                <div className="flex justify-between items-center mb-2.5">
                  <span className="text-base font-black text-neutral-900">{formatBRL(history.total)}</span>
                  <span className="text-[10px] text-neutral-400">{history.date}</span>
                </div>
                <div className="text-xs text-neutral-500 font-semibold mb-2">
                  {history.participants.map(p => p.recipient.name).join(' · ')}
                </div>
                <div className="flex justify-between items-center text-[10px] font-mono text-neutral-400 border-t border-neutral-100 pt-2.5 mt-1">
                  <span>Protocolo: {history.protocol}</span>
                  <span className="font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded uppercase">PROCESSADO</span>
                </div>
              </div>
            ))}

            {splitHistory.length === 0 && (
              <div className="text-center py-12 text-neutral-400 text-xs">
                Nenhum split realizado ainda nesta sessão.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
