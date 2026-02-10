
export type Frequency = 'Mensal' | 'Trimestral' | 'Anual' | 'Único';
export type PaymentStatus = 'Pendente' | 'Pago' | 'Vencido';
export type PaymentMethod = 'Transferência' | 'Cash' | 'Multicaixa' | 'Depósito';

export interface AppConfig {
  alertDaysShort: number;
  alertDaysLong: number;
  currency: string;
  categories: string[];
  paymentMethods: string[];
}

export interface Service {
  id: string;
  name: string;
  category: string;
  provider: string;
  frequency: Frequency;
  dueDay: number;
  estimatedValue?: number;
  active: boolean;
}

export interface Invoice {
  id: string;
  serviceId: string;
  serviceName: string;
  category: string;
  provider: string;
  competence: string; // MM/YYYY
  dueDate: string; // ISO format
  value: number;
  status: PaymentStatus;
  paymentDate?: string;
  paidValue?: number;
  paymentMethod?: PaymentMethod;
  notes?: string;
  receiptLink?: string;
}

export type TabType = 'dashboard' | 'services' | 'invoices' | 'alerts' | 'reports' | 'config';

export enum AlertLevel {
  OVERDUE = 'OVERDUE',
  TODAY = 'TODAY',
  SOON_SHORT = 'SOON_SHORT',
  SOON_LONG = 'SOON_LONG',
  NONE = 'NONE'
}
