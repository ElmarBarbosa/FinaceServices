
import { differenceInDays, isBefore, isSameDay, addDays, format, parseISO } from 'date-fns';
import { Invoice, AlertLevel } from './types';

export const getAlertLevel = (invoice: Invoice, today: Date, shortDays: number, longDays: number): AlertLevel => {
  if (invoice.status === 'Pago') return AlertLevel.NONE;
  
  const dueDate = parseISO(invoice.dueDate);
  
  if (isBefore(dueDate, today) && !isSameDay(dueDate, today)) {
    return AlertLevel.OVERDUE;
  }
  
  if (isSameDay(dueDate, today)) {
    return AlertLevel.TODAY;
  }
  
  if (isBefore(dueDate, addDays(today, shortDays + 1))) {
    return AlertLevel.SOON_SHORT;
  }
  
  if (isBefore(dueDate, addDays(today, longDays + 1))) {
    return AlertLevel.SOON_LONG;
  }
  
  return AlertLevel.NONE;
};

export const getDaysOverdue = (invoice: Invoice, today: Date): number => {
  const dueDate = parseISO(invoice.dueDate);
  
  if (invoice.status === 'Pago') {
    if (invoice.paymentDate) {
      const pDate = parseISO(invoice.paymentDate);
      const diff = differenceInDays(pDate, dueDate);
      return diff > 0 ? diff : 0;
    }
    return 0;
  }
  
  const diff = differenceInDays(today, dueDate);
  return diff > 0 ? diff : 0;
};

export const formatCurrency = (val: number, currency: string) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: currency === 'Kz' ? 'AOA' : 'BRL',
  }).format(val).replace('AOA', 'Kz');
};

export const generateId = () => Math.random().toString(36).substr(2, 9).toUpperCase();
