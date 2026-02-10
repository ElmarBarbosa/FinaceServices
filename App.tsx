
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Settings, 
  ClipboardList, 
  Bell, 
  BarChart3, 
  PlusCircle, 
  Package, 
  Search, 
  ChevronRight,
  Menu,
  X,
  CreditCard,
  AlertTriangle,
  History
} from 'lucide-react';
import { 
  AppConfig, 
  Service, 
  Invoice, 
  TabType, 
  AlertLevel 
} from './types';
import { DEFAULT_CONFIG } from './constants';
import { getAlertLevel, generateId } from './utils';

// Components
import DashboardTab from './components/DashboardTab';
import ServicesTab from './components/ServicesTab';
import InvoicesTab from './components/InvoicesTab';
import AlertsTab from './components/AlertsTab';
import ReportsTab from './components/ReportsTab';
import ConfigTab from './components/ConfigTab';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [services, setServices] = useState<Service[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Initialize data from LocalStorage
  useEffect(() => {
    const savedConfig = localStorage.getItem('ft_config');
    const savedServices = localStorage.getItem('ft_services');
    const savedInvoices = localStorage.getItem('ft_invoices');

    if (savedConfig) setConfig(JSON.parse(savedConfig));
    if (savedServices) setServices(JSON.parse(savedServices));
    if (savedInvoices) setInvoices(JSON.parse(savedInvoices));
  }, []);

  // Save data to LocalStorage
  useEffect(() => {
    localStorage.setItem('ft_config', JSON.stringify(config));
    localStorage.setItem('ft_services', JSON.stringify(services));
    localStorage.setItem('ft_invoices', JSON.stringify(invoices));
  }, [config, services, invoices]);

  // Derived Alerts
  const alertsCount = useMemo(() => {
    const today = new Date();
    return invoices.filter(inv => {
      const level = getAlertLevel(inv, today, config.alertDaysShort, config.alertDaysLong);
      return level !== AlertLevel.NONE;
    }).length;
  }, [invoices, config]);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'services', label: 'Serviços', icon: Package },
    { id: 'invoices', label: 'Faturas', icon: ClipboardList },
    { id: 'alerts', label: 'Alertas', icon: Bell, badge: alertsCount },
    { id: 'reports', label: 'Relatórios', icon: BarChart3 },
    { id: 'config', label: 'Configurações', icon: Settings },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardTab config={config} invoices={invoices} services={services} />;
      case 'services': return <ServicesTab services={services} setServices={setServices} config={config} />;
      case 'invoices': return <InvoicesTab invoices={invoices} setInvoices={setInvoices} services={services} config={config} />;
      case 'alerts': return <AlertsTab invoices={invoices} setInvoices={setInvoices} config={config} />;
      case 'reports': return <ReportsTab invoices={invoices} config={config} />;
      case 'config': return <ConfigTab config={config} setConfig={setConfig} />;
      default: return <DashboardTab config={config} invoices={invoices} services={services} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden" 
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white border-r transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between h-16 px-6 border-b">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              FinanceTrack
            </span>
          </div>
          <button onClick={toggleSidebar} className="lg:hidden p-1 text-gray-500 hover:bg-gray-100 rounded">
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-4rem)]">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id as TabType); setIsSidebarOpen(false); }}
              className={`
                w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group
                ${activeTab === item.id 
                  ? 'bg-blue-50 text-blue-600 font-semibold' 
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'}
              `}
            >
              <div className="flex items-center gap-3">
                <item.icon className={`w-5 h-5 transition-colors ${activeTab === item.id ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge ? (
                <span className={`px-2 py-0.5 text-xs rounded-full ${activeTab === item.id ? 'bg-blue-600 text-white' : 'bg-red-500 text-white'}`}>
                  {item.badge}
                </span>
              ) : null}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b flex items-center justify-between px-6 shrink-0 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button onClick={toggleSidebar} className="p-2 -ml-2 text-gray-500 hover:bg-gray-100 rounded-lg lg:hidden">
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-gray-800 capitalize">
              {navItems.find(i => i.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-4">
             <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-medium text-gray-900">Admin</span>
                <span className="text-xs text-gray-500">Financeiro</span>
             </div>
             <div className="w-10 h-10 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-600 font-bold">
               A
             </div>
          </div>
        </header>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
