import React, { useState } from 'react';
import { AppProvider } from './state/AppContext';
import { BackofficeView } from './components/BackofficeView';
import { ClientView } from './components/ClientView';
import { Monitor, Smartphone, Columns, HelpCircle } from 'lucide-react';

export default function App() {
  // Layout modes:
  // 'split' -> Side-by-side view (Backoffice on left, Client mobile phone emulator on right)
  // 'backoffice' -> Full Backoffice panel
  // 'client' -> Mobile app simulator centered
  const [layoutMode, setLayoutMode] = useState<'split' | 'backoffice' | 'client'>('split');

  return (
    <AppProvider>
      <div className="w-full min-h-screen bg-slate-100 text-slate-800 flex flex-col antialiased font-sans">
        
        {/* PLATFORM LAYOUT SELECTOR CONTROL BAR */}
        <div className="bg-white border-b border-slate-200 px-6 py-3 flex flex-col md:flex-row justify-between items-center gap-4 z-40 shrink-0 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="text-sm font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-pulse shadow-sm shadow-blue-500/50" />
              B1 Pay Playground Sandbox
            </span>
            <span className="text-[10px] font-bold text-slate-400 border border-slate-200 bg-slate-50 rounded-md px-1.5 py-0.5">
              v1.4.0
            </span>
          </div>

          <div className="flex bg-slate-100 border border-slate-200 p-1 rounded-xl">
            <button
              onClick={() => setLayoutMode('split')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer border-none ${layoutMode === 'split' ? 'bg-white text-blue-600 shadow-xs font-extrabold' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 bg-transparent'}`}
            >
              <Columns size={14} />
              <span className="hidden sm:inline">Lado a Lado (Split)</span>
            </button>
            <button
              onClick={() => setLayoutMode('backoffice')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer border-none ${layoutMode === 'backoffice' ? 'bg-white text-blue-600 shadow-xs font-extrabold' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 bg-transparent'}`}
            >
              <Monitor size={14} />
              <span className="hidden sm:inline">Backoffice Admin</span>
            </button>
            <button
              onClick={() => setLayoutMode('client')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer border-none ${layoutMode === 'client' ? 'bg-white text-blue-600 shadow-xs font-extrabold' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 bg-transparent'}`}
            >
              <Smartphone size={14} />
              <span className="hidden sm:inline">Aplicativo Cliente</span>
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500 font-semibold">
            <HelpCircle size={14} className="text-blue-500" />
            <span>Dica: faça splits no celular e veja a DIMP e faturamento atualizarem ao vivo!</span>
          </div>
        </div>

        {/* WORKSPACE VIEW RENDERING CONTAINER */}
        <div className="flex-1 flex overflow-hidden p-4 sm:p-6 bg-slate-100 items-center justify-center">
          
          {layoutMode === 'split' && (
            <div className="w-full h-full max-w-7xl mx-auto flex flex-col xl:flex-row gap-6 items-center justify-center overflow-hidden">
              {/* Backoffice Side (Left) */}
              <div className="flex-1 w-full h-full min-h-[500px] flex overflow-hidden rounded-2xl border border-slate-200/80 shadow-md bg-white">
                <BackofficeView />
              </div>
              
              {/* Client Simulator Side (Right) */}
              <div className="w-full xl:w-auto flex shrink-0 justify-center items-center py-4">
                <ClientView />
              </div>
            </div>
          )}

          {layoutMode === 'backoffice' && (
            <div className="w-full h-full max-w-7xl mx-auto flex rounded-2xl border border-slate-200/80 shadow-lg overflow-hidden bg-white">
              <BackofficeView />
            </div>
          )}

          {layoutMode === 'client' && (
            <div className="flex justify-center items-center py-6 w-full">
              <ClientView />
            </div>
          )}

        </div>
      </div>
    </AppProvider>
  );
}
