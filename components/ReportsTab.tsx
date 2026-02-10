
import React, { useMemo, useState } from 'react';
import { 
  BarChart3, 
  Download, 
  Filter, 
  Calendar,
  Layers,
  Users
} from 'lucide-react';
import { Invoice, AppConfig } from '../types';
import { formatCurrency } from '../utils';
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';

interface ReportsTabProps {
  invoices: Invoice[];
  config: AppConfig;
}

const ReportsTab: React.FC<ReportsTabProps> = ({ invoices, config }) => {
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));

  const reportData = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const date = new Date(year, month - 1);
    const periodStart = startOfMonth(date);
    const periodEnd = endOfMonth(date);

    const periodInvoices = invoices.filter(inv => {
      const d = parseISO(inv.dueDate);
      return isWithinInterval(d, { start: periodStart, end: periodEnd });
    });

    const byCategory: Record<string, number> = {};
    const byProvider: Record<string, number> = {};
    let totalPaid = 0;
    let totalPending = 0;
    let totalOverdue = 0;

    periodInvoices.forEach(inv => {
      byCategory[inv.category] = (byCategory[inv.category] || 0) + inv.value;
      byProvider[inv.provider] = (byProvider[inv.provider] || 0) + inv.value;
      
      if (inv.status === 'Pago') totalPaid += (inv.paidValue || inv.value);
      else if (inv.status === 'Vencido') totalOverdue += inv.value;
      else totalPending += inv.value;
    });

    return {
      invoices: periodInvoices,
      total: periodInvoices.reduce((s, i) => s + i.value, 0),
      totalPaid,
      totalPending,
      totalOverdue,
      byCategory: Object.entries(byCategory).sort((a, b) => b[1] - a[1]),
      byProvider: Object.entries(byProvider).sort((a, b) => b[1] - a[1]),
    };
  }, [invoices, selectedMonth]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header & Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Relatórios Mensais</h2>
          <p className="text-gray-500">Detalhamento completo de custos por competência.</p>
        </div>
        <div className="flex items-center gap-3">
          <input 
            type="month" 
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-4 py-2 border rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <button className="p-2.5 bg-white border rounded-xl hover:bg-gray-50 transition-colors shadow-sm">
            <Download className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SummaryItem label="Total Lançado" value={reportData.total} color="text-gray-900" config={config} />
        <SummaryItem label="Total Pago" value={reportData.totalPaid} color="text-emerald-600" config={config} />
        <SummaryItem label="Pendente" value={reportData.totalPending} color="text-amber-600" config={config} />
        <SummaryItem label="Vencido" value={reportData.totalOverdue} color="text-red-600" config={config} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Categories Report */}
        <div className="bg-white rounded-2xl border shadow-sm p-6">
          <div className="flex items-center gap-2 mb-6">
            <Layers className="w-5 h-5 text-blue-500" />
            <h3 className="text-lg font-bold text-gray-800">Total por Categoria</h3>
          </div>
          <div className="space-y-4">
            {reportData.byCategory.map(([name, val]) => (
              <div key={name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700">{name}</span>
                  <span className="font-bold">{formatCurrency(val, config.currency)}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 rounded-full" 
                    style={{ width: `${(val / (reportData.total || 1)) * 100}%` }}
                  />
                </div>
              </div>
            ))}
            {reportData.byCategory.length === 0 && (
              <p className="text-gray-400 text-center italic py-10">Nenhum dado para este período.</p>
            )}
          </div>
        </div>

        {/* Suppliers Report */}
        <div className="bg-white rounded-2xl border shadow-sm p-6">
          <div className="flex items-center gap-2 mb-6">
            <Users className="w-5 h-5 text-indigo-500" />
            <h3 className="text-lg font-bold text-gray-800">Total por Fornecedor</h3>
          </div>
          <div className="space-y-4">
            {reportData.byProvider.map(([name, val]) => (
              <div key={name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700">{name}</span>
                  <span className="font-bold">{formatCurrency(val, config.currency)}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 rounded-full" 
                    style={{ width: `${(val / (reportData.total || 1)) * 100}%` }}
                  />
                </div>
              </div>
            ))}
            {reportData.byProvider.length === 0 && (
              <p className="text-gray-400 text-center italic py-10">Nenhum dado para este período.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const SummaryItem: React.FC<{ label: string, value: number, color: string, config: AppConfig }> = ({ label, value, color, config }) => (
  <div className="bg-white p-5 rounded-2xl border shadow-sm">
    <p className="text-xs font-semibold text-gray-400 uppercase mb-1">{label}</p>
    <p className={`text-xl font-bold ${color}`}>{formatCurrency(value, config.currency)}</p>
  </div>
);

export default ReportsTab;
