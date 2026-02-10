
import React, { useMemo } from 'react';
import { 
  Bell, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { Invoice, AppConfig, AlertLevel } from '../types';
import { getAlertLevel, formatCurrency } from '../utils';
import { format, parseISO } from 'date-fns';

interface AlertsTabProps {
  invoices: Invoice[];
  setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
  config: AppConfig;
}

const AlertsTab: React.FC<AlertsTabProps> = ({ invoices, setInvoices, config }) => {
  const today = new Date();

  const urgentInvoices = useMemo(() => {
    return invoices
      .map(inv => ({ 
        ...inv, 
        alertLevel: getAlertLevel(inv, today, config.alertDaysShort, config.alertDaysLong) 
      }))
      .filter(inv => inv.alertLevel !== AlertLevel.NONE && inv.status !== 'Pago')
      .sort((a, b) => parseISO(a.dueDate).getTime() - parseISO(b.dueDate).getTime());
  }, [invoices, config]);

  const stats = {
    vencidas: urgentInvoices.filter(i => i.alertLevel === AlertLevel.OVERDUE).length,
    hoje: urgentInvoices.filter(i => i.alertLevel === AlertLevel.TODAY).length,
    emBreve: urgentInvoices.filter(i => i.alertLevel === AlertLevel.SOON_SHORT || i.alertLevel === AlertLevel.SOON_LONG).length,
  };

  const handlePay = (id: string) => {
    const inv = invoices.find(i => i.id === id);
    if (!inv) return;
    setInvoices(prev => prev.map(item => item.id === id ? { 
      ...item, 
      status: 'Pago', 
      paymentDate: format(today, 'yyyy-MM-dd'),
      paidValue: item.value,
      paymentMethod: 'Multicaixa' 
    } : item));
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
      {/* Alert Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center gap-4">
          <div className="p-3 bg-red-100 text-red-600 rounded-xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Já Vencidas</p>
            <p className="text-2xl font-bold text-red-600">{stats.vencidas}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center gap-4">
          <div className="p-3 bg-orange-100 text-orange-600 rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Vencendo Hoje</p>
            <p className="text-2xl font-bold text-orange-600">{stats.hoje}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Próximos Dias</p>
            <p className="text-2xl font-bold text-blue-600">{stats.emBreve}</p>
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-gray-900">Lista de Urgência</h3>
        {urgentInvoices.length === 0 ? (
          <div className="bg-emerald-50 border border-emerald-100 p-12 text-center rounded-2xl">
            <ShieldAlert className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
            <h4 className="text-emerald-800 font-bold text-lg">Tudo sob controle!</h4>
            <p className="text-emerald-600 mt-1">Você não tem contas urgentes pendentes para os próximos dias.</p>
          </div>
        ) : (
          urgentInvoices.map(inv => (
            <div key={inv.id} className={`
              relative overflow-hidden bg-white border p-5 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:shadow-md
              ${inv.alertLevel === AlertLevel.OVERDUE ? 'border-l-4 border-l-red-500' : ''}
              ${inv.alertLevel === AlertLevel.TODAY ? 'border-l-4 border-l-orange-500' : ''}
              ${inv.alertLevel === AlertLevel.SOON_SHORT ? 'border-l-4 border-l-amber-500' : ''}
              ${inv.alertLevel === AlertLevel.SOON_LONG ? 'border-l-4 border-l-blue-500' : ''}
            `}>
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl shrink-0 ${
                  inv.alertLevel === AlertLevel.OVERDUE ? 'bg-red-50 text-red-600' : 
                  inv.alertLevel === AlertLevel.TODAY ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'
                }`}>
                  {inv.alertLevel === AlertLevel.OVERDUE ? <AlertTriangle className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">{inv.serviceName}</h4>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span className="capitalize">{inv.category}</span>
                    <span>•</span>
                    <span>Vence em {format(parseISO(inv.dueDate), 'dd/MM/yyyy')}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-6">
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">{formatCurrency(inv.value, config.currency)}</p>
                  <p className={`text-xs font-bold uppercase ${
                    inv.alertLevel === AlertLevel.OVERDUE ? 'text-red-500' : 
                    inv.alertLevel === AlertLevel.TODAY ? 'text-orange-500' : 'text-blue-500'
                  }`}>
                    {inv.alertLevel === AlertLevel.OVERDUE ? 'Atrasado' : 
                     inv.alertLevel === AlertLevel.TODAY ? 'Expira hoje' : 'Pendente'}
                  </p>
                </div>
                <button 
                  onClick={() => handlePay(inv.id)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors shadow-lg shadow-gray-200"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Pagar</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AlertsTab;
