
import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList
} from 'recharts';
import { MonthlyReport, RESTAURANT_COLORS, RestaurantName, RESTAURANTS_LIST, RestaurantData } from '../types';
import { TrendingUp, Package, Percent, DollarSign, Wine, Layers, Info, ArrowLeft, X, Square } from 'lucide-react';

interface DashboardProps {
  reports: MonthlyReport[];
}

const MONTHS_LABELS_SHORT = [
  'JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN',
  'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'
];

const Dashboard: React.FC<DashboardProps> = ({ reports }) => {
  const sortedReports = useMemo(() => {
    return [...reports].sort((a, b) => a.month.localeCompare(b.month));
  }, [reports]);

  const [isAnnualMode, setIsAnnualMode] = useState(false);
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(sortedReports.length - 1);
  const [viewMode, setViewMode] = useState<'SUMMARY' | 'ANALYSIS'>('SUMMARY');
  const [trendRestaurant, setTrendRestaurant] = useState<string | null>(null);
  
  const currentReport = sortedReports[selectedMonthIdx];
  const currentYear = currentReport ? currentReport.month.split('-')[0] : new Date().getFullYear().toString();

  const yearReports = useMemo(() => {
    return sortedReports.filter(r => r.month.startsWith(currentYear));
  }, [sortedReports, currentYear]);

  const displayData = useMemo(() => {
    if (!currentReport) return null;

    if (!isAnnualMode) {
      return {
        title: new Date(currentReport.month + '-02').toLocaleDateString('pt-BR', { month: 'long' }),
        restaurants: currentReport.restaurants,
        notes: currentReport.notes
      };
    }

    const consolidated: Record<string, RestaurantData> = {};
    
    RESTAURANTS_LIST.forEach(name => {
      const restaurantMonths = yearReports.map(r => r.restaurants[name]).filter(Boolean);
      const sales = restaurantMonths.reduce((acc, m) => acc + (m.sales || 0), 0);
      const bottlesSold = restaurantMonths.reduce((acc, m) => acc + (m.bottlesSold || 0), 0);
      const glassesSold = restaurantMonths.reduce((acc, m) => acc + (m.glassesSold || 0), 0);
      const cmvSum = restaurantMonths.filter(m => (m.cmv || 0) > 0).reduce((acc, m) => acc + m.cmv, 0);
      const cmvCount = restaurantMonths.filter(m => (m.cmv || 0) > 0).length || 1;
      const latestMonth = restaurantMonths[restaurantMonths.length - 1] || { 
        bottleStock: 0, wineGlassStock: 0, sparklingGlassStock: 0 
      };

      consolidated[name] = {
        sales,
        bottlesSold,
        glassesSold,
        avgPrice: bottlesSold > 0 ? sales / bottlesSold : 0,
        cmv: cmvSum / cmvCount,
        bottleStock: latestMonth.bottleStock,
        wineGlassStock: latestMonth.wineGlassStock,
        sparklingGlassStock: latestMonth.sparklingGlassStock
      };
    });

    return {
      title: `Consolidado ${currentYear}`,
      restaurants: consolidated,
      notes: `Visão geral de ${yearReports.length} meses em ${currentYear}.`
    };
  }, [isAnnualMode, currentReport, yearReports, currentYear]);

  // Cálculo da evolução consolidada mensal para o ano atual
  const consolidatedMonthlyTrend = useMemo(() => {
    return MONTHS_LABELS_SHORT.map((label, idx) => {
      const monthStr = `${currentYear}-${(idx + 1).toString().padStart(2, '0')}`;
      const report = sortedReports.find(r => r.month === monthStr);
      let totalSales = 0;
      if (report) {
        totalSales = Object.values(report.restaurants).reduce((acc, r) => acc + (r.sales || 0), 0);
      }
      return {
        month: label,
        totalSales: totalSales
      };
    });
  }, [sortedReports, currentYear]);

  if (!displayData) return <div className="p-8 text-center text-gray-500">Nenhum dado disponível.</div>;

  const restaurantValues = Object.values(displayData.restaurants) as RestaurantData[];
  const activeRestaurants = restaurantValues.filter(r => (r.sales || 0) > 0 || (r.bottleStock || 0) > 0);

  const dataForCharts = RESTAURANTS_LIST.map(name => {
    const rData = displayData.restaurants[name] || {
      sales: 0, bottlesSold: 0, glassesSold: 0, avgPrice: 0, cmv: 0,
      wineGlassStock: 0, sparklingGlassStock: 0, bottleStock: 0,
    };
    return {
      name,
      ...rData,
      color: RESTAURANT_COLORS[name] || '#666'
    };
  }).filter(d => d.sales > 0 || d.bottlesSold > 0 || d.glassesSold > 0 || d.bottleStock > 0);

  const totalSales = restaurantValues.reduce((acc, r) => acc + (r.sales || 0), 0);
  const totalBottles = restaurantValues.reduce((acc, r) => acc + (r.bottlesSold || 0), 0);
  const totalGlasses = restaurantValues.reduce((acc, r) => acc + (r.glassesSold || 0), 0);
  const totalStock = restaurantValues.reduce((acc, r) => acc + (r.bottleStock || 0), 0);
  const weightedAvgPrice = totalBottles > 0 ? totalSales / totalBottles : 0;
  const avgStockPerHouse = activeRestaurants.length > 0 ? totalStock / activeRestaurants.length : 0;
  const cmvValues = restaurantValues.filter(r => (r.cmv || 0) > 0);
  const avgCmv = cmvValues.length > 0 ? cmvValues.reduce((acc, r) => acc + (r.cmv || 0), 0) / cmvValues.length : 0;

  const formatCurrency = (val: number) => `R$ ${val.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  const handleSelectMonth = (monthIndex: number) => {
    const targetMonthStr = `${currentYear}-${(monthIndex + 1).toString().padStart(2, '0')}`;
    const reportIdx = sortedReports.findIndex(r => r.month === targetMonthStr);
    if (reportIdx !== -1) {
      setSelectedMonthIdx(reportIdx);
      setIsAnnualMode(false);
    }
  };

  const getRestaurantTrendData = (name: string) => {
    return Array.from({ length: 12 }, (_, i) => {
      const monthStr = `${currentYear}-${(i + 1).toString().padStart(2, '0')}`;
      const report = sortedReports.find(r => r.month === monthStr);
      return {
        month: MONTHS_LABELS_SHORT[i],
        sales: report?.restaurants[name]?.sales || 0
      };
    });
  };

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-500">
      
      {viewMode === 'ANALYSIS' && (
        <button 
          onClick={() => setViewMode('SUMMARY')}
          className="flex items-center gap-2 text-purple-400 font-bold text-sm bg-purple-400/10 px-4 py-2 rounded-full border border-purple-400/20 hover:bg-purple-400/20 transition-all mb-2"
        >
          <ArrowLeft className="w-4 h-4" /> VOLTAR AO RESUMO
        </button>
      )}

      <section className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="bg-zinc-800/50 p-2 border-b border-zinc-800">
          <button 
            onClick={() => setIsAnnualMode(true)}
            className={`
              w-full flex items-center justify-center gap-3 py-3 rounded-xl transition-all duration-300
              ${isAnnualMode ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/40' : 'hover:bg-zinc-700 text-zinc-400'}
            `}
          >
            <Layers className="w-4 h-4" />
            <span className="font-black text-xl tracking-[0.3em]">{currentYear}</span>
          </button>
        </div>

        <div className="p-3 grid grid-cols-4 gap-2">
          {MONTHS_LABELS_SHORT.map((label, idx) => {
            const monthStr = `${currentYear}-${(idx + 1).toString().padStart(2, '0')}`;
            const isSelected = !isAnnualMode && currentReport.month === monthStr;
            const hasData = sortedReports.some(r => r.month === monthStr);
            
            return (
              <button
                key={label}
                onClick={() => hasData && handleSelectMonth(idx)}
                className={`
                  py-2.5 rounded-lg text-[10px] font-black transition-all duration-300
                  ${isSelected ? 'bg-purple-600 text-white shadow-lg' : hasData ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-900/50 text-zinc-700 border border-zinc-800/50 cursor-not-allowed'}
                `}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      <div className="px-1">
        <h2 className="text-zinc-500 text-xs font-bold uppercase tracking-[0.2em] mb-1">
          {viewMode === 'SUMMARY' ? 'Resumo Vital' : 'Detalhamento por Casa'}
        </h2>
        <p className="text-4xl font-black uppercase text-white leading-none">
          {displayData.title}
        </p>
      </div>

      {viewMode === 'SUMMARY' ? (
        <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-bottom-4 duration-500">
          <StatCard 
            icon={<DollarSign className="text-green-400" />} 
            label="Faturamento" 
            value={formatCurrency(totalSales)} 
            onDetailClick={() => setViewMode('ANALYSIS')}
          />
          <StatCard 
            icon={<Square className="text-purple-400" />} 
            label="Gfas Vendidas" 
            value={totalBottles} 
            onDetailClick={() => setViewMode('ANALYSIS')}
          />
          <StatCard 
            icon={<Wine className="text-blue-400" />} 
            label="Taças Vendidas" 
            value={totalGlasses} 
            onDetailClick={() => setViewMode('ANALYSIS')}
          />
          <StatCard 
            icon={<Percent className="text-orange-400" />} 
            label="CMV Médio" 
            value={`${avgCmv.toFixed(1)}%`} 
            onDetailClick={() => setViewMode('ANALYSIS')}
          />
          <StatCard 
            icon={<Info className="text-pink-400" />} 
            label="Preço Médio Gfa" 
            value={formatCurrency(weightedAvgPrice)} 
            onDetailClick={() => setViewMode('ANALYSIS')}
          />
          <StatCard 
            icon={<Package className="text-indigo-400" />} 
            label="Estoque Médio" 
            value={Math.round(avgStockPerHouse)} 
            onDetailClick={() => setViewMode('ANALYSIS')}
          />
        </div>
      ) : (
        <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
          
          {/* GRÁFICO DE EVOLUÇÃO CONSOLIDADA (AGORA APENAS NO MODO ANUAL) */}
          {isAnnualMode && (
            <section className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800 shadow-xl">
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-6 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-purple-500" /> Faturamento consolidado por mes
              </h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={consolidatedMonthlyTrend} margin={{ top: 20, right: 10, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#222" />
                    <XAxis 
                      dataKey="month" 
                      axisLine={false} 
                      tickLine={false} 
                      stroke="#888" 
                      fontSize={8} 
                      interval={0}
                    />
                    <YAxis hide />
                    <Tooltip 
                      cursor={{ fill: '#111' }} 
                      contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '12px' }}
                      formatter={(v: any) => formatCurrency(v)}
                    />
                    <Bar dataKey="totalSales" fill="#7c3aed" radius={[10, 10, 0, 0]} barSize={20}>
                      <LabelList 
                        dataKey="totalSales" 
                        position="top" 
                        fill="#888" 
                        fontSize={8} 
                        fontWeight="bold"
                        formatter={(v: number) => v > 0 ? (v / 1000).toFixed(1) + 'k' : ''} 
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          {/* GRÁFICO DE FATURAMENTO POR UNIDADE (AGORA APENAS NO MODO MENSAL) */}
          {!isAnnualMode && (
            <section className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800 shadow-xl">
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-6 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-purple-500" /> Faturamento por Unidade
              </h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dataForCharts} margin={{ top: 20, right: 10, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#222" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      stroke="#888" 
                      fontSize={8} 
                      interval={0}
                      angle={-30}
                      textAnchor="end"
                      height={40}
                    />
                    <YAxis hide />
                    <Tooltip 
                      cursor={{ fill: '#111' }} 
                      contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '12px' }}
                      formatter={(v: any) => formatCurrency(v)}
                    />
                    <Bar dataKey="sales" radius={[10, 10, 0, 0]} barSize={32}>
                      {dataForCharts.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                      <LabelList 
                        dataKey="sales" 
                        position="top" 
                        fill="#fff" 
                        fontSize={9} 
                        fontWeight="bold"
                        formatter={(v: number) => v > 0 ? v.toLocaleString('pt-BR') : ''} 
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          <section className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800 shadow-xl overflow-hidden">
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-6">
              {isAnnualMode ? 'VALORES DO FATURAMENTO NO ANO' : 'VALORES DE FATURAMENTO NO MÊS'}
            </h3>
            <div className="overflow-x-auto -mx-6 px-6">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-500 text-[10px] uppercase tracking-widest">
                    <th className="pb-4 px-2">Unidade</th>
                    <th className="pb-4 px-2 text-right">Faturamento (R$)</th>
                    <th className="pb-4 px-2 text-center">Evolução</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50">
                  {dataForCharts.map(r => (
                    <tr key={r.name} className="hover:bg-zinc-800/20 transition-colors">
                      <td className="py-4 px-2 font-bold text-sm flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full shadow-lg" style={{ backgroundColor: r.color, boxShadow: `0 0 10px ${r.color}44` }}></div>
                        {r.name}
                      </td>
                      <td className="py-4 px-2 text-white text-sm font-black text-right">
                        {formatCurrency(r.sales)}
                      </td>
                      <td className="py-4 px-2 text-center">
                        <button 
                          onClick={() => setTrendRestaurant(r.name)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-500/10 text-purple-400 text-[10px] font-bold uppercase tracking-tighter hover:bg-purple-500/20 transition-all active:scale-95"
                        >
                          <TrendingUp className="w-3 h-3" />
                          Ver Anual
                        </button>
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-zinc-800/30">
                    <td className="py-5 px-2 font-black text-purple-400 text-sm uppercase">TOTAL GRUPO</td>
                    <td className="py-5 px-2 text-purple-400 text-lg font-black text-right">
                      {formatCurrency(totalSales)}
                    </td>
                    <td className="py-5 px-2 text-center">
                       <span className="text-zinc-600 text-[10px] uppercase font-bold tracking-tighter">Consolidado</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {displayData.notes && (
            <section className="bg-purple-900/10 border border-purple-500/20 p-6 rounded-3xl shadow-inner">
              <p className="text-zinc-400 text-sm leading-relaxed italic">
                <span className="text-purple-400 font-black not-italic mr-2">INSIGHT:</span>
                "{displayData.notes}"
              </p>
            </section>
          )}
        </div>
      )}

      {trendRestaurant && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-[#111] border border-zinc-800 rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="p-10 pb-6 flex items-start justify-between">
              <div className="space-y-1">
                <h3 className="text-[10px] font-black text-purple-500 uppercase tracking-[0.2em]">EVOLUÇÃO DE FATURAMENTO</h3>
                <p className="text-4xl font-black text-white uppercase">{trendRestaurant}</p>
              </div>
              <button 
                onClick={() => setTrendRestaurant(null)}
                className="p-3 bg-zinc-800/50 rounded-full hover:bg-zinc-700 transition-colors text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="px-6 py-8 bg-zinc-900/40 border-y border-zinc-800/50">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={getRestaurantTrendData(trendRestaurant)} margin={{ top: 20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#222" />
                    <XAxis 
                      dataKey="month" 
                      stroke="#666" 
                      fontSize={9} 
                      axisLine={false} 
                      tickLine={false} 
                      dy={10}
                      interval={0}
                    />
                    <YAxis hide />
                    <Tooltip 
                      cursor={{ fill: '#ffffff05' }}
                      contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '16px' }}
                      formatter={(v: any) => formatCurrency(v)}
                    />
                    <Bar 
                      dataKey="sales" 
                      fill={RESTAURANT_COLORS[trendRestaurant]} 
                      radius={[6, 6, 0, 0]}
                      barSize={16}
                    >
                      <LabelList 
                        dataKey="sales" 
                        position="top" 
                        fill="#888" 
                        fontSize={8} 
                        fontWeight="bold"
                        formatter={(v: number) => v > 0 ? (v / 1000).toFixed(1) + 'k' : ''} 
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="p-10 pt-8">
              <div className="bg-zinc-800/20 rounded-3xl p-6 flex items-center justify-between border border-zinc-800/50 hover:bg-zinc-800/40 transition-colors cursor-default">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-1">ACUMULADO {currentYear}</span>
                  <span className="text-3xl font-black text-white">
                    {formatCurrency(getRestaurantTrendData(trendRestaurant).reduce((acc, curr) => acc + curr.sales, 0))}
                  </span>
                </div>
                <div className="w-14 h-14 rounded-2xl bg-[#000] border border-zinc-800/50 flex items-center justify-center">
                  <DollarSign className="w-7 h-7 text-purple-600" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard: React.FC<{ 
  icon: React.ReactNode, 
  label: string, 
  labelIcon?: React.ReactNode,
  value: string | number,
  onDetailClick?: () => void
}> = ({ icon, label, labelIcon, value, onDetailClick }) => (
  <div 
    onClick={onDetailClick}
    className="bg-zinc-900 p-6 rounded-[2rem] border border-zinc-800 relative group overflow-hidden active:scale-95 transition-all cursor-pointer hover:border-purple-500/50 hover:bg-zinc-800 shadow-lg"
  >
    <div className="flex items-center mb-4">
      <div className="flex items-center gap-2">
        <div className="p-2 bg-zinc-800 rounded-xl group-hover:bg-purple-500/10 transition-colors shadow-sm">
          {icon}
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest leading-none group-hover:text-zinc-300 transition-colors">{label}</span>
          {labelIcon}
        </div>
      </div>
    </div>
    <div className="text-2xl font-black text-white group-hover:text-purple-100 transition-colors">{value}</div>
    <div className="absolute bottom-0 left-0 w-full h-1.5 bg-gradient-to-r from-transparent via-purple-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-all transform translate-y-1 group-hover:translate-y-0"></div>
  </div>
);

export default Dashboard;
