
import React, { useState } from 'react';
import { 
  Settings, 
  Globe, 
  Tag, 
  CreditCard, 
  BellRing,
  Trash2,
  Plus
} from 'lucide-react';
import { AppConfig } from '../types';

interface ConfigTabProps {
  config: AppConfig;
  setConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
}

const ConfigTab: React.FC<ConfigTabProps> = ({ config, setConfig }) => {
  const [newCategory, setNewCategory] = useState('');

  const handleUpdate = (updates: Partial<AppConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  };

  const addCategory = () => {
    if (newCategory && !config.categories.includes(newCategory)) {
      handleUpdate({ categories: [...config.categories, newCategory] });
      setNewCategory('');
    }
  };

  const removeCategory = (cat: string) => {
    handleUpdate({ categories: config.categories.filter(c => c !== cat) });
  };

  return (
    <div className="max-w-4xl space-y-8 animate-in fade-in duration-500">
      <div className="bg-white rounded-2xl border shadow-sm p-6 space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b">
          <Globe className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-bold">Regional & Moeda</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">Moeda Padrão</label>
            <select 
              value={config.currency}
              onChange={(e) => handleUpdate({ currency: e.target.value })}
              className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="Kz">Kwanza (AOA - Kz)</option>
              <option value="R$">Real (BRL - R$)</option>
              <option value="$">Dólar (USD - $)</option>
              <option value="€">Euro (EUR - €)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border shadow-sm p-6 space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b">
          <BellRing className="w-5 h-5 text-orange-600" />
          <h3 className="text-lg font-bold">Alertas de Vencimento</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">Alerta Próximo (Dias)</label>
            <input 
              type="number" 
              value={config.alertDaysShort}
              onChange={(e) => handleUpdate({ alertDaysShort: parseInt(e.target.value) || 0 })}
              className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <p className="text-xs text-gray-400">Destaque em amarelo na lista de faturas.</p>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">Alerta Antecipado (Dias)</label>
            <input 
              type="number" 
              value={config.alertDaysLong}
              onChange={(e) => handleUpdate({ alertDaysLong: parseInt(e.target.value) || 0 })}
              className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <p className="text-xs text-gray-400">Destaque em azul na lista de faturas.</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border shadow-sm p-6 space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b">
          <Tag className="w-5 h-5 text-indigo-600" />
          <h3 className="text-lg font-bold">Categorias de Serviços</h3>
        </div>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {config.categories.map(cat => (
              <span key={cat} className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-medium border border-indigo-100">
                {cat}
                <button onClick={() => removeCategory(cat)} className="text-indigo-400 hover:text-red-500">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="Nova categoria..."
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="flex-1 px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <button 
              onClick={addCategory}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 bg-gray-100 rounded-2xl text-center">
        <p className="text-xs text-gray-500">FinanceTrack v1.0.0 • Dados salvos localmente no seu navegador.</p>
      </div>
    </div>
  );
};

export default ConfigTab;
