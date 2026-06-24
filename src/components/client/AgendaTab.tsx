import React, { useState } from 'react';
import { useApp } from '../../state/AppContext';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AgendaItem } from '../../types';

export const AgendaTab: React.FC = () => {
  const { agendaItems } = useApp();
  const [calMonth, setCalMonth] = useState(5); // June (0-indexed)
  const [calYear, setCalYear] = useState(2026);
  const [selectedCalDay, setSelectedCalDay] = useState<number | null>(null);

  const formatBRL = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const daysHeader = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  const pendingSum = agendaItems
    .filter(a => a.status === 'pending')
    .reduce((acc, a) => acc + a.net, 0);

  const receivedSum = agendaItems
    .filter(a => a.status === 'received')
    .reduce((acc, a) => acc + a.net, 0);

  const totalSum = agendaItems.reduce((acc, a) => acc + a.net, 0);

  // Calendar calculations
  const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay();
  const totalDaysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

  const eventDaysInMonth = new Set(
    agendaItems
      .filter(a => a.month === calMonth + 1 && a.year === calYear)
      .map(a => a.day)
  );

  const navigateMonth = (direction: number) => {
    let newMonth = calMonth + direction;
    let newYear = calYear;
    if (newMonth > 11) {
      newMonth = 0;
      newYear++;
    } else if (newMonth < 0) {
      newMonth = 11;
      newYear--;
    }
    setCalMonth(newMonth);
    setCalYear(newYear);
    setSelectedCalDay(null);
  };

  const handleDaySelect = (day: number) => {
    setSelectedCalDay(selectedCalDay === day ? null : day);
  };

  const getFilteredItems = () => {
    if (selectedCalDay) {
      return agendaItems.filter(
        a => a.day === selectedCalDay && a.month === calMonth + 1 && a.year === calYear
      );
    }
    return agendaItems.filter(a => a.month === calMonth + 1 && a.year === calYear);
  };

  const activeItems = getFilteredItems();

  return (
    <div className="flex flex-col flex-1 bg-neutral-50 pb-20">
      <div className="bg-white p-5 pb-3 border-b border-neutral-100">
        <h1 className="text-xl font-black text-neutral-900 tracking-tight mb-4">Agenda de Recebíveis</h1>
        
        {/* KPI Summary */}
        <div className="grid grid-cols-3 gap-2 bg-neutral-50 p-2.5 rounded-2xl border border-neutral-150">
          <div className="text-center">
            <div className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider">Total</div>
            <div className="text-xs sm:text-sm font-black text-black mt-1">{formatBRL(totalSum)}</div>
          </div>
          <div className="text-center border-l border-r border-neutral-200">
            <div className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider">Recebido</div>
            <div className="text-xs sm:text-sm font-black text-emerald-600 mt-1">{formatBRL(receivedSum)}</div>
          </div>
          <div className="text-center">
            <div className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider">A receber</div>
            <div className="text-xs sm:text-sm font-black text-amber-600 mt-1">{formatBRL(pendingSum)}</div>
          </div>
        </div>
      </div>

      <div className="p-5 overflow-y-auto flex-1">
        {/* Calendar UI */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-4 shadow-sm mb-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-extrabold text-neutral-900 text-sm tracking-tight">
              {months[calMonth]} {calYear}
            </h3>
            <div className="flex gap-1">
              <button 
                onClick={() => navigateMonth(-1)}
                className="w-8 h-8 rounded-lg border border-neutral-200 bg-white flex items-center justify-center hover:bg-neutral-50 transition cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button 
                onClick={() => navigateMonth(1)}
                className="w-8 h-8 rounded-lg border border-neutral-200 bg-white flex items-center justify-center hover:bg-neutral-50 transition cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Days Header */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {daysHeader.map(d => (
              <div key={d} className="text-center text-[10px] font-bold text-neutral-400 uppercase py-1.5">
                {d}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Empty space placeholders */}
            {Array.from({ length: firstDayOfWeek }).map((_, index) => (
              <div key={`empty-${index}`} className="aspect-square" />
            ))}

            {/* Actual Days */}
            {Array.from({ length: totalDaysInMonth }).map((_, index) => {
              const dayNum = index + 1;
              const hasEvents = eventDaysInMonth.has(dayNum);
              const isSelected = selectedCalDay === dayNum;
              const isToday = dayNum === new Date().getDate() && calMonth === new Date().getMonth() && calYear === new Date().getFullYear();

              return (
                <div 
                  key={`day-${dayNum}`}
                  onClick={() => handleDaySelect(dayNum)}
                  className={`aspect-square rounded-xl flex flex-col items-center justify-center relative cursor-pointer text-xs font-bold transition-all ${isSelected ? 'bg-black text-white shadow-md' : isToday ? 'text-black border border-black/50' : 'text-neutral-700 hover:bg-neutral-100'}`}
                >
                  <span>{dayNum}</span>
                  {hasEvents && (
                    <div className={`absolute bottom-1 w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-emerald-500'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Day Receivables List */}
        <div className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-3">
          {selectedCalDay ? `Recebíveis do dia ${selectedCalDay}` : 'Todos os recebíveis do mês'}
        </div>

        <div className="flex flex-col gap-2.5">
          {activeItems.map((item, idx) => (
            <div key={idx} className="bg-white border border-neutral-200 rounded-xl p-4 flex items-center gap-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-black text-white flex flex-col items-center justify-center flex-shrink-0">
                <div className="text-sm font-black leading-none">{String(item.day).padStart(2, '0')}</div>
                <div className="text-[8px] font-bold uppercase mt-0.5">{months[item.month - 1].slice(0, 3)}</div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-xs sm:text-sm font-bold text-neutral-900 truncate">
                  {item.desc}
                </div>
                <div className="text-[10px] text-neutral-500 mt-1 flex items-center gap-1.5">
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-black tracking-wide uppercase ${item.status === 'received' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                    {item.status === 'received' ? 'Recebido' : 'Pendente'}
                  </span>
                  <span>·</span>
                  <span>{item.type}</span>
                </div>
              </div>

              <div className="text-right flex-shrink-0">
                <div className={`text-xs sm:text-sm font-black ${item.status === 'received' ? 'text-emerald-600' : 'text-black'}`}>
                  {formatBRL(item.net)}
                </div>
                {item.gross !== item.net && (
                  <div className="text-[10px] text-neutral-400 mt-0.5">
                    {formatBRL(item.gross)} bruto
                  </div>
                )}
              </div>
            </div>
          ))}

          {activeItems.length === 0 && (
            <div className="text-center py-8 text-neutral-400 text-xs">
              Nenhum recebível agendado para este período.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
