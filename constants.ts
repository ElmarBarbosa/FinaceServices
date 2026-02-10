
import { AppConfig, Frequency, PaymentMethod } from './types';

export const DEFAULT_CONFIG: AppConfig = {
  alertDaysShort: 3,
  alertDaysLong: 7,
  currency: 'Kz',
  categories: ['Água', 'Luz', 'Internet', 'TV', 'Limpeza', 'Segurança', 'Impostos', 'Outros'],
  paymentMethods: ['Transferência', 'Cash', 'Multicaixa', 'Depósito'],
};

export const FREQUENCIES: Frequency[] = ['Mensal', 'Trimestral', 'Anual', 'Único'];
export const PAYMENT_METHODS: PaymentMethod[] = ['Transferência', 'Cash', 'Multicaixa', 'Depósito'];
