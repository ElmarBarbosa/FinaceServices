
import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Search, Package, Check, X } from 'lucide-react';
import { Service, AppConfig, Frequency } from '../types';
import { generateId, formatCurrency } from '../utils';
import { FREQUENCIES } from '../constants';

interface ServicesTabProps {
  services: Service[];
  setServices: React.Dispatch<React.SetStateAction<Service[]>>;
  config: AppConfig;
}

const ServicesTab: React.FC<ServicesTabProps> = ({ services, setServices, config }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [formData, setFormData] = useState<Partial<Service>>({
    name: '',
    category: config.categories[0],
    provider: '',
    frequency: 'Mensal',
    dueDay: 1,
    active: true,
  });

  const handleSave = () => {
    if (!formData.name || !formData.category) return;

    if (editingId) {
      setServices(prev => prev.map(s => s.id === editingId ? { ...s, ...formData } as Service : s));
    } else {
      const newService: Service = {
        id: generateId(),
        name: formData.name!,
        category: formData.category!,
        provider: formData.provider || 'N/A',
        frequency: formData.frequency as Frequency || 'Mensal',
        dueDay: Number(formData.dueDay) || 1,
        estimatedValue: formData.estimatedValue,
        active: formData.active !== undefined ? formData.active : true,
      };
      setServices(prev => [...prev, newService]);
    }
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: config.categories[0],
      provider: '',
      frequency: 'Mensal',
      dueDay: 1,
      active: true,
    });
    setIsAdding(false);
    setEditingId(null);
  };

  const handleEdit = (service: Service) => {
    setFormData(service);
    setEditingId(service.id);
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este serviço? Todas as faturas associadas permanecerão.')) {
      setServices(prev => prev.filter(s => s.id !== id));
    }
  };

  const filteredServices = services.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.provider.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Pesquisar serviços ou fornecedores..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center justify-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
        >
          <Plus className="w-5 h-5" />
          <span>Novo Serviço</span>
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-2xl border shadow-xl animate-in zoom-in-95 duration-200">
          <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Serviço' : 'Cadastrar Novo Serviço'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase">Nome do Serviço*</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Ex: Internet Wi-Fi"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase">Categoria*</label>
              <select 
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {config.categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase">Fornecedor</label>
              <input 
                type="text" 
                value={formData.provider}
                onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Empresa fornecedora"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase">Frequência</label>
              <select 
                value={formData.frequency}
                onChange={(e) => setFormData({ ...formData, frequency: e.target.value as Frequency })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {FREQUENCIES.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase">Dia Vencimento (Fixo)</label>
              <input 
                type="number" 
                min="1" max="31"
                value={formData.dueDay}
                onChange={(e) => setFormData({ ...formData, dueDay: Number(e.target.value) })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase">Valor Estimado ({config.currency})</label>
              <input 
                type="number" 
                value={formData.estimatedValue || ''}
                onChange={(e) => setFormData({ ...formData, estimatedValue: parseFloat(e.target.value) })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="0.00"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-3">
            <button onClick={resetForm} className="px-6 py-2 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors">Cancelar</button>
            <button onClick={handleSave} className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">Salvar Serviço</button>
          </div>
        </div>
      )}

      {/* Services List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredServices.map(service => (
          <div key={service.id} className="bg-white p-5 rounded-2xl border shadow-sm flex flex-col justify-between group">
            <div>
              <div className="flex justify-between items-start mb-3">
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                  <Package className="w-5 h-5" />
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEdit(service)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(service.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-1">{service.name}</h4>
              <div className="space-y-2 mt-4">
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>Categoria</span>
                  <span className="font-medium text-gray-800">{service.category}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>Fornecedor</span>
                  <span className="font-medium text-gray-800">{service.provider}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>Vencimento</span>
                  <span className="font-medium text-gray-800">Todo dia {service.dueDay}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>Valor Estimado</span>
                  <span className="font-bold text-blue-600">{service.estimatedValue ? formatCurrency(service.estimatedValue, config.currency) : 'Variável'}</span>
                </div>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t flex items-center justify-between">
              <span className={`text-xs px-2 py-1 rounded-full ${service.active ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>
                {service.active ? 'Ativo' : 'Inativo'}
              </span>
              <span className="text-xs text-gray-400">{service.frequency}</span>
            </div>
          </div>
        ))}

        {filteredServices.length === 0 && (
          <div className="col-span-full py-12 text-center bg-white border border-dashed rounded-2xl">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 italic">Nenhum serviço cadastrado.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ServicesTab;
