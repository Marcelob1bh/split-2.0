export interface Transaction {
  id: string;
  code: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  name: string;
  method: 'CREDITO' | 'DEBITO' | 'PIX';
  flag: string;
  gross: number;
  net: number;
  status: 'APPROVED' | 'DENIED';
  settle: 'ANTECIPADA' | 'FLUXO' | null;
  installments: number;
}

export interface Recipient {
  id: string;
  name: string;
  doc: string;
  pix: string | null;
  bank?: string | null;
  agency?: string | null;
  account?: string | null;
  color: string;
}

export interface WhiteLabel {
  id: string;
  parentId: string | null;
  name: string;
  cnpj: string;
  email: string;
  status: 'active' | 'inactive';
  createdAt: string;
  b1Split: number;
  b1Dimp: number;
  b1Slc: number;
  b1Mgm: number;
  wlSplit: number;
  wlDimp: number;
  wlSlc: number;
  subWls: number;
  clients: number;
}

export interface Plan {
  name: string;
  price: number;
  color: string;
  cobranca: 'mensal' | 'por_operacao';
  features: string[];
  pixCashOut: number;
  splitFee: number;
  antecip: number;
  isCurrent?: boolean;
}

export interface ServiceFee {
  pixCashOut: number;
  splitFee: number;
  antecip: number;
  apiSplit: number;
  pixIn: number;
  dimp: number;
}

export interface LogEntry {
  time: string;
  cat: 'SISTEMA' | 'OPERACIONAL' | 'SEGURANÇA' | 'COMPLIANCE';
  msg: string;
  st: 'SUCESSO' | 'INFO' | 'AVISO' | 'ERRO';
}

export interface SplitHistoryItem {
  id: string;
  date: string;
  total: number;
  protocol: string;
  participants: {
    recipient: Recipient;
    amount: number;
  }[];
}

export interface AgendaItem {
  day: number;
  month: number;
  year: number;
  type: string;
  desc: string;
  gross: number;
  net: number;
  status: 'pending' | 'received';
}

export interface Partner {
  id: string;
  name: string;
  cnpj: string;
  key: string;
  splitTx: number;
  dimpUn: number;
  slcLots: number;
  mgm: number;
  discount: number;
  sla: 'standard' | 'prioritario' | 'dedicado';
  status: 'active' | 'inactive';
  billStatus: 'paid' | 'pending' | 'not-billed';
}
