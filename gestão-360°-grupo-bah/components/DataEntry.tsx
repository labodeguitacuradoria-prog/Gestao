
import React, { useState, useEffect } from 'react';
import { MonthlyReport, RESTAURANTS_LIST, RestaurantData, RestaurantName, MONTHS_LABELS } from '../types';
import { saveMultipleReports, loadReports } from '../services/storage';
import { Save, AlertCircle, ChevronDown, ChevronUp, Layers, Store, DollarSign, Square, Wine, Percent, Info, Package } from 'lucide-react';

interface DataEntryProps {
  onSuccess: () => void;
}

interface MetricConfig {
  key: keyof RestaurantData;
  label: string;
  icon: React.ReactNode;
  color: string;
  prefix?: string;
  suffix?: string;
}

const METRICS: MetricConfig[] = [
  { key: 'sales', label: 'Faturamento', icon: <DollarSign className="w-5 h-5" />, color: 'text-green-400', prefix: 'R$' },
  { key: 'bottlesSold', label: 'Gfas Vendidas', icon: <Square className="w-5 h-5" />, color: 'text-purple-400' },
  { key: 'glassesSold', label: 'Taças Vendidas', icon: <Wine className="w-5 h-5" />, color: 'text-blue-400' },
  { key: 'avgPrice', label: 'Preço Médio Gfa', icon: <Info className="w-5 h-5" />, color: 'text-pink-400', prefix: 'R$' },
  { key: 'cmv', label: 'CMV Médio', icon: <Percent className="w-5 h-5" />, color: 'text-orange-400', suffix: '%' },
  { key: 'bottleStock', label: 'Estoque Gfas', icon: <Package className="w-5 h-5" />, color: 'text-indigo-400' },
];

const DataEntry: React.FC<DataEntryProps> = ({ onSuccess }) => {
  const [selectedYear, setSelectedYear] = useState('2025');
  const [currentRestaurant, setCurrentRestaurant] = useState<RestaurantName>(RestaurantName.BRIQUE);
  const [expandedMetric, setExpandedMetric] = useState<keyof RestaurantData | null>('sales');

  // Estrutura de dados local: um objeto por mês (0-11)
  const [yearData, setYearData] = useState<Record<number, RestaurantData>>({});

  // Carregar dados existentes ao mudar ano ou restaurante
  useEffect(() => {
    const reports = loadReports();
    const newData: Record<number, RestaurantData> = {};
    
    for (let i = 0; i < 12; i++) {
      const monthStr = `${selectedYear}-${(i + 1).toString().padStart(2, '0')}`;
      const existingReport = reports.find(r => r.month === monthStr);
      
      if (existingReport && existingReport.restaurants[currentRestaurant]) {
        newData[i] = { ...existingReport.restaurants[currentRestaurant] };
      } else {
        newData[i] = {
          sales: 0,
          bottlesSold: 0,
          glassesSold: 0,
          avgPrice: 0,
          cmv: 0,
          wineGlassStock: 0,
          sparklingGlassStock: 0,
          bottleStock: 0,
        };
      }
    }
    setYearData(newData);
  }, [selectedYear, currentRestaurant]);

  const handleInputChange = (monthIdx: number, field: keyof RestaurantData, value: string) => {
    const numValue = parseFloat(value.replace(',', '.')) || 0;
    setYearData(prev => ({
      ...prev,
      [monthIdx]: {
        ...prev[monthIdx],
        [field]: numValue
      }
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const reportsToSave: MonthlyReport[] = [];
    
    for (let i = 0; i < 12; i++) {
      const monthStr = `${selectedYear}-${(i + 1).toString().padStart(2, '0')}`;
      reportsToSave.push({
        month: monthStr,
        restaurants: {
          [currentRestaurant]: yearData[i]
        }
      });
    }

    saveMultipleReports(reportsToSave);
    alert(`Dados de ${currentRestaurant} para o ano ${selectedYear} salvos com sucesso!`);
    onSuccess();
  };

  return (
    <div className="pb-24 max-w-2xl mx-auto space-y-6">
      <header className="mb-2">
        <h2 className="text-3xl font-black mb-1">Alimentar Dados</h2>
        <p className="text-zinc-500 text-sm italic">"{currentRestaurant}" selecionado.</p>
      </header>

      {/* SELETOR DE ANO (Estilo Dashboard) */}
      <section className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="bg-zinc-800/50 p-2 border-b border-zinc-800">
          <div className="w-full flex items-center justify-center gap-3 py-3 rounded-xl bg-zinc-800/80 text-white">
            <Layers className="w-4 h-4 text-purple-500" />
            <span className="font-black text-xl tracking-[0.3em]">{selectedYear}</span>
          </div>
        </div>
        <div className="p-3 flex justify-around gap-2">
          {['2024', '2025', '2026'].map(y => (
            <button
              key={y}
              type="button"
              onClick={() => setSelectedYear(y)}
              className={`flex-1 py-2 rounded-lg text-xs font-black transition-all ${
                selectedYear === y ? 'bg-purple-600 text-white' : 'bg-zinc-800 text-zinc-500'
              }`}
            >
              {y}
            </button>
          ))}
        </div>
      </section>

      {/* SELETOR DE RESTAURANTE */}
      <section>
        <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-3 px-1 flex items-center gap-2">
          <Store className="w-3 h-3" /> Unidade
        </label>
        <div className="grid grid-cols-3 gap-2">
          {RESTAURANTS_LIST.map(name => (
            <button
              key={name}
              type="button"
              onClick={() => setCurrentRestaurant(name as RestaurantName)}
              className={`p-3 rounded-xl border text-[10px] font-bold transition-all ${
                currentRestaurant === name 
                  ? 'bg-white border-white text-black shadow-lg' 
                  : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </section>

      {/* LISTA DE MÉTRICAS (Formulário Estruturado) */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-3">
          {METRICS.map((metric) => (
            <div 
              key={metric.key} 
              className={`bg-zinc-900 rounded-2xl border transition-all duration-300 ${
                expandedMetric === metric.key ? 'border-purple-500/50 shadow-lg ring-1 ring-purple-500/20' : 'border-zinc-800'
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedMetric(expandedMetric === metric.key ? null : metric.key)}
                className="w-full p-5 flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    expandedMetric === metric.key ? 'bg-purple-600 text-white' : 'bg-zinc-800 text-zinc-500'
                  }`}>
                    {metric.icon}
                  </div>
                  <span className={`font-black tracking-widest text-sm uppercase ${expandedMetric === metric.key ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-200'}`}>
                    {metric.label}
                  </span>
                </div>
                {expandedMetric === metric.key ? <ChevronUp className="w-5 h-5 text-purple-500" /> : <ChevronDown className="w-5 h-5 text-zinc-700" />}
              </button>

              {expandedMetric === metric.key && (
                <div className="p-6 pt-0 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="grid grid-cols-2 gap-x-4 gap-y-6">
                    {MONTHS_LABELS.map((monthName, mIdx) => (
                      <div key={monthName} className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1">{monthName.substring(0, 3)}</label>
                        <div className="relative group">
                          {metric.prefix && <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 text-[10px] font-bold">{metric.prefix}</span>}
                          <input 
                            type="number" 
                            step="0.01"
                            value={yearData[mIdx]?.[metric.key] || ''} 
                            onChange={(e) => handleInputChange(mIdx, metric.key, e.target.value)}
                            className={`w-full bg-black border border-zinc-800 rounded-xl p-3 text-white text-sm font-bold focus:border-purple-500 outline-none transition-all ${metric.prefix ? 'pl-9' : 'pl-4'} ${metric.suffix ? 'pr-9' : 'pr-4'}`}
                            placeholder="0"
                          />
                          {metric.suffix && <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 text-[10px] font-bold">{metric.suffix}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="pt-4">
          <button 
            type="submit" 
            className="w-full bg-purple-600 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 hover:bg-purple-500 transition-all shadow-xl shadow-purple-900/20"
          >
            <Save className="w-5 h-5" /> SALVAR {currentRestaurant} / {selectedYear}
          </button>
        </div>

        <div className="flex items-center gap-3 text-zinc-500 text-[10px] p-4 bg-zinc-900/50 rounded-xl border border-zinc-800">
          <AlertCircle className="w-4 h-4 text-purple-500" />
          <span className="font-bold uppercase tracking-wider">Lançamento em massa: Preencha a métrica selecionada para todos os meses antes de salvar.</span>
        </div>
      </form>
    </div>
  );
};

export default DataEntry;
