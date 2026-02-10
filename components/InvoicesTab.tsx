
import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Search, 
  Calendar,
  Filter,
  MoreVertical,
  ChevronDown,
  // Added missing ClipboardList icon
  ClipboardList
} from 'lucide-react';
import { Invoice, Service, AppConfig, PaymentStatus, PaymentMethod } from '../types';
import { formatCurrency, generateId, getAlertLevel, getDaysOverdue } from '../utils';
import { format, parseISO, isValid } from 'date-fns';
import { PAYMENT_METHODS } from '../constants';

interface InvoicesTabProps {
  invoices: Invoice[];
  setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
  services: Service[];
  config: AppConfig;
}

const InvoicesTab: React.FC<InvoicesTabProps> = ({ invoices, setInvoices, services, config }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<PaymentStatus | 'Todos'>('Todos');

  // Form state
  const [formData, setFormData] = useState<Partial<Invoice>>({
    serviceId: '',
    competence: format(new Date(), 'MM/yyyy'),
    dueDate: format(new Date(), 'yyyy-MM-dd'),
    value: 0,
    status: 'Pendente',
  });

  const handleLaunch = () => {
    const service = services.find(s => s.id === formData.serviceId);
    if (!service || !formData.dueDate || !formData.value) return;

    const newInvoice: Invoice = {
      id: generateId(),
      serviceId: service.id,
      serviceName: service.name,
      category: service.category,
      provider: service.provider,
      competence: formData.competence!,
      dueDate: formData.dueDate!,
      value: formData.value!,
      status: 'Pendente',
      notes: formData.notes,
    };

    setInvoices(prev => [...prev, newInvoice]);
    setIsAdding(false);
    setFormData({
      serviceId: '',
      competence: format(new Date(), 'MM/yyyy'),
      dueDate: format(new Date(), 'yyyy-MM-dd'),
      value: 0,
      status: 'Pendente',
    });
  };

  const handleMarkAsPaid = (id: string) => {
    const paidValueStr = prompt("Valor pago:", invoices.find(i => i.id === id)?.value.toString());
    const paidValue = paidValueStr ? parseFloat(paidValueStr) : undefined;
    
    if (paidValue === undefined || isNaN(paidValue)) return;

    setInvoices(prev => prev.map(inv => inv.id === id ? {
      ...inv,
      status: 'Pago',
      paymentDate: format(new Date(), 'yyyy-MM-dd'),
      paidValue: paidValue,
      paymentMethod: 'Multicaixa' // Default or ask
    } : inv));
  };

  const handleDelete = (id: string) => {
    if (confirm('Excluir esta fatura permanentemente?')) {
      setInvoices(prev => prev.filter(i => i.id !== id));
    }
  };

  const filteredInvoices = useMemo(() => {
    return invoices
      .filter(i => {
        const matchesSearch = i.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             i.provider.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'Todos' || i.status === filterStatus;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => parseISO(b.dueDate).getTime() - parseISO(a.dueDate).getTime());
  }, [invoices, searchTerm, filterStatus]);

  const today = new Date();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Pesquisar faturas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-4 py-2 bg-white border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none min-w-[140px]"
          >
            <option value="Todos">Todos Status</option>
            <option value="Pendente">Pendente</option>
            <option value="Pago">Pago</option>
            <option value="Vencido">Vencido</option>
          </select>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center justify-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
        >
          <Plus className="w-5 h-5" />
          <span>Lançar Fatura</span>
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-2xl border shadow-xl animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">Lançamento de Fatura</h3>
            <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-gray-100 rounded-lg">
              <ChevronDown className="w-5 h-5 text-gray-400 rotate-180" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase">Serviço</label>
              <select 
                value={formData.serviceId}
                onChange={(e) => {
                  const s = services.find(x => x.id === e.target.value);
                  setFormData({ 
                    ...formData, 
                    serviceId: e.target.value,
                    value: s?.estimatedValue || 0
                  });
                }}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">Selecione...</option>
                {services.map(s => <option key={s.id} value={s.id}>{s.name} ({s.provider})</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase">Competência</label>
              <input 
                type="text" 
                placeholder="MM/AAAA"
                value={formData.competence}
                onChange={(e) => setFormData({ ...formData, competence: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase">Vencimento</label>
              <input 
                type="date" 
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase">Valor ({config.currency})</label>
              <input 
                type="number" 
                value={formData.value || ''}
                onChange={(e) => setFormData({ ...formData, value: parseFloat(e.target.value) })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-3">
            <button onClick={() => setIsAdding(false)} className="px-6 py-2 text-gray-500 hover:bg-gray-100 rounded-xl">Cancelar</button>
            <button onClick={handleLaunch} className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-md">Lançar Agora</button>
          </div>
        </div>
      )}

      {/* Invoice List (Table) */}
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Fatura / Serviço</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Competência</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Vencimento</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Valor</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredInvoices.map(inv => {
                const daysOverdue = getDaysOverdue(inv, today);
                const alertLevel = getAlertLevel(inv, today, config.alertDaysShort, config.alertDaysLong);
                
                return (
                  <tr key={inv.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-bold text-gray-900">{inv.serviceName}</p>
                        <p className="text-xs text-gray-400">{inv.provider}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                      {inv.competence}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{format(parseISO(inv.dueDate), 'dd/MM/yyyy')}</span>
                        {daysOverdue > 0 && inv.status !== 'Pago' && (
                          <span className="text-[10px] text-red-500 font-bold uppercase">{daysOverdue} dias em atraso</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-800">
                      {formatCurrency(inv.value, config.currency)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={inv.status} alertLevel={alertLevel} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {inv.status !== 'Pago' && (
                          <button 
                            onClick={() => handleMarkAsPaid(inv.id)}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                            title="Marcar como Pago"
                          >
                            <CheckCircle2 className="w-5 h-5" />
                          </button>
                        )}
                        <button 
                          onClick={() => handleDelete(inv.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredInvoices.length === 0 && (
          <div className="py-20 text-center">
            <ClipboardList className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 italic">Nenhuma fatura encontrada.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export const StatusBadge: React.FC<{ status: PaymentStatus, alertLevel: any }> = ({ status, alertLevel }) => {
  if (status === 'Pago') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
        <CheckCircle2 className="w-3 h-3" /> PAGO
      </span>
    );
  }

  const alertConfigs = {
    OVERDUE: { label: 'VENCIDO', classes: 'bg-red-100 text-red-700', icon: AlertCircle },
    TODAY: { label: 'VENCE HOJE', classes: 'bg-orange-100 text-orange-700', icon: Clock },
    SOON_SHORT: { label: 'EM BREVE', classes: 'bg-amber-100 text-amber-700', icon: AlertCircle },
    SOON_LONG: { label: 'PENDENTE', classes: 'bg-blue-100 text-blue-700', icon: Clock },
    NONE: { label: 'PENDENTE', classes: 'bg-gray-100 text-gray-700', icon: Clock },
  };

  const config = (alertConfigs as any)[alertLevel || 'NONE'];

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${config.classes}`}>
      <config.icon className="w-3 h-3" /> {config.label}
    </span>
  );
};

export default InvoicesTab;
