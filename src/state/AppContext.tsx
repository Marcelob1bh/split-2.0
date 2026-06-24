import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Transaction, 
  Recipient, 
  WhiteLabel, 
  Plan, 
  ServiceFee, 
  LogEntry, 
  SplitHistoryItem, 
  AgendaItem, 
  Partner 
} from '../types';

interface AppContextType {
  transactions: Transaction[];
  recipients: Recipient[];
  wlData: WhiteLabel[];
  plans: Plan[];
  serviceFee: ServiceFee;
  logs: LogEntry[];
  splitHistory: SplitHistoryItem[];
  agendaItems: AgendaItem[];
  partners: Partner[];
  clientBalance: number;
  splitSentTotal: number;
  addTransaction: (tx: Transaction) => void;
  addRecipient: (rec: Recipient) => void;
  addSplitHistory: (split: SplitHistoryItem) => void;
  updatePlans: (plans: Plan[]) => void;
  updateServiceFee: (fee: ServiceFee) => void;
  updateWhiteLabels: (wls: WhiteLabel[]) => void;
  updatePartners: (partners: Partner[]) => void;
  clearLogs: () => void;
  addLog: (cat: LogEntry['cat'], msg: string, st: LogEntry['st']) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initial Client Balance (derived from initial transactions, or fixed starting balance)
  const [clientBalance, setClientBalance] = useState(4422.15);
  const [splitSentTotal, setSplitSentTotal] = useState(0.00);

  // Emojis mapping for Lucide icons or flags
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: 't1', code: 'PIX-7721', date: '2026-06-07', time: '14:30', name: 'PIX', method: 'PIX', flag: '⚡', gross: 850, net: 850, status: 'APPROVED', settle: null, installments: 1 },
    { id: 't2', code: 'TRX-1001', date: '2026-06-07', time: '13:45', name: 'Crédito Visa', method: 'CREDITO', flag: '💳', gross: 1200, net: 1140, status: 'APPROVED', settle: 'ANTECIPADA', installments: 2 },
    { id: 't3', code: 'PIX-7722', date: '2026-06-07', time: '13:15', name: 'PIX', method: 'PIX', flag: '⚡', gross: 432.15, net: 432.15, status: 'APPROVED', settle: null, installments: 1 },
    { id: 't4', code: 'TRX-1002', date: '2026-06-07', time: '12:30', name: 'Débito Master', method: 'DEBITO', flag: '🏧', gross: 450, net: 432.15, status: 'APPROVED', settle: 'FLUXO', installments: 1 },
    { id: 't5', code: 'TRX-1003', date: '2026-06-07', time: '10:45', name: 'Crédito Elo', method: 'CREDITO', flag: '💳', gross: 3000, net: 2850, status: 'APPROVED', settle: 'ANTECIPADA', installments: 3 },
    { id: 't6', code: 'PIX-7723', date: '2026-06-07', time: '09:50', name: 'PIX', method: 'PIX', flag: '⚡', gross: 120, net: 120, status: 'APPROVED', settle: null, installments: 1 },
    { id: 't7', code: 'TRX-1004', date: '2026-06-07', time: '09:22', name: 'Débito Visa', method: 'DEBITO', flag: '🏧', gross: 1890, net: 0, status: 'DENIED', settle: null, installments: 1 },
    { id: 't8', code: 'TRX-1005', date: '2026-06-05', time: '11:00', name: 'Crédito Visa', method: 'CREDITO', flag: '💳', gross: 350, net: 330, status: 'APPROVED', settle: null, installments: 1 },
    { id: 't9', code: 'TRX-1006', date: '2026-06-04', time: '12:00', name: 'Crédito Master', method: 'CREDITO', flag: '💳', gross: 2500, net: 2350, status: 'APPROVED', settle: null, installments: 6 },
    { id: 't10', code: 'PIX-7725', date: '2026-06-03', time: '09:00', name: 'PIX', method: 'PIX', flag: '⚡', gross: 450, net: 450, status: 'APPROVED', settle: null, installments: 1 },
  ]);

  const [recipients, setRecipients] = useState<Recipient[]>([
    { id: 'r1', name: 'Mariana Almeida', doc: '***.492.108-**', pix: 'mariana@email.com', color: '#059669' },
    { id: 'r2', name: 'Ricardo Pereira', doc: '***.281.990-**', pix: 'ricardo@email.com', color: '#7c3aed' },
    { id: 'r3', name: 'Lucas Castro', doc: '***.003.554-**', pix: null, bank: '237', agency: '1234', account: '54321-0', color: '#0284c7' },
    { id: 'r4', name: 'Distribuidora ABC', doc: '**.***.****/0001-**', pix: null, bank: '001', agency: '3456', account: '99887-1', color: '#d97706' },
    { id: 'r5', name: 'Carlos Mendes', doc: '***.452.881-**', pix: 'carlos@email.com', color: '#db2777' },
  ]);

  const [wlData, setWlData] = useState<WhiteLabel[]>([
    { id: 'wl1', parentId: null, name: 'Fintechx Payments', cnpj: '12.345.678/0001-90', email: 'financeiro@fintechx.com.br', status: 'active', createdAt: '12/01/2026', b1Split: 0.15, b1Dimp: 0.03, b1Slc: 0.02, b1Mgm: 15000, wlSplit: 0.30, wlDimp: 0.05, wlSlc: 0.04, subWls: 2, clients: 142 },
    { id: 'wl2', parentId: null, name: 'MercApp Brasil', cnpj: '98.765.432/0001-11', email: 'ops@mercapp.com.br', status: 'active', createdAt: '03/02/2026', b1Split: 0.18, b1Dimp: 0.03, b1Slc: 0.02, b1Mgm: 8000, wlSplit: 0.35, wlDimp: 0.06, wlSlc: 0.05, subWls: 1, clients: 58 },
    { id: 'wl3', parentId: null, name: 'Cobrelabs LTDA', cnpj: '55.444.333/0001-22', email: 'ti@cobrelabs.io', status: 'active', createdAt: '18/03/2026', b1Split: 0.20, b1Dimp: 0.04, b1Slc: 0.03, b1Mgm: 5000, wlSplit: 0.40, wlDimp: 0.07, wlSlc: 0.05, subWls: 0, clients: 31 },
    { id: 'wl4', parentId: 'wl1', name: 'SubWL Alfa Pagamentos', cnpj: '11.222.333/0001-44', email: 'contato@alfapag.com', status: 'active', createdAt: '20/04/2026', b1Split: 0.30, b1Dimp: 0.05, b1Slc: 0.04, b1Mgm: 3000, wlSplit: 0.45, wlDimp: 0.08, wlSlc: 0.06, subWls: 0, clients: 19 },
    { id: 'wl5', parentId: 'wl1', name: 'SubWL Beta Tech', cnpj: '22.333.444/0001-55', email: 'adm@betatech.dev', status: 'active', createdAt: '01/05/2026', b1Split: 0.30, b1Dimp: 0.05, b1Slc: 0.04, b1Mgm: 3000, wlSplit: 0.50, wlDimp: 0.09, wlSlc: 0.07, subWls: 0, clients: 8 },
    { id: 'wl6', parentId: 'wl2', name: 'SubWL Gama Pay', cnpj: '33.444.555/0001-66', email: 'fin@gamapay.com.br', status: 'inactive', createdAt: '10/05/2026', b1Split: 0.35, b1Dimp: 0.06, b1Slc: 0.05, b1Mgm: 2000, wlSplit: 0.55, wlDimp: 0.10, wlSlc: 0.08, subWls: 0, clients: 4 },
  ]);

  const [plans, setPlans] = useState<Plan[]>([
    { name: 'Starter', price: 49, color: '#333333', cobranca: 'por_operacao', features: ['Até 500 splits/mês', 'Tarifa descontada por operação', 'Relatórios básicos'], pixCashOut: 1.50, splitFee: 2.00, antecip: 0 },
    { name: 'Professional', price: 149, color: '#000000', cobranca: 'mensal', features: ['Splits ilimitados', 'Tarifa cobrada no fechamento do mês', 'Relatórios avançados', 'Antecipação D+0'], pixCashOut: 1.00, splitFee: 0.50, antecip: 1.89, isCurrent: true },
    { name: 'Business', price: 499, color: '#0066FF', cobranca: 'mensal', features: ['Splits ilimitados', 'Tarifa cobrada no fechamento do mês', 'Relatórios CIP', 'SLA dedicado'], pixCashOut: 0.50, splitFee: 0.20, antecip: 1.89 },
  ]);

  const [serviceFee, setServiceFee] = useState<ServiceFee>({
    pixCashOut: 1.00,
    splitFee: 0.50,
    antecip: 1.89,
    apiSplit: 0.08,
    pixIn: 0.99,
    dimp: 0.05
  });

  const [logs, setLogs] = useState<LogEntry[]>([
    { time: '20:01:04', cat: 'SISTEMA', msg: 'Arquivo SLC-20260607-001 gerado e enviado à CIP com sucesso.', st: 'SUCESSO' },
    { time: '19:58:22', cat: 'OPERACIONAL', msg: 'Corte de 20:00h executado — R$ 284.420,15 processados em 14 splits.', st: 'SUCESSO' },
    { time: '17:20:15', cat: 'SISTEMA', msg: 'Split #882941 processado — Mariana Almeida R$ 2.211,08 (PIX)', st: 'INFO' },
    { time: '17:20:15', cat: 'SEGURANÇA', msg: 'Assinatura HMAC-SHA256 validada para webhook de split confirmação.', st: 'INFO' },
    { time: '16:45:03', cat: 'COMPLIANCE', msg: 'DIMP DIMP_B1_202606_001.txt auditado — 48 registros conformes.', st: 'SUCESSO' },
    { time: '14:10:00', cat: 'OPERACIONAL', msg: 'Split #882944 (Distribuidora ABC) aguardando aprovação manual.', st: 'AVISO' },
    { time: '11:30:00', cat: 'SISTEMA', msg: 'Split #882945 falhou: Chave PIX inativa (Carlos Mendes).', st: 'ERRO' },
  ]);

  const [splitHistory, setSplitHistory] = useState<SplitHistoryItem[]>([]);

  const [agendaItems, setAgendaItems] = useState<AgendaItem[]>([
    { day: 8, month: 6, year: 2026, type: 'D+1', desc: 'Crédito Visa 2x (TRX-1001)', gross: 1200, net: 600, status: 'pending' },
    { day: 8, month: 6, year: 2026, type: 'D+1', desc: 'Débito Master (TRX-1002)', gross: 450, net: 432.15, status: 'pending' },
    { day: 10, month: 6, year: 2026, type: 'D+3', desc: 'Crédito Elo 3x — parc. 2/3 (TRX-1003)', gross: 3000, net: 950, status: 'pending' },
    { day: 15, month: 6, year: 2026, type: 'D+30', desc: 'Crédito Elo 3x — parc. 3/3 (TRX-1003)', gross: 3000, net: 950, status: 'pending' },
    { day: 5, month: 7, year: 2026, type: 'D+30', desc: 'Crédito Master 6x — parc. 2/6 (TRX-1006)', gross: 2500, net: 391, status: 'pending' },
    { day: 4, month: 6, year: 2026, type: 'D+1', desc: 'PIX recebimento', gross: 450, net: 450, status: 'received' },
    { day: 3, month: 6, year: 2026, type: 'D+1', desc: 'PIX recebimento', gross: 120, net: 120, status: 'received' },
  ]);

  const [partners, setPartners] = useState<Partner[]>([
    { id: 'p1', name: 'Fintechx Payments', cnpj: '12.345.678/0001-90', key: 'sk_live_ftx_a3f9k2m8', splitTx: 148420, dimpUn: 480, slcLots: 62, mgm: 15000, discount: 0, sla: 'prioritario', status: 'active', billStatus: 'paid' },
    { id: 'p2', name: 'MercApp Brasil', cnpj: '98.765.432/0001-11', key: 'sk_live_mab_p1q7x4z6', splitTx: 42180, dimpUn: 210, slcLots: 28, mgm: 15000, discount: 0, sla: 'standard', status: 'active', billStatus: 'paid' },
    { id: 'p3', name: 'Cobrelabs LTDA', cnpj: '55.432.100/0001-44', key: 'sk_live_cob_w0j5r8n2', splitTx: 8920, dimpUn: 88, slcLots: 10, mgm: 15000, discount: 0, sla: 'standard', status: 'active', billStatus: 'pending' },
    { id: 'p4', name: 'Pagmax Tech', cnpj: '33.211.000/0001-77', key: 'sk_live_pgm_m3k9p5q1', splitTx: 0, dimpUn: 0, slcLots: 0, mgm: 15000, discount: 0, sla: 'standard', status: 'inactive', billStatus: 'not-billed' },
  ]);

  const addTransaction = (tx: Transaction) => {
    setTransactions((prev) => [tx, ...prev]);
  };

  const addRecipient = (rec: Recipient) => {
    setRecipients((prev) => [...prev, rec]);
  };

  const addLog = (cat: LogEntry['cat'], msg: string, st: LogEntry['st']) => {
    const time = new Date().toLocaleTimeString('pt-BR');
    setLogs((prev) => [{ time, cat, msg, st }, ...prev]);
  };

  const addSplitHistory = (split: SplitHistoryItem) => {
    setSplitHistory((prev) => [split, ...prev]);
    
    // De-crease available balance
    setClientBalance((prev) => Math.max(0, prev - split.total));
    setSplitSentTotal((prev) => prev + split.total);

    // Append to Backoffice logs
    addLog(
      'OPERACIONAL',
      `Split enviado pelo aplicativo: ${split.participants.length} participantes, total ${split.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}. Prot: ${split.protocol}`,
      'SUCESSO'
    );

    // Automatically deduct transactions nets or mark as split if applicable
    // (In our app, we can just log it nicely and show it in the split history list!)
  };

  const updatePlans = (newPlans: Plan[]) => {
    setPlans(newPlans);
    
    // Dynamically update Client View rates based on the marked default/current plan
    const current = newPlans.find((p) => p.isCurrent);
    if (current) {
      setServiceFee((prev) => ({
        ...prev,
        pixCashOut: current.pixCashOut,
        splitFee: current.splitFee,
        antecip: current.antecip,
      }));
    }
  };

  const updateServiceFee = (fee: ServiceFee) => {
    setServiceFee(fee);
  };

  const updateWhiteLabels = (wls: WhiteLabel[]) => {
    setWlData(wls);
  };

  const updatePartners = (newPartners: Partner[]) => {
    setPartners(newPartners);
  };

  const clearLogs = () => {
    setLogs([]);
  };

  return (
    <AppContext.Provider value={{
      transactions,
      recipients,
      wlData,
      plans,
      serviceFee,
      logs,
      splitHistory,
      agendaItems,
      partners,
      clientBalance,
      splitSentTotal,
      addTransaction,
      addRecipient,
      addSplitHistory,
      updatePlans,
      updateServiceFee,
      updateWhiteLabels,
      updatePartners,
      clearLogs,
      addLog,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
