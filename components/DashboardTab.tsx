
import React, { useMemo } from 'react';
import { 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  CalendarDays
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';
import { AppConfig, Invoice, Service } from '../types';
import { formatCurrency } from '../utils';
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';

interface DashboardTabProps {
  config: AppConfig;
  invoices: Invoice[];
  services: Service[];
}

const DashboardTab: React.FC<DashboardTabProps> = ({ config, invoices, services }) => {
  const today = new Date();
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);

  // Indicators for CURRENT MONTH
  const stats = useMemo(() => {
    const currentMonthInvoices = invoices.filter(inv => {
      const date = parseISO(inv.dueDate);
      return isWithinInterval(date, { start: monthStart, end: monthEnd });
    });

    const total = currentMonthInvoices.reduce((sum, inv) => sum + inv.value, 0);
    const paid = currentMonthInvoices.filter(i => i.status === 'Pago').reduce((sum, inv) => sum + (inv.paidValue || inv.value), 0);
    const pending = currentMonthInvoices.filter(i => i.status === 'Pendente').reduce((sum, inv) => sum + inv.value, 0);
    const overdue = currentMonthInvoices.filter(i => i.status === 'Vencido').reduce((sum, inv) => sum + inv.value, 0);

    return { total, paid, pending, overdue, count: currentMonthInvoices.length };
  }, [invoices, monthStart, monthEnd]);

  // Data for Category Chart
  const categoryData = useMemo(() => {
    const data: Record<string, number> = {};
    invoices.filter(inv => {
      const date = parseISO(inv.dueDate);
      return isWithinInterval(date, { start: monthStart, end: monthEnd });
    }).forEach(inv => {
      data[inv.category] = (data[inv.category] || 0) + inv.value;
    });

    return Object.entries(data).map(([name, value]) => ({ name, value }));
  }, [invoices, monthStart, monthEnd]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  // Upcoming Invoices
  const upcoming = useMemo(() => {
    return invoices
      .filter(i => i.status !== 'Pago')
      .sort((a, b) => parseISO(a.dueDate).getTime() - parseISO(b.dueDate).getTime())
      .slice(0, 5);
  }, [invoices]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Welcome & Period */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Resumo Financeiro</h2>
          <p className="text-gray-500">Visualização de faturas para {format(today, 'MMMM yyyy')}</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white border rounded-xl shadow-sm">
          <CalendarDays className="w-5 h-5 text-gray-400" />
          <span className="text-sm font-medium text-gray-700">{format(monthStart, 'dd/MM')} - {format(monthEnd, 'dd/MM')}</span>
        </div>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Total do Mês" 
          value={formatCurrency(stats.total, config.currency)} 
          icon={TrendingUp} 
          color="blue"
          subLabel={`${stats.count} faturas no total`}
        />
        <StatCard 
          label="Total Pago" 
          value={formatCurrency(stats.paid, config.currency)} 
          icon={CheckCircle2} 
          color="emerald"
          subLabel="Faturas liquidadas"
        />
        <StatCard 
          label="Pendente" 
          value={formatCurrency(stats.pending, config.currency)} 
          icon={Clock} 
          color="amber"
          subLabel="Aguardando pagamento"
        />
        <StatCard 
          label="Vencido" 
          value={formatCurrency(stats.overdue, config.currency)} 
          icon={AlertCircle} 
          color="red"
          subLabel="Contas em atraso"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Charts Section */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-6 rounded-2xl border shadow-sm h-[400px]">
            <h3 className="text-lg font-bold text-gray-800 mb-6">Despesas por Categoria</h3>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={categoryData}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: '#f3f4f6'}} />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sidebar info */}
        <div className="space-y-8">
          <div className="bg-white p-6 rounded-2xl border shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Próximos Vencimentos</h3>
            <div className="space-y-4">
              {upcoming.length === 0 ? (
                <p className="text-gray-500 text-sm italic">Nenhum vencimento pendente.</p>
              ) : (
                upcoming.map(inv => (
                  <div key={inv.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100 hover:border-blue-200 transition-colors">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{inv.serviceName}</p>
                      <p className="text-xs text-gray-500">{format(parseISO(inv.dueDate), 'dd/MM/yyyy')}</p>
                    </div>
                    <span className="text-sm font-bold text-gray-700">{formatCurrency(inv.value, config.currency)}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-6 rounded-2xl border shadow-sm text-white">
            <h3 className="text-lg font-bold mb-2">Dica Financeira</h3>
            <p className="text-indigo-100 text-sm leading-relaxed">
              Mantenha suas categorias organizadas para identificar onde você está gastando mais. O controle recorrente ajuda a evitar multas por atraso!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

interface StatCardProps {
  label: string;
  value: string;
  icon: any;
  color: 'blue' | 'emerald' | 'amber' | 'red';
  subLabel?: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon: Icon, color, subLabel }) => {
  const colorMap = {
    blue: 'text-blue-600 bg-blue-50',
    emerald: 'text-emerald-600 bg-emerald-50',
    amber: 'text-amber-600 bg-amber-50',
    red: 'text-red-600 bg-red-50',
  };

  return (
    <div className="bg-white p-6 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-2 rounded-xl ${colorMap[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <h4 className="text-sm font-medium text-gray-500 mb-1">{label}</h4>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {subLabel && <p className="text-xs text-gray-400 mt-1">{subLabel}</p>}
    </div>
  );
};

export default DashboardTab;
