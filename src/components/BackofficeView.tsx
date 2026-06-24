import React, { useState } from 'react';
import { useApp } from '../state/AppContext';
import { 
  BarChart3, Scissors, FileText, FolderSync, Settings, Users, 
  Percent, CircleCheck, AlertTriangle, Play, RefreshCw, Plus, 
  HelpCircle, ShieldCheck, Mail, Database, CreditCard, ChevronRight,
  TrendingUp, Activity, Lock, Key, Calendar
} from 'lucide-react';
import { WhiteLabel, Partner, Plan, Transaction } from '../types';

export const BackofficeView: React.FC = () => {
  const { 
    transactions, recipients, wlData, plans, serviceFee, logs, 
    splitHistory, partners, updatePlans, updateServiceFee, 
    updateWhiteLabels, updatePartners, clearLogs, addLog 
  } = useApp();

  const [activePanel, setActiveTab] = useState<
    'dashboard' | 'splits' | 'dimp' | 'slc' | 'api-config' | 'billing' | 'users' | 'plans' | 'settings'
  >('dashboard');

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Tab inner routes
  const [splitSubTab, setSplitSubTab] = useState<'unit' | 'batch' | 'pending'>('unit');
  const [userSubTab, setUserSubTab] = useState<'wl' | 'sub-wl' | 'wl-hierarchy' | 'list' | 'permissions'>('wl');
  const [apiSubTab, setApiSubTab] = useState<'pricing' | 'partners'>('pricing');

  // Modal control states
  const [isWlModalOpen, setIsWlModalOpen] = useState(false);
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isEditWlModalOpen, setIsEditWlModalOpen] = useState(false);
  const [selectedWlToEdit, setSelectedWlToEdit] = useState<WhiteLabel | null>(null);

  // DIMP Form state
  const [dimpStart, setDimpStart] = useState('2026-06-01');
  const [dimpEnd, setDimpEnd] = useState('2026-06-30');
  const [dimpMode, setDimpEndMode] = useState<'LOTE' | 'INDIVIDUAL'>('LOTE');
  const [dimpGenerated, setDimpGenerated] = useState(false);
  const [dimpShowCsv, setDimpShowCsv] = useState(false);

  // Billing month state
  const [billingMonth, setBillingMonth] = useState('jun');

  // Plan Editor state
  const [editingPlanIndex, setEditingPlanIndex] = useState<number | null>(null);
  const [showAddPlanForm, setShowAddPlanForm] = useState(false);
  const [planForm, setPlanForm] = useState<{
    name: string;
    price: number;
    color: string;
    cobranca: 'mensal' | 'por_operacao';
    features: string;
    pixCashOut: number;
    splitFee: number;
    antecip: number;
    isCurrent: boolean;
  }>({
    name: '',
    price: 0,
    color: '#3B82F6',
    cobranca: 'mensal',
    features: '',
    pixCashOut: 1.00,
    splitFee: 0.50,
    antecip: 1.89,
    isCurrent: false,
  });

  const handleEditPlan = (idx: number) => {
    const p = plans[idx];
    setEditingPlanIndex(idx);
    setShowAddPlanForm(false);
    setPlanForm({
      name: p.name,
      price: p.price,
      color: p.color || '#3B82F6',
      cobranca: p.cobranca,
      features: p.features.join(', '),
      pixCashOut: p.pixCashOut,
      splitFee: p.splitFee,
      antecip: p.antecip,
      isCurrent: !!p.isCurrent,
    });
  };

  const resetPlanForm = () => {
    setPlanForm({
      name: '',
      price: 0,
      color: '#3B82F6',
      cobranca: 'mensal',
      features: '',
      pixCashOut: 1.00,
      splitFee: 0.50,
      antecip: 1.89,
      isCurrent: false,
    });
  };

  const handleSavePlan = () => {
    if (!planForm.name.trim()) {
      alert('Por favor, informe o nome do plano.');
      return;
    }
    const featuresArray = planForm.features
      .split(',')
      .map(f => f.trim())
      .filter(f => f.length > 0);

    const updatedPlan: Plan = {
      name: planForm.name,
      price: planForm.price,
      color: planForm.color,
      cobranca: planForm.cobranca,
      features: featuresArray,
      pixCashOut: planForm.pixCashOut,
      splitFee: planForm.splitFee,
      antecip: planForm.antecip,
      isCurrent: planForm.isCurrent,
    };

    let newPlans = [...plans];
    if (planForm.isCurrent) {
      newPlans = newPlans.map(p => ({ ...p, isCurrent: false }));
    }

    if (editingPlanIndex !== null) {
      newPlans[editingPlanIndex] = updatedPlan;
      addLog('SISTEMA', `Plano B2C "${updatedPlan.name}" atualizado com sucesso.`, 'SUCESSO');
    } else {
      newPlans.push(updatedPlan);
      addLog('SISTEMA', `Novo Plano B2C "${updatedPlan.name}" cadastrado com sucesso.`, 'SUCESSO');
    }

    if (!newPlans.some(p => p.isCurrent) && newPlans.length > 0) {
      newPlans[0].isCurrent = true;
    }

    updatePlans(newPlans);
    setEditingPlanIndex(null);
    setShowAddPlanForm(false);
    resetPlanForm();
  };

  const handleDeletePlan = (idx: number) => {
    if (plans.length <= 1) {
      alert('Você precisa manter pelo menos um plano cadastrado.');
      return;
    }
    const planToDelete = plans[idx];
    if (confirm(`Tem certeza que deseja excluir o plano "${planToDelete.name}"?`)) {
      const nextPlans = plans.filter((_, i) => i !== idx);
      if (planToDelete.isCurrent && nextPlans.length > 0) {
        nextPlans[0].isCurrent = true;
      }
      updatePlans(nextPlans);
      addLog('SISTEMA', `Plano B2C "${planToDelete.name}" excluído.`, 'AVISO');
    }
  };

  // Simulator state
  const [simSplit, setSimSplit] = useState(80000);
  const [simDimp, setSimDimp] = useState(200);
  const [simSlc, setSimSlc] = useState(30);
  const [simMgm, setSimMgm] = useState(15000);

  // Pricing Volumetric tiers state
  const [tiers, setTiers] = useState([
    { label: 'Até 50.000', min: 0, max: 50000, price: 0.10, markup: 0.02 },
    { label: '50.001–150.000', min: 50001, max: 150000, price: 0.09, markup: 0.02 },
    { label: '150.001–500.000', min: 150001, max: 500000, price: 0.08, markup: 0.02 },
    { label: '500.001–1.000.000', min: 500001, max: 1000000, price: 0.07, markup: 0.015 },
    { label: '1.000.001–1.500.000', min: 1000001, max: 1500000, price: 0.06, markup: 0.01 },
    { label: 'Acima de 1.500.000', min: 1500001, max: Infinity, price: 0.05, markup: 0.01 },
  ]);

  // Form states for creating items
  const [nwlName, setNwlName] = useState('');
  const [nwlCnpj, setNwlCnpj] = useState('');
  const [nwlEmail, setNwlEmail] = useState('');
  const [nwlParent, setNwlParent] = useState<string | null>(null);
  const [nwlB1Split, setNwlB1Split] = useState(0.15);
  const [nwlB1Dimp, setNwlB1Dimp] = useState(0.03);
  const [nwlB1Slc, setNwlB1Slc] = useState(0.02);
  const [nwlB1Mgm, setNwlB1Mgm] = useState(5000);
  const [nwlWlSplit, setNwlWlSplit] = useState(0.30);
  const [nwlWlDimp, setNwlWlDimp] = useState(0.05);
  const [nwlWlSlc, setNwlWlSlc] = useState(0.04);

  // Edit WL form states
  const [ewlB1Split, setEwlB1Split] = useState(0.15);
  const [ewlB1Dimp, setEwlB1Dimp] = useState(0.03);
  const [ewlB1Slc, setEwlB1Slc] = useState(0.02);
  const [ewlB1Mgm, setEwlB1Mgm] = useState(5000);
  const [ewlWlSplit, setEwlWlSplit] = useState(0.30);
  const [ewlWlDimp, setEwlWlDimp] = useState(0.05);
  const [ewlWlSlc, setEwlWlSlc] = useState(0.04);

  // New partner states
  const [npName, setNpName] = useState('');
  const [npCnpj, setNpCnpj] = useState('');
  const [npEmail, setNpEmail] = useState('');
  const [npMgm, setNpMgm] = useState(15000);
  const [npDiscount, setNpDiscount] = useState(0);
  const [npSla, setNpSla] = useState<'standard' | 'prioritario' | 'dedicado'>('standard');

  // Internal users list
  const [users, setUsers] = useState([
    { name: 'João Silva', email: 'joao.silva@b1pay.com', role: 'superadmin', lastAccess: 'Agora', status: 'active', twofa: true },
    { name: 'Ana Cardoso', email: 'ana.cardoso@b1pay.com', role: 'admin', lastAccess: 'há 2h', status: 'active', twofa: true },
    { name: 'Pedro Nunes', email: 'pedro.nunes@b1pay.com', role: 'admin', lastAccess: 'há 1d', status: 'active', twofa: false },
    { name: 'Carla Moura', email: 'carla.moura@b1pay.com', role: 'operator', lastAccess: 'há 3h', status: 'active', twofa: true },
    { name: 'Diego Alves', email: 'diego.alves@b1pay.com', role: 'operator', lastAccess: 'há 5d', status: 'active', twofa: false },
    { name: 'Fernanda Rios', email: 'fernanda.rios@b1pay.com', role: 'viewer', lastAccess: 'há 12d', status: 'inactive', twofa: false },
  ]);

  // New user states
  const [nuName, setNuName] = useState('');
  const [nuLast, setNuLast] = useState('');
  const [nuEmail, setNuEmail] = useState('');
  const [nuRole, setNuRole] = useState<'admin' | 'operator' | 'viewer'>('admin');
  const [nuDept, setNuDept] = useState('Financeiro');

  // MDR Rates Matrix
  const [mdrRates, setMdrRates] = useState([
    { brand: 'Visa', deb: 1.49, c1: 1.99, c26: 2.69, c712: 3.49, antecip: 1.89 },
    { brand: 'Mastercard', deb: 1.49, c1: 1.99, c26: 2.79, c712: 3.59, antecip: 1.89 },
    { brand: 'Elo', deb: 1.59, c1: 2.09, c26: 3.09, c712: 3.79, antecip: 1.89 },
    { brand: 'Amex', deb: null, c1: 2.39, c26: 3.39, c712: 4.19, antecip: 1.89 },
    { brand: 'Cabal', deb: 1.69, c1: 2.19, c26: 3.19, c712: 3.99, antecip: 1.89 },
    { brand: 'PIX', deb: 0.99, c1: null, c26: null, c712: null, antecip: null },
  ]);

  // Format Helper
  const formatBRL = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const getTierPriceForTx = (txCount: number) => {
    const tier = tiers.find(t => txCount >= t.min && (t.max === Infinity || txCount <= t.max)) || tiers[0];
    return tier.price;
  };

  const getTierLabelForTx = (txCount: number) => {
    const tier = tiers.find(t => txCount >= t.min && (t.max === Infinity || txCount <= t.max)) || tiers[0];
    return tier.label;
  };

  const handleSavePricing = () => {
    addLog('SISTEMA', 'Tabela de preços volumétrica atualizada no sistema B1 Infrastructure.', 'SUCESSO');
    alert('Tabela de preços de volumetria progressiva salva com sucesso!');
  };

  const handleCloseWlModal = () => {
    setIsWlModalOpen(false);
    setNwlName('');
    setNwlCnpj('');
    setNwlEmail('');
    setNwlParent(null);
  };

  const handleCreateWl = () => {
    if (!nwlName.trim() || !nwlCnpj.trim()) {
      alert('Razão Social e CNPJ são obrigatórios.');
      return;
    }

    const newWL: WhiteLabel = {
      id: 'wl-' + Date.now(),
      parentId: nwlParent,
      name: nwlName.trim(),
      cnpj: nwlCnpj.trim(),
      email: nwlEmail.trim(),
      status: 'active',
      createdAt: new Date().toLocaleDateString('pt-BR'),
      b1Split: nwlB1Split,
      b1Dimp: nwlB1Dimp,
      b1Slc: nwlB1Slc,
      b1Mgm: nwlB1Mgm,
      wlSplit: nwlWlSplit,
      wlDimp: nwlWlDimp,
      wlSlc: nwlWlSlc,
      subWls: 0,
      clients: 0
    };

    const nextList = [...wlData, newWL];
    updateWhiteLabels(nextList);
    addLog('COMPLIANCE', `Novo White Label registrado: ${newWL.name}. CNPJ: ${newWL.cnpj}`, 'SUCESSO');
    handleCloseWlModal();
    alert(`White Label "${newWL.name}" criado com sucesso!`);
  };

  const handleOpenEditWl = (wl: WhiteLabel) => {
    setSelectedWlToEdit(wl);
    setEwlB1Split(wl.b1Split);
    setEwlB1Dimp(wl.b1Dimp);
    setEwlB1Slc(wl.b1Slc);
    setEwlB1Mgm(wl.b1Mgm);
    setEwlWlSplit(wl.wlSplit);
    setEwlWlDimp(wl.wlDimp);
    setEwlWlSlc(wl.wlSlc);
    setIsEditWlModalOpen(true);
  };

  const handleSaveEditWl = () => {
    if (!selectedWlToEdit) return;
    const nextList = wlData.map(w => {
      if (w.id === selectedWlToEdit.id) {
        return {
          ...w,
          b1Split: ewlB1Split,
          b1Dimp: ewlB1Dimp,
          b1Slc: ewlB1Slc,
          b1Mgm: ewlB1Mgm,
          wlSplit: ewlWlSplit,
          wlDimp: ewlWlDimp,
          wlSlc: ewlWlSlc
        };
      }
      return w;
    });
    updateWhiteLabels(nextList);
    addLog('COMPLIANCE', `Configurações de precificação atualizadas para WL: ${selectedWlToEdit.name}`, 'SUCESSO');
    setIsEditWlModalOpen(false);
    setSelectedWlToEdit(null);
    alert('Configurações de precificação salvas!');
  };

  const handleCreatePartner = () => {
    if (!npName.trim() || !npCnpj.trim()) {
      alert('Razão Social e CNPJ são obrigatórios.');
      return;
    }

    const newPartner: Partner = {
      id: 'p-' + Date.now(),
      name: npName.trim(),
      cnpj: npCnpj.trim(),
      key: 'sk_live_' + Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10),
      splitTx: 0,
      dimpUn: 0,
      slcLots: 0,
      mgm: npMgm,
      discount: npDiscount,
      sla: npSla,
      status: 'active',
      billStatus: 'not-billed'
    };

    updatePartners([...partners, newPartner]);
    addLog('SISTEMA', `Novo parceiro comercial adicionado: ${newPartner.name}. Chave de API gerada.`, 'SUCESSO');
    setIsPartnerModalOpen(false);
    setNpName('');
    setNpCnpj('');
    setNpEmail('');
    setNpMgm(15000);
    setNpDiscount(0);
    alert(`Parceiro "${newPartner.name}" criado com sucesso!`);
  };

  const handleCreateUser = () => {
    if (!nuName.trim() || !nuEmail.trim()) {
      alert('Nome e Email são obrigatórios.');
      return;
    }
    const newUser = {
      name: nuName + ' ' + nuLast,
      email: nuEmail,
      role: nuRole,
      lastAccess: 'Nunca',
      status: 'active',
      twofa: false
    };
    setUsers([...users, newUser]);
    addLog('SEGURANÇA', `Usuário interno convidado: ${newUser.name} (${newUser.email}).`, 'INFO');
    setIsUserModalOpen(false);
    setNuName('');
    setNuLast('');
    setNuEmail('');
    alert('Convite de acesso enviado ao e-mail do usuário!');
  };

  const handleTogglePartnerStatus = (partnerId: string) => {
    const nextList = partners.map(p => {
      if (p.id === partnerId) {
        const nextStatus = p.status === 'active' ? 'inactive' : 'active';
        addLog('SISTEMA', `Status de parceiro ${p.name} alterado para: ${nextStatus.toUpperCase()}`, 'AVISO');
        return { ...p, status: nextStatus as 'active' | 'inactive' };
      }
      return p;
    });
    updatePartners(nextList);
  };

  // Pricing simulated calculator maths
  const calculatedSplit = simSplit * getTierPriceForTx(simSplit);
  const calculatedDimp = simDimp * serviceFee.dimp;
  const calculatedSlc = simSlc * 0.03;
  const calculatedTotal = calculatedSplit + calculatedDimp + calculatedSlc;
  const calculatedAPagar = calculatedTotal >= simMgm ? calculatedTotal : simMgm;
  const calculatedExcedente = Math.max(0, calculatedTotal - simMgm);

  return (
    <div className="flex flex-1 min-h-[750px] max-h-[880px] bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden shadow-lg font-sans">
      
      {/* SIDEBAR NAVIGATION */}
      <nav className={`bg-white border-r border-slate-200/80 transition-all duration-300 flex flex-col shrink-0 text-slate-800 ${sidebarCollapsed ? 'w-16' : 'w-56'}`}>
        <div className="h-14 flex items-center px-4 gap-2 border-b border-slate-100 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-xs shadow-sm shadow-blue-500/20">B1</div>
          {!sidebarCollapsed && <span className="font-extrabold text-sm tracking-tight text-slate-900">B1 Pay <span className="text-blue-600 font-extrabold">Backoffice</span></span>}
        </div>

        <div className="flex-1 py-4 overflow-y-auto space-y-5">
          <div>
            {!sidebarCollapsed && <span className="text-[9px] font-bold tracking-widest text-slate-400 uppercase px-4 block mb-2">Principal</span>}
            <div className="space-y-0.5">
              <button 
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center px-4 py-2.5 text-xs font-bold gap-3 transition cursor-pointer text-left border-none bg-transparent ${activePanel === 'dashboard' ? 'text-blue-600 bg-blue-50/80 border-l-4 border-blue-500' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/80 border-l-4 border-transparent'}`}
              >
                <BarChart3 size={16} />
                {!sidebarCollapsed && <span>Dashboard</span>}
              </button>
              <button 
                onClick={() => setActiveTab('splits')}
                className={`w-full flex items-center px-4 py-2.5 text-xs font-bold gap-3 transition cursor-pointer text-left border-none bg-transparent ${activePanel === 'splits' ? 'text-blue-600 bg-blue-50/80 border-l-4 border-blue-500' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/80 border-l-4 border-transparent'}`}
              >
                <Scissors size={16} />
                {!sidebarCollapsed && <span>Splits & Lotes</span>}
              </button>
              <button 
                onClick={() => setActiveTab('dimp')}
                className={`w-full flex items-center px-4 py-2.5 text-xs font-bold gap-3 transition cursor-pointer text-left border-none bg-transparent ${activePanel === 'dimp' ? 'text-blue-600 bg-blue-50/80 border-l-4 border-blue-500' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/80 border-l-4 border-transparent'}`}
              >
                <FileText size={16} />
                {!sidebarCollapsed && <span>DIMP Layout</span>}
              </button>
              <button 
                onClick={() => setActiveTab('slc')}
                className={`w-full flex items-center px-4 py-2.5 text-xs font-bold gap-3 transition cursor-pointer text-left border-none bg-transparent ${activePanel === 'slc' ? 'text-blue-600 bg-blue-50/80 border-l-4 border-blue-500' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/80 border-l-4 border-transparent'}`}
              >
                <FolderSync size={16} />
                {!sidebarCollapsed && <span>Clearing SLC/CIP</span>}
              </button>
            </div>
          </div>

          <div>
            {!sidebarCollapsed && <span className="text-[9px] font-bold tracking-widest text-slate-400 uppercase px-4 block mb-2">API & Cobrança</span>}
            <div className="space-y-0.5">
              <button 
                onClick={() => setActiveTab('api-config')}
                className={`w-full flex items-center px-4 py-2.5 text-xs font-bold gap-3 transition cursor-pointer text-left border-none bg-transparent ${activePanel === 'api-config' ? 'text-blue-600 bg-blue-50/80 border-l-4 border-blue-500' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/80 border-l-4 border-transparent'}`}
              >
                <Settings size={16} />
                {!sidebarCollapsed && <span>Configurações API</span>}
              </button>
              <button 
                onClick={() => setActiveTab('billing')}
                className={`w-full flex items-center px-4 py-2.5 text-xs font-bold gap-3 transition cursor-pointer text-left border-none bg-transparent ${activePanel === 'billing' ? 'text-blue-600 bg-blue-50/80 border-l-4 border-blue-500' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/80 border-l-4 border-transparent'}`}
              >
                <Database size={16} />
                {!sidebarCollapsed && <span>Faturamento MGM</span>}
              </button>
            </div>
          </div>

          <div>
            {!sidebarCollapsed && <span className="text-[9px] font-bold tracking-widest text-slate-400 uppercase px-4 block mb-2">Config Gerais</span>}
            <div className="space-y-0.5">
              <button 
                onClick={() => setActiveTab('users')}
                className={`w-full flex items-center px-4 py-2.5 text-xs font-bold gap-3 transition cursor-pointer text-left border-none bg-transparent ${activePanel === 'users' ? 'text-blue-600 bg-blue-50/80 border-l-4 border-blue-500' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/80 border-l-4 border-transparent'}`}
              >
                <Users size={16} />
                {!sidebarCollapsed && <span>Usuários & WL</span>}
              </button>
              <button 
                onClick={() => setActiveTab('plans')}
                className={`w-full flex items-center px-4 py-2.5 text-xs font-bold gap-3 transition cursor-pointer text-left border-none bg-transparent ${activePanel === 'plans' ? 'text-blue-600 bg-blue-50/80 border-l-4 border-blue-500' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/80 border-l-4 border-transparent'}`}
              >
                <Percent size={16} />
                {!sidebarCollapsed && <span>Planos & Tarifas</span>}
              </button>
            </div>
          </div>
        </div>

        <button 
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="h-10 text-center text-xs font-bold text-slate-400 border-t border-slate-100 cursor-pointer bg-transparent hover:text-slate-800 hover:bg-slate-50"
        >
          {sidebarCollapsed ? '▶' : '◀ Recolher Menu'}
        </button>
      </nav>

      {/* VIEWPORT AREA */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-50">
        
        {/* HEADER TOPBAR */}
        <header className="h-14 border-b border-slate-200 bg-white flex items-center px-6 justify-between shrink-0 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-extrabold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-lg border border-emerald-200/50">PRODUÇÃO</span>
            <span className="text-xs text-slate-400 font-semibold font-mono">UTC: {new Date().toISOString().slice(11,19)}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-xs font-extrabold text-slate-800">João Silva</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">SUPER ADMINISTRADOR</div>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center font-black text-xs shadow-2xs">JS</div>
          </div>
        </header>

        {/* INNER VIEWPORT SCROLL CONTAINER */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* ══════ DASHBOARD PANEL ══════ */}
          {activePanel === 'dashboard' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black text-neutral-900 tracking-tight">Dashboard</h1>
                <p className="text-xs text-neutral-400 mt-1 font-semibold">Monitoramento em tempo real do ecossistema B1 Pay</p>
              </div>

              {/* STATS ROW */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4">
                <div className="bg-white border border-neutral-200 p-4 rounded-2xl">
                  <span className="text-[9px] font-black uppercase text-neutral-400 tracking-wider">Volume Processado</span>
                  <div className="text-2xl font-black text-neutral-900 mt-1">R$ 2,4M</div>
                  <span className="text-[10px] text-emerald-600 font-bold block mt-1">↑ +18% vs mês ant.</span>
                </div>
                <div className="bg-white border border-neutral-200 p-4 rounded-2xl">
                  <span className="text-[9px] font-black uppercase text-neutral-400 tracking-wider">Splits Enviados</span>
                  <div className="text-2xl font-black text-neutral-900 mt-1">{14230 + splitHistory.length}</div>
                  <span className="text-[10px] text-emerald-600 font-bold block mt-1">↑ +9% vs mês ant.</span>
                </div>
                <div className="bg-white border border-neutral-200 p-4 rounded-2xl">
                  <span className="text-[9px] font-black uppercase text-neutral-400 tracking-wider">Receita API</span>
                  <div className="text-2xl font-black text-emerald-600 mt-1">R$ 38.420</div>
                  <span className="text-[10px] text-emerald-600 font-bold block mt-1">↑ +32% vs mês ant.</span>
                </div>
                <div className="bg-white border border-neutral-200 p-4 rounded-2xl">
                  <span className="text-[9px] font-black uppercase text-neutral-400 tracking-wider">WL & Sub-WL Ativos</span>
                  <div className="text-2xl font-black text-neutral-900 mt-1">{wlData.filter(w => w.status === 'active').length}</div>
                  <span className="text-[10px] text-neutral-400 font-semibold block mt-1">{wlData.length} cadastrados</span>
                </div>
                <div className="bg-white border border-neutral-200 p-4 rounded-2xl">
                  <span className="text-[9px] font-black uppercase text-neutral-400 tracking-wider">Taxa de Erro</span>
                  <div className="text-2xl font-black text-red-600 mt-1">0,3%</div>
                  <span className="text-[10px] text-neutral-400 block mt-1">Acordo SLA: 1,0%</span>
                </div>
                <div className="bg-white border border-neutral-200 p-4 rounded-2xl">
                  <span className="text-[9px] font-black uppercase text-neutral-400 tracking-wider">Latência API</span>
                  <div className="text-2xl font-black text-neutral-900 mt-1">142ms</div>
                  <span className="text-[10px] text-neutral-400 block mt-1">P99: 380ms</span>
                </div>
              </div>

              {/* CHARTS CONTAINER */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white border border-neutral-200 rounded-2xl p-5 lg:col-span-2">
                  <h3 className="font-extrabold text-neutral-800 text-sm mb-4">Volume Diário (últimos 14 dias)</h3>
                  <div className="flex items-end gap-1.5 h-32 pt-4">
                    {[82, 91, 67, 110, 98, 140, 88, 102, 75, 118, 142, 99, 128, 160].map((v, i) => (
                      <div 
                        key={i} 
                        style={{ height: `${(v / 160) * 100}%` }}
                        className="flex-1 bg-blue-500 hover:bg-blue-600 rounded-t-md transition-all cursor-pointer relative group shadow-2xs"
                      >
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap z-10 pointer-events-none shadow-sm">
                          R$ {v}k
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-[10px] text-neutral-400 font-bold mt-2">
                    <span>24/Mai</span>
                    <span>31/Mai</span>
                    <span>07/Jun</span>
                  </div>
                </div>

                <div className="bg-white border border-neutral-200 rounded-2xl p-5">
                  <h3 className="font-extrabold text-neutral-800 text-sm mb-4">Distribuição por Método</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>PIX</span>
                        <span>45%</span>
                      </div>
                      <div className="h-1.5 w-full bg-neutral-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: '45%' }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>Crédito</span>
                        <span>35%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-600 rounded-full" style={{ width: '35%' }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>Débito</span>
                        <span>20%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-slate-700 rounded-full" style={{ width: '20%' }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* LOGS PANEL */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="font-extrabold text-slate-800 text-sm">Registro de Eventos do Sistema</h3>
                  <button 
                    onClick={clearLogs}
                    className="text-xs text-red-500 hover:text-red-700 font-bold bg-transparent border-none cursor-pointer"
                  >
                    Limpar Logs
                  </button>
                </div>
                <div className="divide-y divide-neutral-100 max-h-64 overflow-y-auto">
                  {logs.map((log, idx) => (
                    <div key={idx} className="flex gap-4 p-3.5 text-xs hover:bg-neutral-50/50">
                      <span className="font-mono text-neutral-400 shrink-0 w-16">{log.time}</span>
                      <span className={`px-2 py-0.5 rounded font-mono text-[9px] font-extrabold tracking-wide uppercase shrink-0 ${
                        log.cat === 'SISTEMA' ? 'bg-blue-50 text-blue-700' :
                        log.cat === 'OPERACIONAL' ? 'bg-emerald-50 text-emerald-700' :
                        log.cat === 'SEGURANÇA' ? 'bg-amber-50 text-amber-700' : 'bg-purple-50 text-purple-700'
                      }`}>
                        {log.cat}
                      </span>
                      <span className="flex-1 text-neutral-600">{log.msg}</span>
                      <span className={`font-bold text-[10px] ${
                        log.st === 'SUCESSO' ? 'text-emerald-600' :
                        log.st === 'INFO' ? 'text-blue-600' :
                        log.st === 'AVISO' ? 'text-amber-500' : 'text-red-600'
                      }`}>
                        {log.st}
                      </span>
                    </div>
                  ))}
                  {logs.length === 0 && (
                    <div className="text-center py-10 text-neutral-400 text-xs">Nenhum evento registrado.</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ══════ SPLITS & LOTES PANEL ══════ */}
          {activePanel === 'splits' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black text-neutral-900 tracking-tight">Splits & Lotes</h1>
                <p className="text-xs text-neutral-400 mt-1 font-semibold">Monitoramento e autorização manual de splits e lotes bancários</p>
              </div>

              {/* Sub tabs */}
              <div className="flex border-b border-neutral-200 gap-6">
                {(['unit', 'batch', 'pending'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setSplitSubTab(tab)}
                    className={`pb-3 font-extrabold text-xs cursor-pointer border-b-2 transition ${splitSubTab === tab ? 'border-black text-black' : 'border-transparent text-neutral-400 hover:text-neutral-700'}`}
                  >
                    {tab === 'unit' ? 'Por Unidade' : tab === 'batch' ? 'Por Lote' : 'Pendentes de Análise'}
                  </button>
                ))}
              </div>

              {splitSubTab === 'unit' && (
                <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-neutral-50 text-[9px] font-bold text-neutral-400 uppercase tracking-wider border-b border-neutral-200">
                          <th className="p-3.5">Protocolo</th>
                          <th className="p-3.5">Destinatário</th>
                          <th className="p-3.5">Instituição</th>
                          <th className="p-3.5 text-right">Valor</th>
                          <th className="p-3.5 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {splitHistory.map((sh) => (
                          <React.Fragment key={sh.id}>
                            {sh.participants.map((p, idx) => (
                              <tr key={idx} className="hover:bg-neutral-50/50">
                                <td className="p-3.5 font-mono text-neutral-500 font-bold">{sh.protocol}</td>
                                <td className="p-3.5 font-bold text-neutral-900">{p.recipient.name}</td>
                                <td className="p-3.5 text-neutral-500">{p.recipient.bank ? `${p.recipient.bank} (CC)` : 'PIX'}</td>
                                <td className="p-3.5 text-right font-extrabold text-neutral-900">{formatBRL(p.amount)}</td>
                                <td className="p-3.5 text-center">
                                  <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-extrabold">PROCESSADO</span>
                                </td>
                              </tr>
                            ))}
                          </React.Fragment>
                        ))}
                        {/* Static starting mocks as well */}
                        <tr className="hover:bg-neutral-50/50">
                          <td className="p-3.5 font-mono text-neutral-500 font-bold">#882941</td>
                          <td className="p-3.5 font-bold text-neutral-900">Mariana Almeida</td>
                          <td className="p-3.5 text-neutral-500">Nubank (260)</td>
                          <td className="p-3.5 text-right font-extrabold text-neutral-900">R$ 2.211,08</td>
                          <td className="p-3.5 text-center">
                            <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-extrabold">PROCESSADO</span>
                          </td>
                        </tr>
                        <tr className="hover:bg-neutral-50/50">
                          <td className="p-3.5 font-mono text-neutral-500 font-bold">#882942</td>
                          <td className="p-3.5 font-bold text-neutral-900">Ricardo Pereira</td>
                          <td className="p-3.5 text-neutral-500">Inter (077)</td>
                          <td className="p-3.5 text-right font-extrabold text-neutral-900">R$ 2.211,07</td>
                          <td className="p-3.5 text-center">
                            <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-extrabold">PROCESSADO</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {splitSubTab === 'batch' && (
                <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-neutral-50 text-[9px] font-bold text-neutral-400 uppercase tracking-wider border-b border-neutral-200">
                          <th className="p-3.5">Lote ID</th>
                          <th className="p-3.5 text-center">Volume Total</th>
                          <th className="p-3.5 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 text-center font-bold">
                        <tr className="hover:bg-neutral-50/50">
                          <td className="p-3.5 text-left font-mono text-neutral-900 font-bold">LOTE-2026-06-007</td>
                          <td className="p-3.5 text-neutral-900">R$ 4.422,15</td>
                          <td className="p-3.5">
                            <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-extrabold">ENVIADO SLC</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {splitTabPendingView()}
            </div>
          )}

          {/* ══════ DIMP LAYOUT PANEL ══════ */}
          {activePanel === 'dimp' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black text-neutral-900 tracking-tight">DIMP — Declaração de Informações</h1>
                <p className="text-xs text-neutral-400 mt-1 font-semibold">Geração fiscal nos padrões do CONFAZ (todas as divisões de splits)</p>
              </div>

              <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase block mb-1">Data Início</label>
                    <input 
                      type="date" 
                      value={dimpStart} 
                      onChange={(e) => setDimpStart(e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase block mb-1">Data Fim</label>
                    <input 
                      type="date" 
                      value={dimpEnd} 
                      onChange={(e) => setDimpEnd(e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase block mb-1">Modalidade</label>
                    <select 
                      value={dimpMode}
                      onChange={(e) => setDimpEndMode(e.target.value as 'LOTE' | 'INDIVIDUAL')}
                      className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-xs outline-none bg-white"
                    >
                      <option value="LOTE">LOTE (Consolidado)</option>
                      <option value="INDIVIDUAL">INDIVIDUAL (Transação)</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        setDimpGenerated(true);
                        addLog('COMPLIANCE', 'DIMP gerada com sucesso para o período selecionado.', 'SUCESSO');
                      }}
                      className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl cursor-pointer transition border-none shadow-sm"
                    >
                      📄 Gerar DIMP
                    </button>
                    {dimpGenerated && (
                      <button 
                        onClick={() => {
                          const csvText = `CÓDIGO TRANSAÇÃO;CÓDIGO CLIENTE;NOME CLIENTE;VALOR TRANSAÇÃO;DATA;CÓDIGO CAPTURA;TIPO TECNOLOGIA;N LÓGICO DE CAPTURA;TERMINAL PRÓPRIO;CNPJ;BANDEIRA;FORMA DE PAGT;PARCELA;NSU TRANSAÇÃO;COD AUT;SITUAÇÃO;IND SPLIT
1001;0912;PANIFICADORA ALFA;R$ 1200,00;01/01/2026;3;3;ABCD123;1;321099470;VISA;CRÉDITO;2;1234;1234;SUCESSO;1
1001;0912;PANIFICADORA ALFA;R$ 400,00;01/01/2026;3;3;ABCD123;1;3210994700;VISA;CRÉDITO;2;1234;1234;SUCESSO;1
1001;0912;PANIFICADORA ALFA;R$ 400,00;01/01/2026;3;3;ABCD123;1;3210994701;VISA;CRÉDITO;2;1234;1234;SUCESSO;1
1001;0912;PANIFICADORA ALFA;R$ 400,00;01/01/2026;3;3;ABCD123;1;3210994702;VISA;CRÉDITO;2;1234;1234;SUCESSO;1
1002;0913;IMPERIO DAS VARIEDADES LTDA;R$ 450,00;01/01/2026;3;3;ABCD123;1;803080100;MASTERCARD;DÉBITO;1;1234;1234;SUCESSO;1
1002;0913;IMPERIO DAS VARIEDADES LTDA;R$ 150,00;01/01/2026;3;3;ABCD123;1;8030801000;MASTERCARD;DÉBITO;1;1234;1234;SUCESSO;1
1002;0913;IMPERIO DAS VARIEDADES LTDA;R$ 150,00;01/01/2026;3;3;ABCD123;1;8030801001;MASTERCARD;DÉBITO;1;1234;1234;SUCESSO;1
1002;0913;IMPERIO DAS VARIEDADES LTDA;R$ 150,00;01/01/2026;3;3;ABCD123;1;8030801002;MASTERCARD;DÉBITO;1;1234;1234;SUCESSO;1
1003;0912;CASA DE CARNES ESTER DE LIMA CAICARAS LTDA;R$ 3000,00;01/01/2026;3;3;ABCD123;1;821888090;ELO;CRÉDITO;3;1234;1234;SUCESSO;1
1003;0912;CASA DE CARNES ESTER DE LIMA CAICARAS LTDA;R$ 1000,00;01/01/2026;3;3;ABCD123;1;8218880900;ELO;CRÉDITO;3;1234;1234;SUCESSO;1
1003;0912;CASA DE CARNES ESTER DE LIMA CAICARAS LTDA;R$ 1000,00;01/01/2026;3;3;ABCD123;1;8218880901;ELO;CRÉDITO;3;1234;1234;SUCESSO;1
1003;0912;CASA DE CARNES ESTER DE LIMA CAICARAS LTDA;R$ 1000,00;01/01/2026;3;3;ABCD123;1;8218880902;ELO;CRÉDITO;3;1234;1234;SUCESSO;1
1004;0913;PADARIA NORTE DE MINAS LTDA;R$ 1890,00;01/01/2026;3;3;ABCD123;1;577345100;VISA;DÉBITO;1;1234;1234;SUCESSO;1
1004;0913;PADARIA NORTE DE MINAS LTDA;R$ 630,00;01/01/2026;3;3;ABCD123;1;5773451000;VISA;DÉBITO;1;1234;1234;SUCESSO;1
1004;0913;PADARIA NORTE DE MINAS LTDA;R$ 630,00;01/01/2026;3;3;ABCD123;1;5773451001;VISA;DÉBITO;1;1234;1234;SUCESSO;1
1004;0913;PADARIA NORTE DE MINAS LTDA;R$ 630,00;01/01/2026;3;3;ABCD123;1;5773451002;VISA;DÉBITO;1;1234;1234;SUCESSO;1
1005;0914;SORVETARIA SORVETERIA LTDA;R$ 350,00;01/01/2026;3;3;ABCD123;1;548557250;VISA;CRÉDITO;1;1234;1234;SUCESSO;1
1005;0914;SORVETARIA SORVETERIA LTDA;R$ 116,67;01/01/2026;3;3;ABCD123;1;5485572500;VISA;CRÉDITO;1;1234;1234;SUCESSO;1
1005;0914;SORVETARIA SORVETERIA LTDA;R$ 116,67;01/01/2026;3;3;ABCD123;1;5485572501;VISA;CRÉDITO;1;1234;1234;SUCESSO;1
1005;0914;SORVETARIA SORVETERIA LTDA;R$ 116,67;01/01/2026;3;3;ABCD123;1;5485572502;VISA;CRÉDITO;1;1234;1234;SUCESSO;1
1006;0914;PANIFICADORA ALFA;R$ 2500,00;01/01/2026;3;3;ABCD123;1;321099470;MASTERCARD;CRÉDITO;6;1234;1234;SUCESSO;1
1006;0914;PANIFICADORA ALFA;R$ 833,33;01/01/2026;3;3;ABCD123;1;3210994700;MASTERCARD;CRÉDITO;6;1234;1234;SUCESSO;1
1006;0914;PANIFICADORA ALFA;R$ 833,33;01/01/2026;3;3;ABCD123;1;3210994701;MASTERCARD;CRÉDITO;6;1234;1234;SUCESSO;1
1006;0914;PANIFICADORA ALFA;R$ 833,33;01/01/2026;3;3;ABCD123;1;3210994702;MASTERCARD;CRÉDITO;6;1234;1234;SUCESSO;1`;
                          const blob = new Blob(["\uFEFF" + csvText], { type: 'text/csv;charset=utf-8;' });
                          const url = URL.createObjectURL(blob);
                          const link = document.createElement("a");
                          link.setAttribute("href", url);
                          link.setAttribute("download", `DIMP_${dimpStart}_${dimpEnd}.csv`);
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                          addLog('COMPLIANCE', 'Arquivo DIMP CSV baixado com sucesso pelo operador.', 'SUCESSO');
                        }}
                        className="py-2 px-3 border border-slate-200 hover:border-slate-400 text-xs font-bold rounded-xl bg-white text-slate-700 cursor-pointer transition shadow-2xs"
                      >
                        Baixar CSV
                      </button>
                    )}
                  </div>
                </div>

                {dimpGenerated && (
                  <div className="border border-slate-200 rounded-xl overflow-hidden mt-4 shadow-xs">
                    <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex justify-between items-center text-xs">
                      <span className="font-extrabold text-slate-700">Visualização Fiscal DIMP — Layout Oficial Semicólon (;)</span>
                      <button 
                        onClick={() => setDimpShowCsv(!dimpShowCsv)}
                        className="text-[10px] font-black text-blue-600 hover:text-blue-800 bg-transparent border-none cursor-pointer uppercase tracking-wider"
                      >
                        {dimpShowCsv ? 'Ver Tabela' : 'Ver Formato CSV'}
                      </button>
                    </div>

                    {!dimpShowCsv ? (
                      <div className="overflow-x-auto max-h-80 text-[10px]">
                        <table className="w-full text-left border-collapse min-w-[1600px]">
                          <thead>
                            <tr className="bg-slate-800 text-slate-200 font-extrabold border-b border-slate-700">
                              <th className="p-2.5 border-r border-slate-700 text-center">Seq</th>
                              <th className="p-2.5 border-r border-slate-700">Cód Transação</th>
                              <th className="p-2.5 border-r border-slate-700">Cód Cliente</th>
                              <th className="p-2.5 border-r border-slate-700">Nome Cliente</th>
                              <th className="p-2.5 border-r border-slate-700 text-right">Valor Transação</th>
                              <th className="p-2.5 border-r border-slate-700 text-center">Data</th>
                              <th className="p-2.5 border-r border-slate-700 text-center">Cód Captura</th>
                              <th className="p-2.5 border-r border-slate-700 text-center">Tipo Tec</th>
                              <th className="p-2.5 border-r border-slate-700">Nº Lógico</th>
                              <th className="p-2.5 border-r border-slate-700 text-center">Term Próprio</th>
                              <th className="p-2.5 border-r border-slate-700">CNPJ / Sub-merchant</th>
                              <th className="p-2.5 border-r border-slate-700 text-center">Bandeira</th>
                              <th className="p-2.5 border-r border-slate-700 text-center">Forma Pagto</th>
                              <th className="p-2.5 border-r border-slate-700 text-center">Parcela</th>
                              <th className="p-2.5 border-r border-slate-700 text-center">NSU</th>
                              <th className="p-2.5 border-r border-slate-700 text-center">Cod Aut</th>
                              <th className="p-2.5 border-r border-slate-700 text-center">Situação</th>
                              <th className="p-2.5 text-center">Ind Split</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-medium">
                            {[
                              { codTrx: "1001", codCli: "0912", nome: "PANIFICADORA ALFA", valor: "R$ 1200,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "321099470", bandeira: "VISA", forma: "CRÉDITO", parcela: "2", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1001", codCli: "0912", nome: "PANIFICADORA ALFA", valor: "R$ 400,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "3210994700", bandeira: "VISA", forma: "CRÉDITO", parcela: "2", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1001", codCli: "0912", nome: "PANIFICADORA ALFA", valor: "R$ 400,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "3210994701", bandeira: "VISA", forma: "CRÉDITO", parcela: "2", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1001", codCli: "0912", nome: "PANIFICADORA ALFA", valor: "R$ 400,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "3210994702", bandeira: "VISA", forma: "CRÉDITO", parcela: "2", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1002", codCli: "0913", nome: "IMPERIO DAS VARIEDADES LTDA", valor: "R$ 450,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "803080100", bandeira: "MASTERCARD", forma: "DÉBITO", parcela: "1", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1002", codCli: "0913", nome: "IMPERIO DAS VARIEDADES LTDA", valor: "R$ 150,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "8030801000", bandeira: "MASTERCARD", forma: "DÉBITO", parcela: "1", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1002", codCli: "0913", nome: "IMPERIO DAS VARIEDADES LTDA", valor: "R$ 150,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "8030801001", bandeira: "MASTERCARD", forma: "DÉBITO", parcela: "1", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1002", codCli: "0913", nome: "IMPERIO DAS VARIEDADES LTDA", valor: "R$ 150,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "8030801002", bandeira: "MASTERCARD", forma: "DÉBITO", parcela: "1", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1003", codCli: "0912", nome: "CASA DE CARNES ESTER DE LIMA CAICARAS LTDA", valor: "R$ 3000,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "821888090", bandeira: "ELO", forma: "CRÉDITO", parcela: "3", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1003", codCli: "0912", nome: "CASA DE CARNES ESTER DE LIMA CAICARAS LTDA", valor: "R$ 1000,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "8218880900", bandeira: "ELO", forma: "CRÉDITO", parcela: "3", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1003", codCli: "0912", nome: "CASA DE CARNES ESTER DE LIMA CAICARAS LTDA", valor: "R$ 1000,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "8218880901", bandeira: "ELO", forma: "CRÉDITO", parcela: "3", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1003", codCli: "0912", nome: "CASA DE CARNES ESTER DE LIMA CAICARAS LTDA", valor: "R$ 1000,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "8218880902", bandeira: "ELO", forma: "CRÉDITO", parcela: "3", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1004", codCli: "0913", nome: "PADARIA NORTE DE MINAS LTDA", valor: "R$ 1890,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "577345100", bandeira: "VISA", forma: "DÉBITO", parcela: "1", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1004", codCli: "0913", nome: "PADARIA NORTE DE MINAS LTDA", valor: "R$ 630,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "5773451000", bandeira: "VISA", forma: "DÉBITO", parcela: "1", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1004", codCli: "0913", nome: "PADARIA NORTE DE MINAS LTDA", valor: "R$ 630,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "5773451001", bandeira: "VISA", forma: "DÉBITO", parcela: "1", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1004", codCli: "0913", nome: "PADARIA NORTE DE MINAS LTDA", valor: "R$ 630,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "5773451002", bandeira: "VISA", forma: "DÉBITO", parcela: "1", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1005", codCli: "0914", nome: "SORVETARIA SORVETERIA LTDA", valor: "R$ 350,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "548557250", bandeira: "VISA", forma: "CRÉDITO", parcela: "1", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1005", codCli: "0914", nome: "SORVETARIA SORVETERIA LTDA", valor: "R$ 116,67", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "5485572500", bandeira: "VISA", forma: "CRÉDITO", parcela: "1", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1005", codCli: "0914", nome: "SORVETARIA SORVETERIA LTDA", valor: "R$ 116,67", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "5485572501", bandeira: "VISA", forma: "CRÉDITO", parcela: "1", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1005", codCli: "0914", nome: "SORVETARIA SORVETERIA LTDA", valor: "R$ 116,67", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "5485572502", bandeira: "VISA", forma: "CRÉDITO", parcela: "1", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1006", codCli: "0914", nome: "PANIFICADORA ALFA", valor: "R$ 2500,00", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "321099470", bandeira: "MASTERCARD", forma: "CRÉDITO", parcela: "6", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1006", codCli: "0914", nome: "PANIFICADORA ALFA", valor: "R$ 833,33", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "3210994700", bandeira: "MASTERCARD", forma: "CRÉDITO", parcela: "6", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1006", codCli: "0914", nome: "PANIFICADORA ALFA", valor: "R$ 833,33", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "3210994701", bandeira: "MASTERCARD", forma: "CRÉDITO", parcela: "6", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" },
                              { codTrx: "1006", codCli: "0914", nome: "PANIFICADORA ALFA", valor: "R$ 833,33", data: "01/01/2026", codCap: "3", tipoTec: "3", nLogico: "ABCD123", termProp: "1", cnpj: "3210994702", bandeira: "MASTERCARD", forma: "CRÉDITO", parcela: "6", nsu: "1234", codAut: "1234", situacao: "SUCESSO", indSplit: "1" }
                            ].map((row, idx) => {
                              const isSubMerchant = row.cnpj.length > 9;
                              return (
                                <tr key={idx} className={`${isSubMerchant ? 'bg-blue-50/20 text-slate-600' : 'bg-white text-slate-800 font-extrabold border-l-2 border-l-blue-500'} hover:bg-slate-50 border-b border-slate-100 transition`}>
                                  <td className="p-2.5 border-r border-slate-100 text-center font-mono text-slate-400">{idx + 1}</td>
                                  <td className="p-2.5 border-r border-slate-100 font-mono">{row.codTrx}</td>
                                  <td className="p-2.5 border-r border-slate-100 font-mono text-center">{row.codCli}</td>
                                  <td className="p-2.5 border-r border-slate-100">{row.nome}</td>
                                  <td className="p-2.5 border-r border-slate-100 text-right font-mono font-extrabold text-blue-600">{row.valor}</td>
                                  <td className="p-2.5 border-r border-slate-100 text-center">{row.data}</td>
                                  <td className="p-2.5 border-r border-slate-100 text-center">{row.codCap}</td>
                                  <td className="p-2.5 border-r border-slate-100 text-center">{row.tipoTec}</td>
                                  <td className="p-2.5 border-r border-slate-100 font-mono">{row.nLogico}</td>
                                  <td className="p-2.5 border-r border-slate-100 text-center font-mono">{row.termProp}</td>
                                  <td className="p-2.5 border-r border-slate-100 font-mono">
                                    <span className={`px-2 py-0.5 rounded text-[10px] ${isSubMerchant ? 'bg-slate-100 text-slate-600' : 'bg-blue-50 text-blue-700 font-extrabold border border-blue-100'}`}>
                                      {row.cnpj}
                                    </span>
                                  </td>
                                  <td className="p-2.5 border-r border-slate-100 text-center font-bold text-slate-600">{row.bandeira}</td>
                                  <td className="p-2.5 border-r border-slate-100 text-center">
                                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${row.forma === 'CRÉDITO' ? 'bg-purple-50 text-purple-700' : 'bg-orange-50 text-orange-700'}`}>
                                      {row.forma}
                                    </span>
                                  </td>
                                  <td className="p-2.5 border-r border-slate-100 text-center font-mono">{row.parcela}</td>
                                  <td className="p-2.5 border-r border-slate-100 text-center font-mono text-slate-500">{row.nsu}</td>
                                  <td className="p-2.5 border-r border-slate-100 text-center font-mono text-slate-500">{row.codAut}</td>
                                  <td className="p-2.5 border-r border-slate-100 text-center">
                                    <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-lg text-[10px] font-extrabold">
                                      {row.situacao}
                                    </span>
                                  </td>
                                  <td className="p-2.5 text-center font-extrabold text-blue-600 font-mono">{row.indSplit}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <pre className="p-4 bg-slate-900 text-emerald-400 font-mono text-[10px] overflow-x-auto max-h-80 leading-relaxed rounded-b-xl border border-slate-800">
                        {`CÓDIGO TRANSAÇÃO;CÓDIGO CLIENTE;NOME CLIENTE;VALOR TRANSAÇÃO;DATA;CÓDIGO CAPTURA;TIPO TECNOLOGIA;N LÓGICO DE CAPTURA;TERMINAL PRÓPRIO;CNPJ;BANDEIRA;FORMA DE PAGT;PARCELA;NSU TRANSAÇÃO;COD AUT;SITUAÇÃO;IND SPLIT
1001;0912;PANIFICADORA ALFA;R$ 1200,00;01/01/2026;3;3;ABCD123;1;321099470;VISA;CRÉDITO;2;1234;1234;SUCESSO;1
1001;0912;PANIFICADORA ALFA;R$ 400,00;01/01/2026;3;3;ABCD123;1;3210994700;VISA;CRÉDITO;2;1234;1234;SUCESSO;1
1001;0912;PANIFICADORA ALFA;R$ 400,00;01/01/2026;3;3;ABCD123;1;3210994701;VISA;CRÉDITO;2;1234;1234;SUCESSO;1
1001;0912;PANIFICADORA ALFA;R$ 400,00;01/01/2026;3;3;ABCD123;1;3210994702;VISA;CRÉDITO;2;1234;1234;SUCESSO;1
1002;0913;IMPERIO DAS VARIEDADES LTDA;R$ 450,00;01/01/2026;3;3;ABCD123;1;803080100;MASTERCARD;DÉBITO;1;1234;1234;SUCESSO;1
1002;0913;IMPERIO DAS VARIEDADES LTDA;R$ 150,00;01/01/2026;3;3;ABCD123;1;8030801000;MASTERCARD;DÉBITO;1;1234;1234;SUCESSO;1
1002;0913;IMPERIO DAS VARIEDADES LTDA;R$ 150,00;01/01/2026;3;3;ABCD123;1;8030801001;MASTERCARD;DÉBITO;1;1234;1234;SUCESSO;1
1002;0913;IMPERIO DAS VARIEDADES LTDA;R$ 150,00;01/01/2026;3;3;ABCD123;1;8030801002;MASTERCARD;DÉBITO;1;1234;1234;SUCESSO;1
1003;0912;CASA DE CARNES ESTER DE LIMA CAICARAS LTDA;R$ 3000,00;01/01/2026;3;3;ABCD123;1;821888090;ELO;CRÉDITO;3;1234;1234;SUCESSO;1
1003;0912;CASA DE CARNES ESTER DE LIMA CAICARAS LTDA;R$ 1000,00;01/01/2026;3;3;ABCD123;1;8218880900;ELO;CRÉDITO;3;1234;1234;SUCESSO;1
1003;0912;CASA DE CARNES ESTER DE LIMA CAICARAS LTDA;R$ 1000,00;01/01/2026;3;3;ABCD123;1;8218880901;ELO;CRÉDITO;3;1234;1234;SUCESSO;1
1003;0912;CASA DE CARNES ESTER DE LIMA CAICARAS LTDA;R$ 1000,00;01/01/2026;3;3;ABCD123;1;8218880902;ELO;CRÉDITO;3;1234;1234;SUCESSO;1
1004;0913;PADARIA NORTE DE MINAS LTDA;R$ 1890,00;01/01/2026;3;3;ABCD123;1;577345100;VISA;DÉBITO;1;1234;1234;SUCESSO;1
1004;0913;PADARIA NORTE DE MINAS LTDA;R$ 630,00;01/01/2026;3;3;ABCD123;1;5773451000;VISA;DÉBITO;1;1234;1234;SUCESSO;1
1004;0913;PADARIA NORTE DE MINAS LTDA;R$ 630,00;01/01/2026;3;3;ABCD123;1;5773451001;VISA;DÉBITO;1;1234;1234;SUCESSO;1
1004;0913;PADARIA NORTE DE MINAS LTDA;R$ 630,00;01/01/2026;3;3;ABCD123;1;5773451002;VISA;DÉBITO;1;1234;1234;SUCESSO;1
1005;0914;SORVETARIA SORVETERIA LTDA;R$ 350,00;01/01/2026;3;3;ABCD123;1;548557250;VISA;CRÉDITO;1;1234;1234;SUCESSO;1
1005;0914;SORVETARIA SORVETERIA LTDA;R$ 116,67;01/01/2026;3;3;ABCD123;1;5485572500;VISA;CRÉDITO;1;1234;1234;SUCESSO;1
1005;0914;SORVETARIA SORVETERIA LTDA;R$ 116,67;01/01/2026;3;3;ABCD123;1;5485572501;VISA;CRÉDITO;1;1234;1234;SUCESSO;1
1005;0914;SORVETARIA SORVETERIA LTDA;R$ 116,67;01/01/2026;3;3;ABCD123;1;5485572502;VISA;CRÉDITO;1;1234;1234;SUCESSO;1
1006;0914;PANIFICADORA ALFA;R$ 2500,00;01/01/2026;3;3;ABCD123;1;321099470;MASTERCARD;CRÉDITO;6;1234;1234;SUCESSO;1
1006;0914;PANIFICADORA ALFA;R$ 833,33;01/01/2026;3;3;ABCD123;1;3210994700;MASTERCARD;CRÉDITO;6;1234;1234;SUCESSO;1
1006;0914;PANIFICADORA ALFA;R$ 833,33;01/01/2026;3;3;ABCD123;1;3210994701;MASTERCARD;CRÉDITO;6;1234;1234;SUCESSO;1
1006;0914;PANIFICADORA ALFA;R$ 833,33;01/01/2026;3;3;ABCD123;1;3210994702;MASTERCARD;CRÉDITO;6;1234;1234;SUCESSO;1`}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ══════ CLEARING SLC/CIP PANEL ══════ */}
          {activePanel === 'slc' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black text-neutral-900 tracking-tight">SLC / CIP — Arquivo de Liquidação</h1>
                <p className="text-xs text-neutral-400 mt-1 font-semibold">Remessa e fechamento da câmara de compensação de limites de cartões</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border border-neutral-200 p-4 rounded-xl shadow-sm">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Status CIP hoje</span>
                  <div className="text-xl font-black text-emerald-600">CONECTADO</div>
                </div>
                <div className="bg-white border border-neutral-200 p-4 rounded-xl shadow-sm">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Último Fechamento</span>
                  <div className="text-xl font-black text-neutral-800">20:01h (Automático)</div>
                </div>
                <div className="bg-white border border-neutral-200 p-4 rounded-xl shadow-sm">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Volume Clearing</span>
                  <div className="text-xl font-black text-neutral-900">R$ 284.420</div>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="bg-white border border-neutral-200 rounded-2xl p-5 xl:col-span-2 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-extrabold text-neutral-800 text-sm">Remessas SLC Diárias</h3>
                    <button 
                      onClick={() => {
                        addLog('SISTEMA', 'Geração manual de lote de liquidação SLC forçada pelo Backoffice.', 'AVISO');
                        alert('Lote gerado e remetido ao clearing da CIP com sucesso!');
                      }}
                      className="px-3 py-1.5 bg-black hover:bg-neutral-800 text-white font-bold text-xs rounded-lg cursor-pointer"
                    >
                      ⚡ Gerar SLC Agora
                    </button>
                  </div>

                  <div className="overflow-x-auto text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-neutral-50 text-[9px] font-bold text-neutral-400 uppercase tracking-wider border-b border-neutral-200">
                          <th className="p-3">Lote SLC</th>
                          <th className="p-3">Splits</th>
                          <th className="p-3 text-right">Volume</th>
                          <th className="p-3 text-center">Status CIP</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 font-bold">
                        <tr>
                          <td className="p-3 font-mono text-neutral-600">SLC-20260607-001</td>
                          <td className="p-3">14 splits</td>
                          <td className="p-3 text-right text-neutral-900">R$ 28.420,15</td>
                          <td className="p-3 text-center">
                            <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[10px]">ACEITO (CIP)</span>
                          </td>
                        </tr>
                        <tr>
                          <td className="p-3 font-mono text-neutral-600">SLC-20260606-001</td>
                          <td className="p-3">19 splits</td>
                          <td className="p-3 text-right text-neutral-900">R$ 41.200,00</td>
                          <td className="p-3 text-center">
                            <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[10px]">ACEITO (CIP)</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-neutral-950 text-cyan-400 p-5 rounded-2xl font-mono text-[10px] leading-relaxed shadow-lg">
                  <div className="text-white font-extrabold uppercase border-b border-neutral-800 pb-2 mb-3">Prévia do Arquivo SLC</div>
                  {`SLC0001|ARQUIVO_LIQUIDACAO_CIP
CLEARING-HOUSE:CIP|PARTICIPANTE:B1PAY
MODALIDADE:REPASSE_SPLIT|VERSÃO:2.0
SLC0100|REG-DETALHE|SEQ:001
TIPO:SPLIT_LOTE|LOTE_ID:SLC-20260607-001
QTD_SPLITS:14|VOLUME:R$ 28.420,15
SLC9999|REG-TRAILER|TOTAL_REG:14`}
                </div>
              </div>
            </div>
          )}

          {/* ══════ CONFIGURAÇÕES API PANEL ══════ */}
          {activePanel === 'api-config' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black text-neutral-900 tracking-tight font-sans">Configurações de API & Modelos de Preço</h1>
                <p className="text-xs text-neutral-400 mt-1 font-semibold">Tabela de precificação progressiva B2B, parceiros comerciais e regras de franquia MGM</p>
              </div>

              {/* Inner tabs */}
              <div className="flex border-b border-neutral-200 gap-6">
                {(['pricing', 'partners'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setApiSubTab(tab)}
                    className={`pb-3 font-extrabold text-xs cursor-pointer border-b-2 transition ${apiSubTab === tab ? 'border-black text-black' : 'border-transparent text-neutral-400 hover:text-neutral-700'}`}
                  >
                    {tab === 'pricing' ? 'Tabela Volumétrica' : 'Chaves de API Parceiros'}
                  </button>
                ))}
              </div>

              {apiSubTab === 'pricing' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="font-extrabold text-neutral-800 text-sm">Volumetria Progressiva — API Split</h3>
                        <button 
                          onClick={handleSavePricing}
                          className="px-3 py-1.5 bg-black hover:bg-neutral-800 text-white font-bold text-xs rounded-lg cursor-pointer"
                        >
                          Salvar Tarifas
                        </button>
                      </div>

                      <div className="overflow-x-auto text-xs">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-neutral-50 text-[9px] font-bold text-neutral-400 uppercase tracking-wider border-b border-neutral-200">
                              <th className="p-3">Faixa Transações</th>
                              <th className="p-3">Preço Base (Custo)</th>
                              <th className="p-3">Markup B1 sugerido</th>
                              <th className="p-3">Preço Sugerido Revenda</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-100 font-bold">
                            {tiers.map((t, idx) => (
                              <tr key={idx}>
                                <td className="p-3 font-extrabold">{t.label}</td>
                                <td className="p-3 font-mono text-neutral-700">
                                  R$ {t.price.toFixed(2).replace('.', ',')}
                                </td>
                                <td className="p-3 text-emerald-600 font-mono">
                                  R$ {t.markup.toFixed(3).replace('.', ',')}
                                </td>
                                <td className="p-3 font-mono text-blue-600">
                                  R$ {(t.price + t.markup).toFixed(3).replace('.', ',')}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
                        <h3 className="font-extrabold text-neutral-800 text-xs">Custos Complementares</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] font-bold text-neutral-400 uppercase block mb-1">Custo DIMP (R$ / unidade)</label>
                            <input 
                              type="number" 
                              value={serviceFee.dimp} 
                              step="0.005"
                              onChange={(e) => updateServiceFee({ ...serviceFee, dimp: parseFloat(e.target.value) || 0.05 })}
                              className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-xs font-bold font-mono outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-neutral-400 uppercase block mb-1">Montagem Lote SLC (R$ / Lote)</label>
                            <input 
                              type="text" 
                              disabled 
                              value="0,03"
                              className="w-full px-3 py-2 border border-neutral-200 bg-neutral-50 text-neutral-400 rounded-xl text-xs font-bold font-mono outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
                        <h3 className="font-extrabold text-neutral-800 text-xs">Franquia Mínima Garantida (MGM)</h3>
                        <div className="text-xs text-neutral-500 leading-relaxed">
                          <strong>Regra de MGM:</strong> Se o consumo real total do parceiro for inferior ao MGM, o parceiro paga o MGM cheio. Caso contrário, o parceiro paga apenas o excedente do consumo consolidado que ultrapassar o MGM contratado.
                        </div>
                        <div className="bg-neutral-900 text-white rounded-xl p-4 font-mono text-[10px] space-y-2 shadow-inner leading-relaxed">
                          <strong className="text-white block border-b border-neutral-800 pb-1.5 uppercase tracking-wide">Cenário de Exemplo:</strong>
                          <div>Consumo Consolidado Parceiro: <span className="text-emerald-400">R$ 50.000,00</span></div>
                          <div>MGM Contratado Abatido: <span className="text-red-400">R$ 15.000,00</span></div>
                          <div className="border-t border-neutral-800 pt-1.5 text-amber-300 font-extrabold">Excedente Líquido a Cobrar: R$ 35.000,00</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Pricing Simulator */}
                  <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
                    <h3 className="font-extrabold text-neutral-800 text-sm">Simulador de Custos de API / MGM B2B</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                      <div>
                        <label className="text-[10px] font-bold text-neutral-400 uppercase block mb-1">Vol. Splits (Transações / Mês)</label>
                        <input 
                          type="number" 
                          value={simSplit}
                          onChange={(e) => setSimSplit(parseInt(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-xs outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-neutral-400 uppercase block mb-1">DIMP Processados (Unidades)</label>
                        <input 
                          type="number" 
                          value={simDimp}
                          onChange={(e) => setSimDimp(parseInt(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-xs outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-neutral-400 uppercase block mb-1">Lotes SLC Compilados</label>
                        <input 
                          type="number" 
                          value={simSlc}
                          onChange={(e) => setSimSlc(parseInt(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-xs outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-neutral-400 uppercase block mb-1">MGM Contratado (Franquia)</label>
                        <input 
                          type="number" 
                          value={simMgm}
                          onChange={(e) => setSimMgm(parseFloat(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-xs outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-4 pt-4 border-t border-neutral-100">
                      <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200/50">
                        <span className="text-[9px] font-bold text-neutral-400 uppercase">Subtotal Split</span>
                        <div className="text-sm font-extrabold mt-1">{formatBRL(calculatedSplit)}</div>
                        <span className="text-[9px] text-neutral-400 block mt-1 font-semibold">Tópico: {getTierLabelForTx(simSplit)}</span>
                      </div>
                      <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200/50">
                        <span className="text-[9px] font-bold text-neutral-400 uppercase">Subtotal DIMP + SLC</span>
                        <div className="text-sm font-extrabold mt-1">{formatBRL(calculatedDimp + calculatedSlc)}</div>
                        <span className="text-[9px] text-neutral-400 block mt-1 font-semibold">Taxa DIMP: R$ {serviceFee.dimp.toFixed(3)}</span>
                      </div>
                      <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200/50">
                        <span className="text-[9px] font-bold text-neutral-400 uppercase">Consumo Consolidado Real</span>
                        <div className="text-sm font-extrabold mt-1 text-neutral-900">{formatBRL(calculatedTotal)}</div>
                        <span className={`text-[9px] block mt-1 font-extrabold uppercase ${calculatedTotal >= simMgm ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {calculatedTotal >= simMgm ? `Consumo >= MGM (Excedente R$ ${calculatedExcedente.toFixed(2)})` : 'Cobre Franquia Mínima'}
                        </span>
                      </div>
                      <div className="bg-black text-white p-3 rounded-xl border border-black shadow-md">
                        <span className="text-[9px] font-bold text-neutral-400 uppercase block tracking-wider">Total Final a Pagar</span>
                        <div className="text-base font-black text-white mt-1">{formatBRL(calculatedAPagar)}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {apiSubTab === 'partners' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-extrabold text-neutral-800 text-sm">Chaves de Integração API Comerciais</h3>
                    <button 
                      onClick={() => setIsPartnerModalOpen(true)}
                      className="px-3 py-1.5 bg-black hover:bg-neutral-800 text-white font-bold text-xs rounded-lg cursor-pointer"
                    >
                      + Novo Parceiro API
                    </button>
                  </div>

                  <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-neutral-50 text-[9px] font-bold text-neutral-400 uppercase tracking-wider border-b border-neutral-200">
                            <th className="p-3.5">Parceiro / Razão Social</th>
                            <th className="p-3.5">Chave API Live</th>
                            <th className="p-3.5 text-right">Volume Split</th>
                            <th className="p-3.5 text-center">MGM override</th>
                            <th className="p-3.5 text-center">SLA</th>
                            <th className="p-3.5 text-center">Status</th>
                            <th className="p-3.5">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {partners.map((p) => (
                            <tr key={p.id} className={p.status === 'inactive' ? 'opacity-50' : ''}>
                              <td className="p-3.5 font-bold text-neutral-900">
                                <div>{p.name}</div>
                                <span className="text-[10px] text-neutral-400 font-mono block mt-0.5">{p.cnpj}</span>
                              </td>
                              <td className="p-3.5 font-mono text-neutral-500 font-bold bg-neutral-50/50">
                                {p.key.slice(0, 15)}••••
                              </td>
                              <td className="p-3.5 text-right font-extrabold text-neutral-700">
                                {p.splitTx.toLocaleString('pt-BR')} transações
                              </td>
                              <td className="p-3.5 text-center font-mono font-bold text-neutral-950">
                                {formatBRL(p.mgm)}
                              </td>
                              <td className="p-3.5 text-center">
                                <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">{p.sla}</span>
                              </td>
                              <td className="p-3.5 text-center">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${p.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-500'}`}>
                                  {p.status === 'active' ? 'ATIVO' : 'INATIVO'}
                                </span>
                              </td>
                              <td className="p-3.5">
                                <button 
                                  onClick={() => handleTogglePartnerStatus(p.id)}
                                  className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer ${p.status === 'active' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-emerald-50 text-emerald-600 border border-emerald-200'}`}
                                >
                                  {p.status === 'active' ? 'Suspender' : 'Reativar'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══════ BILLING PANEL ══════ */}
          {activePanel === 'billing' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black text-neutral-900 tracking-tight">Faturamento — Modelo MGM B2B</h1>
                <p className="text-xs text-neutral-400 mt-1 font-semibold">Apurações de consumo real de API vs piso de franquia MGM contratado</p>
              </div>

              <div className="flex justify-between items-center">
                <select 
                  value={billingMonth}
                  onChange={(e) => setBillingMonth(e.target.value)}
                  className="px-3 py-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold outline-none"
                >
                  <option value="jun">Junho 2026 (Atual)</option>
                  <option value="mai">Maio 2026</option>
                  <option value="abr">Abril 2026</option>
                </select>
                <button 
                  onClick={() => {
                    addLog('COMPLIANCE', 'Faturamento mensal fechado e ordens de cobrança enviadas.', 'SUCESSO');
                    alert('Faturamento fechado! Boletos e relatórios de auditoria despachados.');
                  }}
                  className="px-3 py-2 bg-black hover:bg-neutral-800 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  📤 Fechar Ciclo & Enviar Boletos
                </button>
              </div>

              {/* Partners detailed breakdown table */}
              <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-5 py-4 border-b border-neutral-100">
                  <h3 className="font-extrabold text-neutral-800 text-sm">Apuração Consolidada do Período</h3>
                </div>
                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-neutral-50 text-[9px] font-bold text-neutral-400 uppercase tracking-wider border-b border-neutral-200">
                        <th className="p-3.5">Parceiro</th>
                        <th className="p-3.5 text-right">Custo Splits</th>
                        <th className="p-3.5 text-right">Custo DIMP</th>
                        <th className="p-3.5 text-right">Consumo Real</th>
                        <th className="p-3.5 text-right">Franquia MGM</th>
                        <th className="p-3.5 text-right">Excedente</th>
                        <th className="p-3.5 text-right">Impostos (9.65%)</th>
                        <th className="p-3.5 text-right">Total Devido</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 font-bold">
                      {partners.filter(p => p.status === 'active').map((p) => {
                        const splitCost = p.splitTx * getTierPriceForTx(p.splitTx);
                        const dimpCost = p.dimpUn * serviceFee.dimp;
                        const realConsumo = splitCost + dimpCost + (p.slcLots * 0.03);
                        const finalBase = realConsumo >= p.mgm ? realConsumo : p.mgm;
                        const excedente = Math.max(0, realConsumo - p.mgm);
                        const impostos = finalBase * 0.0965;
                        const totalLiquido = finalBase + impostos;

                        return (
                          <tr key={p.id}>
                            <td className="p-3.5 text-neutral-900">{p.name}</td>
                            <td className="p-3.5 text-right font-mono text-neutral-600">{formatBRL(splitCost)}</td>
                            <td className="p-3.5 text-right font-mono text-neutral-600">{formatBRL(dimpCost)}</td>
                            <td className="p-3.5 text-right text-neutral-800">{formatBRL(realConsumo)}</td>
                            <td className="p-3.5 text-right font-mono text-neutral-500">{formatBRL(p.mgm)}</td>
                            <td className="p-3.5 text-right text-red-500 font-mono">{excedente > 0 ? formatBRL(excedente) : '—'}</td>
                            <td className="p-3.5 text-right font-mono text-neutral-400">{formatBRL(impostos)}</td>
                            <td className="p-3.5 text-right font-black text-neutral-950 text-sm">{formatBRL(totalLiquido)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ══════ USUÁRIOS & WL PANEL ══════ */}
          {activePanel === 'users' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black text-neutral-900 tracking-tight">Usuários, Permissões & White Labels</h1>
                <p className="text-xs text-neutral-400 mt-1 font-semibold">Cadeia de revenda White Label, sub-WLs, spread comercial e permissões de usuários</p>
              </div>

              {/* Inner tabs */}
              <div className="flex border-b border-neutral-200 gap-6">
                {(['wl', 'sub-wl', 'wl-hierarchy', 'list', 'permissions'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setUserSubTab(tab)}
                    className={`pb-3 font-extrabold text-xs cursor-pointer border-b-2 transition ${userSubTab === tab ? 'border-black text-black' : 'border-transparent text-neutral-400 hover:text-neutral-700'}`}
                  >
                    {tab === 'wl' ? 'White Labels' : tab === 'sub-wl' ? 'Sub-WLs & API' : tab === 'wl-hierarchy' ? 'Cadeia Hierárquica' : tab === 'list' ? 'Usuários Internos' : 'Matriz Permissões'}
                  </button>
                ))}
              </div>

              {userSubTab === 'wl' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-extrabold text-neutral-800 text-sm">Parceiros com Marca Própria (WL)</h3>
                    <button 
                      onClick={() => setIsWlModalOpen(true)}
                      className="px-3 py-1.5 bg-black hover:bg-neutral-800 text-white font-bold text-xs rounded-lg cursor-pointer"
                    >
                      + Novo White Label
                    </button>
                  </div>

                  <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-neutral-50 text-[9px] font-bold text-neutral-400 uppercase tracking-wider border-b border-neutral-200">
                            <th className="p-3.5">Razão Social</th>
                            <th className="p-3.5 text-center">Custo B1 (Cobrado)</th>
                            <th className="p-3.5 text-center">Custo Revenda (Sugerido)</th>
                            <th className="p-3.5 text-center">Margem/Spread WL</th>
                            <th className="p-3.5 text-center">MGM Mínimo</th>
                            <th className="p-3.5 text-center">Sub-WLs</th>
                            <th className="p-3.5">Config</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {wlData.map((wl) => {
                            const margin = wl.wlSplit - wl.b1Split;
                            return (
                              <tr key={wl.id}>
                                <td className="p-3.5 font-bold text-neutral-900">
                                  <div>{wl.name}</div>
                                  <span className="text-[10px] text-neutral-400 font-mono block mt-0.5">{wl.cnpj}</span>
                                </td>
                                <td className="p-3.5 text-center font-mono font-bold text-neutral-600">R$ {wl.b1Split.toFixed(2).replace('.', ',')}</td>
                                <td className="p-3.5 text-center font-mono font-bold text-neutral-800">R$ {wl.wlSplit.toFixed(2).replace('.', ',')}</td>
                                <td className="p-3.5 text-center text-emerald-600 font-mono font-black">+R$ {margin.toFixed(2).replace('.', ',')}</td>
                                <td className="p-3.5 text-center font-mono text-neutral-500">{formatBRL(wl.b1Mgm)}</td>
                                <td className="p-3.5 text-center font-bold text-neutral-700">{wl.subWls}</td>
                                <td className="p-3.5">
                                  <button 
                                    onClick={() => handleOpenEditWl(wl)}
                                    className="px-2 py-1 hover:border-black border border-neutral-200 rounded text-[10px] font-bold bg-white text-neutral-700 transition cursor-pointer"
                                  >
                                    Precificação
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {userSubTab === 'sub-wl' && (
                <div className="space-y-4">
                  <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
                    <h3 className="font-extrabold text-neutral-800 text-sm">Cadeia Multi-nível de Faturamento API (Sub-WL)</h3>
                    <div className="text-xs text-neutral-400 font-semibold mb-3">Estrutura de precificação repassada aos Sub-White Labels e lucros de spread consolidados</div>
                    
                    <div className="overflow-x-auto text-xs">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-neutral-50 text-[9px] font-bold text-neutral-400 uppercase tracking-wider border-b border-neutral-200">
                            <th className="p-3">Sub-White Label</th>
                            <th className="p-3 text-center">WL Pai</th>
                            <th className="p-3 text-center bg-blue-50/50">Custo B1 → Pai</th>
                            <th className="p-3 text-center bg-amber-50/50">WL Pai → Sub-WL</th>
                            <th className="p-3 text-center bg-emerald-50/50">Sub-WL → Cliente</th>
                            <th className="p-3 text-center">Margem Pai</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 font-bold">
                          {wlData.filter(w => w.parentId !== null).map((w) => {
                            const parent = wlData.find(x => x.id === w.parentId)!;
                            return (
                              <tr key={w.id}>
                                <td className="p-3 font-extrabold text-neutral-900">{w.name}</td>
                                <td className="p-3 text-center text-neutral-500">{parent ? parent.name : '—'}</td>
                                <td className="p-3 text-center font-mono bg-blue-50/30 text-blue-700">R$ {parent ? parent.b1Split.toFixed(2).replace('.', ',') : '0.00'}</td>
                                <td className="p-3 text-center font-mono bg-amber-50/30 text-amber-700">R$ {w.b1Split.toFixed(2).replace('.', ',')}</td>
                                <td className="p-3 text-center font-mono bg-emerald-50/30 text-emerald-700">R$ {w.wlSplit.toFixed(2).replace('.', ',')}</td>
                                <td className="p-3 text-center font-mono text-neutral-800">
                                  R$ {(w.b1Split - parent.b1Split).toFixed(2).replace('.', ',')}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {userSubTab === 'wl-hierarchy' && (
                <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <h3 className="font-extrabold text-neutral-800 text-sm">Visualização de Árvore — B1 Pay → WL Pai → Sub-WL</h3>
                  
                  <div className="space-y-4">
                    {/* Level 0: Platform */}
                    <div className="bg-black text-white p-4 rounded-xl max-w-lg font-bold flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center font-black text-xs">B1</div>
                      <div>
                        <div>Plataforma B1 Pay (Raiz)</div>
                        <span className="text-[10px] text-neutral-400">Taxas base de infraestrutura geral</span>
                      </div>
                    </div>

                    {/* Level 1: WL Parents */}
                    <div className="pl-6 border-l-2 border-neutral-200 space-y-4">
                      {wlData.filter(w => !w.parentId).map(parent => {
                        const childs = wlData.filter(c => c.parentId === parent.id);
                        return (
                          <div key={partnerId(parent.id)} className="space-y-3">
                            <div className="bg-white border border-blue-500 rounded-xl p-3.5 max-w-lg shadow-sm flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-blue-500" />
                                <div>
                                  <strong className="text-neutral-900 block text-xs">{parent.name}</strong>
                                  <span className="text-[10px] text-neutral-400">{parent.cnpj}</span>
                                </div>
                              </div>
                              <span className="font-mono text-xs font-bold bg-neutral-100 text-neutral-700 px-2 py-1 rounded">R$ {parent.b1Split.toFixed(2).replace('.', ',')}/split</span>
                            </div>

                            {/* Level 2: Children */}
                            {childs.length > 0 && (
                              <div className="pl-6 border-l-2 border-dashed border-neutral-300 space-y-3">
                                {childs.map(child => (
                                  <div key={child.id} className="bg-white border border-purple-500 rounded-xl p-3 max-w-lg shadow-sm flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <div className="w-2 h-2 rounded-full bg-purple-500" />
                                      <div>
                                        <strong className="text-neutral-900 block text-[11px]">{child.name}</strong>
                                        <span className="text-[10px] text-neutral-400">Sub-WL Pai: {parent.name}</span>
                                      </div>
                                    </div>
                                    <span className="font-mono text-[11px] font-bold bg-neutral-100 text-neutral-700 px-2 py-1 rounded">R$ {child.b1Split.toFixed(2).replace('.', ',')}/split</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {userSubTab === 'list' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-extrabold text-neutral-800 text-sm">Usuários Internos Cadastrados</h3>
                    <button 
                      onClick={() => setIsUserModalOpen(true)}
                      className="px-3 py-1.5 bg-black hover:bg-neutral-800 text-white font-bold text-xs rounded-lg cursor-pointer"
                    >
                      + Convidar Usuário
                    </button>
                  </div>

                  <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-neutral-50 text-[9px] font-bold text-neutral-400 uppercase tracking-wider border-b border-neutral-200">
                            <th className="p-3.5">Nome / Email</th>
                            <th className="p-3.5">Papel</th>
                            <th className="p-3.5">Último Acesso</th>
                            <th className="p-3.5 text-center">2FA Ativo</th>
                            <th className="p-3.5 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {users.map((u, idx) => (
                            <tr key={idx}>
                              <td className="p-3.5">
                                <div className="font-bold text-neutral-900">{u.name}</div>
                                <span className="text-neutral-400 block mt-0.5">{u.email}</span>
                              </td>
                              <td className="p-3.5">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                  u.role === 'superadmin' ? 'bg-red-50 text-red-700 border border-red-100' :
                                  u.role === 'admin' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-neutral-100 text-neutral-600'
                                }`}>
                                  {u.role}
                                </span>
                              </td>
                              <td className="p-3.5 text-neutral-500 font-semibold">{u.lastAccess}</td>
                              <td className="p-3.5 text-center text-base">{u.twofa ? '🔒' : '⚠️'}</td>
                              <td className="p-3.5 text-center">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${u.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-400'}`}>
                                  {u.status === 'active' ? 'ATIVO' : 'SUSPENSO'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {userSubTab === 'permissions' && (
                <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <h3 className="font-extrabold text-neutral-800 text-sm">Matriz de Permissões operacionais</h3>
                  <div className="overflow-x-auto text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-neutral-50 text-[9px] font-bold text-neutral-400 uppercase border-b border-neutral-200">
                          <th className="p-3">Papel</th>
                          <th className="p-3 text-center">Splits</th>
                          <th className="p-3 text-center">DIMP</th>
                          <th className="p-3 text-center">Clearing</th>
                          <th className="p-3 text-center">Config API</th>
                          <th className="p-3 text-center">Billing</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 font-bold text-center">
                        <tr>
                          <td className="p-3 text-left font-extrabold text-red-700 bg-red-50/10">Super Admin</td>
                          <td className="p-3 text-emerald-600">✓</td>
                          <td className="p-3 text-emerald-600">✓</td>
                          <td className="p-3 text-emerald-600">✓</td>
                          <td className="p-3 text-emerald-600">✓</td>
                          <td className="p-3 text-emerald-600">✓</td>
                        </tr>
                        <tr>
                          <td className="p-3 text-left font-extrabold text-blue-700 bg-blue-50/10">Admin</td>
                          <td className="p-3 text-emerald-600">✓</td>
                          <td className="p-3 text-emerald-600">✓</td>
                          <td className="p-3 text-emerald-600">✓</td>
                          <td className="p-3 text-neutral-300">—</td>
                          <td className="p-3 text-emerald-600">✓</td>
                        </tr>
                        <tr>
                          <td className="p-3 text-left font-extrabold text-neutral-600 bg-neutral-50">Operador</td>
                          <td className="p-3 text-emerald-600">✓</td>
                          <td className="p-3 text-neutral-300">—</td>
                          <td className="p-3 text-neutral-300">—</td>
                          <td className="p-3 text-neutral-300">—</td>
                          <td className="p-3 text-emerald-600">Leitura</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══════ PLANOS & TARIFAS PANEL ══════ */}
          {activePanel === 'plans' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black text-neutral-900 tracking-tight">Planos & Tarifas B2C</h1>
                <p className="text-xs text-neutral-400 mt-1 font-semibold">Tabela de taxas de adquirência (MDR) e parametrização de planos do varejo</p>
              </div>

              {/* MDR table */}
              <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm space-y-4 p-5">
                <div className="flex justify-between items-center border-b border-neutral-100 pb-3">
                  <h3 className="font-extrabold text-neutral-800 text-sm">Taxas de Adquirência (MDR Base) por Bandeira</h3>
                  <button 
                    onClick={() => {
                      addLog('SISTEMA', 'Grade de taxas MDR atualizada para planos B2C.', 'SUCESSO');
                      alert('Grade MDR salva com sucesso!');
                    }}
                    className="px-3 py-1.5 bg-black hover:bg-neutral-800 text-white font-bold text-xs rounded-lg cursor-pointer"
                  >
                    Salvar MDR
                  </button>
                </div>

                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-neutral-50 text-[9px] font-bold text-neutral-400 uppercase tracking-wider border-b border-neutral-200">
                        <th className="p-3.5">Bandeira</th>
                        <th className="p-3.5 text-center">Débito (D+1)</th>
                        <th className="p-3.5 text-center">Crédito 1x (D+30)</th>
                        <th className="p-3.5 text-center">Crédito 2-6x (D+30)</th>
                        <th className="p-3.5 text-center">Crédito 7-12x (D+30)</th>
                        <th className="p-3.5 text-center">Antecipação (por parc.)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 font-bold">
                      {mdrRates.map((r, ri) => (
                        <tr key={ri}>
                          <td className="p-3.5 font-extrabold text-neutral-900">{r.brand}</td>
                          <td className="p-3.5 text-center">
                            <input 
                              type="number" 
                              value={r.deb === null ? '' : r.deb} 
                              placeholder="—"
                              step="0.01"
                              onChange={(e) => {
                                const next = [...mdrRates];
                                next[ri].deb = parseFloat(e.target.value) || null;
                                setMdrRates(next);
                              }}
                              className="w-16 px-1.5 py-1 border border-neutral-200 text-center rounded text-xs font-bold font-mono outline-none"
                            />
                          </td>
                          <td className="p-3.5 text-center">
                            <input 
                              type="number" 
                              value={r.c1 === null ? '' : r.c1} 
                              placeholder="—"
                              step="0.01"
                              onChange={(e) => {
                                const next = [...mdrRates];
                                next[ri].c1 = parseFloat(e.target.value) || null;
                                setMdrRates(next);
                              }}
                              className="w-16 px-1.5 py-1 border border-neutral-200 text-center rounded text-xs font-bold font-mono outline-none"
                            />
                          </td>
                          <td className="p-3.5 text-center">
                            <input 
                              type="number" 
                              value={r.c26 === null ? '' : r.c26} 
                              placeholder="—"
                              step="0.01"
                              onChange={(e) => {
                                const next = [...mdrRates];
                                next[ri].c26 = parseFloat(e.target.value) || null;
                                setMdrRates(next);
                              }}
                              className="w-16 px-1.5 py-1 border border-neutral-200 text-center rounded text-xs font-bold font-mono outline-none"
                            />
                          </td>
                          <td className="p-3.5 text-center">
                            <input 
                              type="number" 
                              value={r.c712 === null ? '' : r.c712} 
                              placeholder="—"
                              step="0.01"
                              onChange={(e) => {
                                const next = [...mdrRates];
                                next[ri].c712 = parseFloat(e.target.value) || null;
                                setMdrRates(next);
                              }}
                              className="w-16 px-1.5 py-1 border border-neutral-200 text-center rounded text-xs font-bold font-mono outline-none"
                            />
                          </td>
                          <td className="p-3.5 text-center">
                            <input 
                              type="number" 
                              value={r.antecip === null ? '' : r.antecip} 
                              placeholder="—"
                              step="0.01"
                              onChange={(e) => {
                                const next = [...mdrRates];
                                next[ri].antecip = parseFloat(e.target.value) || null;
                                setMdrRates(next);
                              }}
                              className="w-16 px-1.5 py-1 border border-neutral-200 text-center rounded text-xs font-bold font-mono outline-none"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Service fees */}
              <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-neutral-100 pb-3">
                  <h3 className="font-extrabold text-neutral-800 text-sm">Taxas Globais de Serviço B2C</h3>
                  <button 
                    onClick={() => {
                      addLog('SISTEMA', 'Custos globais de PIX Out e taxas de serviço B2C atualizados.', 'SUCESSO');
                      alert('Configurações globais salvas!');
                    }}
                    className="px-3 py-1.5 bg-black hover:bg-neutral-800 text-white font-bold text-xs rounded-lg cursor-pointer"
                  >
                    Salvar Taxas
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 block mb-1">PIX Cash-Out (R$)</label>
                    <input 
                      type="number" 
                      value={serviceFee.pixCashOut}
                      step="0.10"
                      onChange={(e) => updateServiceFee({ ...serviceFee, pixCashOut: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-xs font-bold font-mono outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 block mb-1">Taxa de Split Base (R$)</label>
                    <input 
                      type="number" 
                      value={serviceFee.splitFee}
                      step="0.05"
                      onChange={(e) => updateServiceFee({ ...serviceFee, splitFee: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-xs font-bold font-mono outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 block mb-1">Antecipação Padrão (% a.m.)</label>
                    <input 
                      type="number" 
                      value={serviceFee.antecip}
                      step="0.05"
                      onChange={(e) => updateServiceFee({ ...serviceFee, antecip: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-xs font-bold font-mono outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Gestão de Planos do Aplicativo (B2C) */}
              <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-neutral-100 pb-3">
                  <div>
                    <h3 className="font-extrabold text-neutral-800 text-sm">Planos Disponíveis no Aplicativo Mobile (B2C)</h3>
                    <p className="text-[10px] text-neutral-400 font-semibold mt-0.5">Cadastre, edite ou remova os planos que os usuários visualizam no aplicativo</p>
                  </div>
                  <button
                    onClick={() => {
                      setEditingPlanIndex(null);
                      resetPlanForm();
                      setShowAddPlanForm(!showAddPlanForm);
                    }}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition border-none shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" /> {showAddPlanForm ? 'Fechar Form' : 'Novo Plano'}
                  </button>
                </div>

                {/* Grid of existing plans */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {plans.map((p, idx) => (
                    <div 
                      key={idx} 
                      className="border border-neutral-200 rounded-xl p-4 relative overflow-hidden flex flex-col justify-between shadow-xs hover:border-slate-300 transition"
                      style={{ borderLeft: `4px solid ${p.color || '#3b82f6'}` }}
                    >
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <span className="text-[9px] font-black uppercase tracking-wider text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded">
                              {p.cobranca === 'mensal' ? 'Mensalidade' : 'Por Operação'}
                            </span>
                            <h4 className="font-black text-sm text-neutral-900 mt-1">{p.name}</h4>
                          </div>
                          {p.isCurrent && (
                            <span className="bg-emerald-500 text-white text-[8px] font-black tracking-widest px-1.5 py-0.5 rounded uppercase">
                              Ativo
                            </span>
                          )}
                        </div>

                        <div className="text-xl font-black text-neutral-800 mb-3">
                          {p.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          <span className="text-[10px] font-semibold text-neutral-400">/mês</span>
                        </div>

                        <div className="space-y-1 mb-4 text-[11px] text-neutral-500 bg-slate-50/50 p-2.5 rounded-lg border border-slate-100">
                          <div>⏱ <span className="font-bold text-neutral-700">Split Fee:</span> {p.splitFee.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
                          <div>⚡ <span className="font-bold text-neutral-700">PIX Out:</span> {p.pixCashOut.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
                          <div>📈 <span className="font-bold text-neutral-700">Antecipação:</span> {p.antecip > 0 ? `${p.antecip.toFixed(2).replace('.', ',')}% a.m.` : 'Isento'}</div>
                        </div>

                        <div className="space-y-1.5 mb-4 border-t border-neutral-100 pt-3">
                          <div className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Vantagens:</div>
                          {p.features.map((feat, fi) => (
                            <div key={fi} className="flex items-center gap-1.5 text-[10px] text-neutral-600">
                              <span className="text-emerald-500 font-bold">✓</span>
                              <span>{feat}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-2 border-t border-neutral-100 pt-3 mt-auto">
                        <button
                          onClick={() => handleEditPlan(idx)}
                          className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] rounded-lg transition cursor-pointer border-none"
                        >
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => handleDeletePlan(idx)}
                          className="py-1.5 px-2.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-[10px] rounded-lg transition cursor-pointer border-none"
                        >
                          🗑 Excluir
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add/Edit Form */}
                {(showAddPlanForm || editingPlanIndex !== null) && (
                  <div className="border border-slate-200 bg-slate-50/50 rounded-2xl p-5 mt-4 space-y-4">
                    <h4 className="font-extrabold text-neutral-800 text-xs uppercase tracking-wider">
                      {editingPlanIndex !== null ? `Editar Plano: ${plans[editingPlanIndex].name}` : 'Cadastrar Novo Plano para o App'}
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                      <div>
                        <label className="text-[10px] font-bold text-neutral-400 block mb-1">Nome do Plano</label>
                        <input
                          type="text"
                          value={planForm.name}
                          onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                          placeholder="Ex: Gold, Master, Unlimited"
                          className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-neutral-800 font-bold outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-neutral-400 block mb-1">Preço Mensal (R$)</label>
                        <input
                          type="number"
                          value={planForm.price}
                          onChange={(e) => setPlanForm({ ...planForm, price: parseFloat(e.target.value) || 0 })}
                          className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-neutral-800 font-bold outline-none focus:border-blue-500 font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-neutral-400 block mb-1">Cor de Destaque</label>
                        <div className="flex gap-2">
                          <input
                            type="color"
                            value={planForm.color}
                            onChange={(e) => setPlanForm({ ...planForm, color: e.target.value })}
                            className="w-10 h-8 border border-neutral-200 rounded cursor-pointer p-0"
                          />
                          <input
                            type="text"
                            value={planForm.color}
                            onChange={(e) => setPlanForm({ ...planForm, color: e.target.value })}
                            className="w-full px-2 py-1.5 border border-neutral-200 rounded-xl bg-white text-neutral-800 font-bold font-mono outline-none text-[11px]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-neutral-400 block mb-1">Tipo de Cobrança</label>
                        <select
                          value={planForm.cobranca}
                          onChange={(e) => setPlanForm({ ...planForm, cobranca: e.target.value as 'mensal' | 'por_operacao' })}
                          className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-neutral-800 font-bold outline-none focus:border-blue-500"
                        >
                          <option value="mensal">Mensalidade Fixa</option>
                          <option value="por_operacao">Por Operação / Split</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-neutral-400 block mb-1">Split Fee (R$)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={planForm.splitFee}
                          onChange={(e) => setPlanForm({ ...planForm, splitFee: parseFloat(e.target.value) || 0 })}
                          className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-neutral-800 font-bold outline-none focus:border-blue-500 font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-neutral-400 block mb-1">PIX Cash-Out (R$)</label>
                        <input
                          type="number"
                          step="0.10"
                          value={planForm.pixCashOut}
                          onChange={(e) => setPlanForm({ ...planForm, pixCashOut: parseFloat(e.target.value) || 0 })}
                          className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-neutral-800 font-bold outline-none focus:border-blue-500 font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-neutral-400 block mb-1">Antecipação Padrão (% a.m.)</label>
                        <input
                          type="number"
                          step="0.05"
                          value={planForm.antecip}
                          onChange={(e) => setPlanForm({ ...planForm, antecip: parseFloat(e.target.value) || 0 })}
                          className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-neutral-800 font-bold outline-none focus:border-blue-500 font-mono"
                        />
                      </div>

                      <div className="flex items-center pt-5 font-bold">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={planForm.isCurrent}
                            onChange={(e) => setPlanForm({ ...planForm, isCurrent: e.target.checked })}
                            className="w-4 h-4 rounded border-neutral-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="font-bold text-neutral-700">Tornar Plano Ativo Padrão</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-neutral-400 block mb-1">Vantagens / Benefícios (Separados por vírgula)</label>
                      <textarea
                        value={planForm.features}
                        onChange={(e) => setPlanForm({ ...planForm, features: e.target.value })}
                        placeholder="Ex: Splits ilimitados, Relatórios avançados, Suporte 24h"
                        rows={2}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-neutral-800 font-bold outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                      <button
                        onClick={() => {
                          setEditingPlanIndex(null);
                          setShowAddPlanForm(false);
                          resetPlanForm();
                        }}
                        className="px-4 py-2 border border-neutral-200 hover:border-neutral-400 text-xs font-bold rounded-xl bg-white text-neutral-700 cursor-pointer transition shadow-2xs"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={handleSavePlan}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl cursor-pointer transition border-none shadow-sm"
                      >
                        💾 Salvar Plano
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* MODAL: NEW WHITE LABEL */}
      <div className={`fixed inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center z-50 transition-all duration-300 ${isWlModalOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
        <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl border border-neutral-200">
          <div className="flex justify-between items-center pb-3 border-b border-neutral-100 mb-4">
            <h3 className="font-extrabold text-neutral-900 text-sm">Criar Novo White Label</h3>
            <button 
              onClick={handleCloseWlModal}
              className="w-6 h-6 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-xs font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="space-y-3.5 mb-6 text-xs">
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="font-bold text-neutral-400 block mb-1">Razão Social</label>
                <input 
                  type="text" 
                  value={nwlName} 
                  onChange={(e) => setNwlName(e.target.value)} 
                  placeholder="Ex: Alfa Pagamentos Ltda" 
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="font-bold text-neutral-400 block mb-1">CNPJ</label>
                <input 
                  type="text" 
                  value={nwlCnpj} 
                  onChange={(e) => setNwlCnpj(e.target.value)} 
                  placeholder="00.000.000/0001-00" 
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl outline-none focus:border-black font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="font-bold text-neutral-400 block mb-1">Email Financeiro</label>
                <input 
                  type="email" 
                  value={nwlEmail} 
                  onChange={(e) => setNwlEmail(e.target.value)} 
                  placeholder="financeiro@empresa.com" 
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="font-bold text-neutral-400 block mb-1">WL Pai (Opcional)</label>
                <select 
                  value={nwlParent || ''} 
                  onChange={(e) => setNwlParent(e.target.value ? e.target.value : null)}
                  className="w-full px-3 py-2 border border-neutral-200 bg-white rounded-xl outline-none focus:border-black"
                >
                  <option value="">Nenhum (B1 Pay Direto)</option>
                  {wlData.filter(w => !w.parentId).map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="border-t border-neutral-100 pt-3.5 mt-2">
              <strong className="text-neutral-700 block mb-2 font-black uppercase text-[10px] tracking-wider">Custos base cobrados pela B1</strong>
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="text-[9px] font-bold text-neutral-400 block mb-0.5">Split (R$/tx)</label>
                  <input type="number" value={nwlB1Split} onChange={(e) => setNwlB1Split(parseFloat(e.target.value) || 0)} className="w-full px-2 py-1.5 border border-neutral-200 rounded font-mono" />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-neutral-400 block mb-0.5">DIMP (R$/un)</label>
                  <input type="number" value={nwlB1Dimp} onChange={(e) => setNwlB1Dimp(parseFloat(e.target.value) || 0)} className="w-full px-2 py-1.5 border border-neutral-200 rounded font-mono" />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-neutral-400 block mb-0.5">SLC (R$/lote)</label>
                  <input type="number" value={nwlB1Slc} onChange={(e) => setNwlB1Slc(parseFloat(e.target.value) || 0)} className="w-full px-2 py-1.5 border border-neutral-200 rounded font-mono" />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-neutral-400 block mb-0.5">MGM (R$/mês)</label>
                  <input type="number" value={nwlB1Mgm} onChange={(e) => setNwlB1Mgm(parseFloat(e.target.value) || 0)} className="w-full px-2 py-1.5 border border-neutral-200 rounded font-mono" />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <button 
              onClick={handleCloseWlModal}
              className="px-4 py-2 border border-neutral-200 hover:border-black text-neutral-700 font-bold rounded-xl cursor-pointer"
            >
              Cancelar
            </button>
            <button 
              onClick={handleCreateWl}
              className="px-4 py-2 bg-black hover:bg-neutral-800 text-white font-bold rounded-xl cursor-pointer"
            >
              Criar White Label
            </button>
          </div>
        </div>
      </div>

      {/* MODAL: EDIT WHITE LABEL PREÇOS */}
      <div className={`fixed inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center z-50 transition-all duration-300 ${isEditWlModalOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
        <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl border border-neutral-200">
          <div className="flex justify-between items-center pb-3 border-b border-neutral-100 mb-4">
            <h3 className="font-extrabold text-neutral-900 text-sm">Precificação — {selectedWlToEdit?.name}</h3>
            <button 
              onClick={() => setIsEditWlModalOpen(false)}
              className="w-6 h-6 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-xs font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="space-y-4 mb-6 text-xs">
            <div className="bg-neutral-50 p-4 rounded-xl space-y-3.5 border border-neutral-200">
              <strong className="text-neutral-700 block text-[10px] font-black uppercase tracking-wider">Custo cobrado pela B1 Pay</strong>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-neutral-400 font-bold block mb-1">Split (R$/tx)</label>
                  <input type="number" value={ewlB1Split} onChange={(e) => setEwlB1Split(parseFloat(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-neutral-200 rounded font-mono font-bold" />
                </div>
                <div>
                  <label className="text-neutral-400 font-bold block mb-1">DIMP (R$/un)</label>
                  <input type="number" value={ewlB1Dimp} onChange={(e) => setEwlB1Dimp(parseFloat(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-neutral-200 rounded font-mono font-bold" />
                </div>
                <div>
                  <label className="text-neutral-400 font-bold block mb-1">SLC (R$/lote)</label>
                  <input type="number" value={ewlB1Slc} onChange={(e) => setEwlB1Slc(parseFloat(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-neutral-200 rounded font-mono font-bold" />
                </div>
              </div>
              <div>
                <label className="text-neutral-400 font-bold block mb-1">MGM Mínimo Garantido (R$/mês)</label>
                <input type="number" value={ewlB1Mgm} onChange={(e) => setEwlB1Mgm(parseFloat(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-neutral-200 rounded font-mono font-bold" />
              </div>
            </div>

            <div className="bg-blue-50/50 p-4 rounded-xl space-y-3.5 border border-blue-200/50">
              <strong className="text-blue-700 block text-[10px] font-black uppercase tracking-wider">Taxas de revenda sugeridas pelo WL</strong>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-neutral-400 font-bold block mb-1">Split (R$/tx)</label>
                  <input type="number" value={ewlWlSplit} onChange={(e) => setEwlWlSplit(parseFloat(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-neutral-200 rounded font-mono font-bold" />
                </div>
                <div>
                  <label className="text-neutral-400 font-bold block mb-1">DIMP (R$/un)</label>
                  <input type="number" value={ewlWlDimp} onChange={(e) => setEwlWlDimp(parseFloat(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-neutral-200 rounded font-mono font-bold" />
                </div>
                <div>
                  <label className="text-neutral-400 font-bold block mb-1">SLC (R$/lote)</label>
                  <input type="number" value={ewlWlSlc} onChange={(e) => setEwlWlSlc(parseFloat(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-neutral-200 rounded font-mono font-bold" />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <button 
              onClick={() => setIsEditWlModalOpen(false)}
              className="px-4 py-2 border border-neutral-200 hover:border-black text-neutral-700 font-bold rounded-xl cursor-pointer bg-white"
            >
              Cancelar
            </button>
            <button 
              onClick={handleSaveEditWl}
              className="px-4 py-2 bg-black hover:bg-neutral-800 text-white font-bold rounded-xl cursor-pointer"
            >
              💾 Salvar Precificação
            </button>
          </div>
        </div>
      </div>

      {/* MODAL: NEW PARTNER */}
      <div className={`fixed inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center z-50 transition-all duration-300 ${isPartnerModalOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
        <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl border border-neutral-200">
          <div className="flex justify-between items-center pb-3 border-b border-neutral-100 mb-4">
            <h3 className="font-extrabold text-neutral-900 text-sm">Criar Novo Parceiro Comercial</h3>
            <button 
              onClick={() => setIsPartnerModalOpen(false)}
              className="w-6 h-6 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-xs font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="space-y-3.5 mb-6 text-xs">
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="font-bold text-neutral-400 block mb-1">Razão Social</label>
                <input 
                  type="text" 
                  value={npName} 
                  onChange={(e) => setNpName(e.target.value)} 
                  placeholder="Ex: Stone payments LTDA" 
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl outline-none focus:border-black font-semibold"
                />
              </div>
              <div>
                <label className="font-bold text-neutral-400 block mb-1">CNPJ</label>
                <input 
                  type="text" 
                  value={npCnpj} 
                  onChange={(e) => setNpCnpj(e.target.value)} 
                  placeholder="00.000.000/0001-00" 
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl outline-none focus:border-black font-mono font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="font-bold text-neutral-400 block mb-1">MGM Franquia Mínima (R$)</label>
                <input 
                  type="number" 
                  value={npMgm} 
                  onChange={(e) => setNpMgm(parseFloat(e.target.value) || 0)} 
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl font-mono font-bold"
                />
              </div>
              <div>
                <label className="font-bold text-neutral-400 block mb-1">Desconto Comercial (%)</label>
                <input 
                  type="number" 
                  value={npDiscount} 
                  onChange={(e) => setNpDiscount(parseInt(e.target.value) || 0)} 
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl font-mono font-bold"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-neutral-400 block mb-1">SLA Contratual</label>
              <select 
                value={npSla}
                onChange={(e) => setNpSla(e.target.value as Partner['sla'])}
                className="w-full px-3 py-2 border border-neutral-200 bg-white rounded-xl outline-none"
              >
                <option value="standard">Standard SLA (Horário Comercial)</option>
                <option value="prioritario">Prioritário (Suporte 12h)</option>
                <option value="dedicado">Dedicado CIP 24x7</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <button 
              onClick={() => setIsPartnerModalOpen(false)}
              className="px-4 py-2 border border-neutral-200 hover:border-black text-neutral-700 font-bold rounded-xl cursor-pointer bg-white text-xs"
            >
              Cancelar
            </button>
            <button 
              onClick={handleCreatePartner}
              className="px-4 py-2 bg-black hover:bg-neutral-800 text-white font-bold rounded-xl cursor-pointer text-xs"
            >
              Gerar Chave & Criar Parceiro
            </button>
          </div>
        </div>
      </div>

      {/* MODAL: NEW INTERNAL USER */}
      <div className={`fixed inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center z-50 transition-all duration-300 ${isUserModalOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
        <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl border border-neutral-200">
          <div className="flex justify-between items-center pb-3 border-b border-neutral-100 mb-4">
            <h3 className="font-extrabold text-neutral-900 text-sm">Adicionar Usuário Backoffice</h3>
            <button 
              onClick={() => setIsUserModalOpen(false)}
              className="w-6 h-6 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-xs font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="space-y-3.5 mb-6 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-neutral-400 block mb-1">Nome</label>
                <input type="text" value={nuName} onChange={(e) => setNuName(e.target.value)} placeholder="Ex: Lucas" className="w-full px-3 py-2 border border-neutral-200 rounded-xl outline-none" />
              </div>
              <div>
                <label className="font-bold text-neutral-400 block mb-1">Sobrenome</label>
                <input type="text" value={nuLast} onChange={(e) => setNuLast(e.target.value)} placeholder="Ex: Silva" className="w-full px-3 py-2 border border-neutral-200 rounded-xl outline-none" />
              </div>
            </div>

            <div>
              <label className="font-bold text-neutral-400 block mb-1">Email profissional</label>
              <input type="email" value={nuEmail} onChange={(e) => setNuEmail(e.target.value)} placeholder="email@b1pay.com" className="w-full px-3 py-2 border border-neutral-200 rounded-xl outline-none" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-neutral-400 block mb-1">Papel / Nível</label>
                <select value={nuRole} onChange={(e) => setNuRole(e.target.value as any)} className="w-full px-3 py-2 border border-neutral-200 bg-white rounded-xl outline-none">
                  <option value="admin">Administrador</option>
                  <option value="operator">Operador</option>
                  <option value="viewer">Visualizador</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-neutral-400 block mb-1">Departamento</label>
                <select value={nuDept} onChange={(e) => setNuDept(e.target.value)} className="w-full px-3 py-2 border border-neutral-200 bg-white rounded-xl outline-none">
                  <option value="Financeiro">Financeiro</option>
                  <option value="TI">TI & Infraestrutura</option>
                  <option value="Compliance">Compliance</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <button 
              onClick={() => setIsUserModalOpen(false)}
              className="px-4 py-2 border border-neutral-200 hover:border-black text-neutral-700 font-bold rounded-xl cursor-pointer bg-white text-xs"
            >
              Cancelar
            </button>
            <button 
              onClick={handleCreateUser}
              className="px-4 py-2 bg-black hover:bg-neutral-800 text-white font-bold rounded-xl cursor-pointer text-xs"
            >
              Convidar & Enviar Acesso
            </button>
          </div>
        </div>
      </div>

    </div>
  );

  function splitTabPendingView() {
    if (splitSubTab !== 'pending') return null;
    return (
      <div className="space-y-4">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs font-bold text-amber-800 flex items-start gap-2.5">
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          <span>⚠️ 3 splits aguardam reprocessamento ou autorização manual pendente de limites de conformidade.</span>
        </div>

        <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-neutral-50 text-[9px] font-bold text-neutral-400 uppercase tracking-wider border-b border-neutral-200">
                  <th className="p-3.5">Protocolo</th>
                  <th className="p-3.5">Destinatário</th>
                  <th className="p-3.5 text-right">Valor</th>
                  <th className="p-3.5 text-center">Tentativas</th>
                  <th className="p-3.5">Motivo Erro</th>
                  <th className="p-3.5">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-bold">
                <tr>
                  <td className="p-3.5 font-mono text-neutral-500">#882947</td>
                  <td className="p-3.5">Fornecedor XY</td>
                  <td className="p-3.5 text-right">R$ 1.800,00</td>
                  <td className="p-3.5 text-center">3</td>
                  <td className="p-3.5"><span className="bg-red-50 text-red-700 px-1.5 py-0.5 rounded text-[10px]">Chave PIX inativa</span></td>
                  <td className="p-3.5">
                    <button onClick={() => alert('Reprocessamento iniciado.')} className="px-2 py-1 bg-neutral-100 hover:bg-neutral-200 border rounded text-[10px] cursor-pointer">↻ Reprocessar</button>
                  </td>
                </tr>
                <tr>
                  <td className="p-3.5 font-mono text-neutral-500">#882948</td>
                  <td className="p-3.5">João Silva</td>
                  <td className="p-3.5 text-right">R$ 1.000,00</td>
                  <td className="p-3.5 text-center">1</td>
                  <td className="p-3.5"><span className="bg-red-50 text-red-700 px-1.5 py-0.5 rounded text-[10px]">Saldo insuficiente</span></td>
                  <td className="p-3.5">
                    <button onClick={() => alert('Reprocessamento iniciado.')} className="px-2 py-1 bg-neutral-100 hover:bg-neutral-200 border rounded text-[10px] cursor-pointer">↻ Reprocessar</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  function partnerId(id: string): React.Key | null | undefined {
    return id;
  }
};
