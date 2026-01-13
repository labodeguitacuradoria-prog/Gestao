
import React, { useState, useEffect } from 'react';
import { LayoutDashboard, PlusCircle, History, Wine, ChevronRight } from 'lucide-react';
import Dashboard from './components/Dashboard';
import DataEntry from './components/DataEntry';
import { loadReports } from './services/storage';
import { MonthlyReport } from './types';

enum View {
  WELCOME = 'WELCOME',
  DASHBOARD = 'DASHBOARD',
  ENTRY = 'ENTRY'
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.WELCOME);
  const [reports, setReports] = useState<MonthlyReport[]>([]);

  useEffect(() => {
    setReports(loadReports());
  }, []);

  const refreshData = () => {
    setReports(loadReports());
    setCurrentView(View.DASHBOARD);
  };

  const renderContent = () => {
    switch (currentView) {
      case View.WELCOME:
        return (
          <div className="relative h-screen flex flex-col items-start justify-center p-8 bg-cover bg-center" style={{ backgroundImage: "linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.9)), url('https://picsum.photos/id/42/1600/1000')" }}>
            <div className="space-y-4 max-w-lg">
              <h1 className="text-6xl font-black leading-tight">
                Gestão 360°<br />
                <span className="text-purple-500">Grupo BAH</span>
              </h1>
              <p className="text-xl text-zinc-400 font-light tracking-[0.2em] uppercase">Vinhos</p>
              
              <div className="pt-8">
                <button 
                  onClick={() => setCurrentView(View.DASHBOARD)}
                  className="group flex items-center gap-4 bg-gradient-to-r from-purple-700 to-indigo-700 p-1 pr-6 rounded-full hover:scale-105 transition-transform"
                >
                  <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-black">
                    <LayoutDashboard className="w-6 h-6" />
                  </div>
                  <span className="text-lg font-bold">Ver Dashboard</span>
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
            
            <div className="absolute bottom-8 right-8 text-zinc-600 text-xs font-mono tracking-widest">
              DATA SYSTEM V.2025.1
            </div>
          </div>
        );
      case View.DASHBOARD:
        return (
          <div className="container mx-auto px-4 pt-8">
            <header className="mb-8 flex justify-between items-end">
              <div>
                <h1 className="text-3xl font-black">Performance</h1>
                <p className="text-zinc-500 text-sm">Dashboard consolidado do grupo</p>
              </div>
              <button 
                onClick={() => setCurrentView(View.ENTRY)}
                className="bg-zinc-900 border border-zinc-800 p-3 rounded-xl hover:bg-zinc-800 transition-colors"
              >
                <PlusCircle className="w-6 h-6 text-purple-500" />
              </button>
            </header>
            <Dashboard reports={reports} />
          </div>
        );
      case View.ENTRY:
        return (
          <div className="container mx-auto px-4 pt-8">
             <button 
              onClick={() => setCurrentView(View.DASHBOARD)}
              className="text-zinc-500 mb-4 flex items-center gap-2 text-sm hover:text-white transition-colors"
            >
              <ChevronRight className="w-4 h-4 rotate-180" /> Voltar ao Painel
            </button>
            <DataEntry onSuccess={refreshData} />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {renderContent()}

      {/* Persistent Bottom Nav (Mobile Style) */}
      {currentView !== View.WELCOME && (
        <nav className="fixed bottom-0 left-0 right-0 bg-zinc-900/80 backdrop-blur-xl border-t border-zinc-800 px-6 py-4 flex justify-around items-center z-50">
          <NavButton 
            active={currentView === View.DASHBOARD} 
            onClick={() => setCurrentView(View.DASHBOARD)} 
            icon={<LayoutDashboard />} 
            label="Dash" 
          />
          <NavButton 
            active={currentView === View.ENTRY} 
            onClick={() => setCurrentView(View.ENTRY)} 
            icon={<PlusCircle />} 
            label="Lançar" 
          />
          <button 
            onClick={() => setCurrentView(View.WELCOME)}
            className="flex flex-col items-center gap-1 text-zinc-500"
          >
            <div className="p-2">
              <Wine className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-bold uppercase">Home</span>
          </button>
        </nav>
      )}
    </div>
  );
};

const NavButton: React.FC<{ active: boolean, onClick: () => void, icon: React.ReactNode, label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-purple-500 scale-110' : 'text-zinc-500'}`}
  >
    <div className={`p-2 rounded-xl transition-colors ${active ? 'bg-purple-500/10' : ''}`}>
      {/* Fix: use any generic in ReactElement cast to allow className property in cloneElement */}
      {React.cloneElement(icon as React.ReactElement<any>, { className: 'w-6 h-6' })}
    </div>
    <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
  </button>
);

export default App;
