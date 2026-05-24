import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  color: 'primary' | 'accent' | 'success' | 'warning';
  onClick?: () => void;
  isActive?: boolean;
}

const colorConfigs = {
  primary: {
    iconBg: 'bg-blue-50 text-blue-600',
    activeIcon: 'bg-blue-600 text-white shadow-lg shadow-blue-200',
    activeCard: 'border-blue-200 ring-4 ring-blue-50',
    text: 'text-blue-600'
  },
  accent: {
    iconBg: 'bg-teal-50 text-teal-500',
    activeIcon: 'bg-teal-500 text-white shadow-lg shadow-teal-200',
    activeCard: 'border-teal-200 ring-4 ring-teal-50',
    text: 'text-teal-600'
  },
  success: {
    iconBg: 'bg-green-50 text-green-500',
    activeIcon: 'bg-green-500 text-white shadow-lg shadow-green-200',
    activeCard: 'border-green-200 ring-4 ring-green-50',
    text: 'text-green-600'
  },
  warning: {
    iconBg: 'bg-amber-50 text-amber-500',
    activeIcon: 'bg-amber-500 text-white shadow-lg shadow-amber-200',
    activeCard: 'border-amber-200 ring-4 ring-amber-50',
    text: 'text-amber-600'
  }
};

const StatCard: React.FC<StatCardProps> = ({ icon: Icon, label, value, color, onClick, isActive }) => {
  const config = colorConfigs[color];

  return (
    <div className="flex flex-col gap-1.5 transition-all duration-300">
      <div
        className={`bg-white rounded-2xl p-3 flex flex-col items-center justify-center text-center transition-all duration-500 relative overflow-hidden lg:flex-row lg:items-center lg:gap-4 lg:px-5 lg:py-4 ${onClick ? 'cursor-pointer active:scale-95' : ''} ${isActive
          ? `${config.activeCard} scale-105 shadow-xl z-10`
          : 'border-2 border-slate-50 shadow-sm hover:border-slate-100 hover:shadow-md'
          }`}
        onClick={onClick}
      >
        <div className={`p-2 rounded-xl mb-1 lg:mb-0 transition-all duration-500 ${isActive
          ? config.activeIcon
          : config.iconBg
          }`}>
          <Icon size={24} className={isActive ? 'animate-bounce-subtle' : ''} />
        </div>
        
        <div className="min-w-0 flex-1">
          <p className={`text-lg font-black leading-none transition-colors duration-500 lg:text-2xl lg:mb-0.5 ${isActive ? 'text-slate-900' : 'text-slate-800'}`}>
            {value}
          </p>
          <p className="hidden lg:block text-[8px] font-bold uppercase tracking-widest text-slate-400 truncate">
            {label === 'Colaboradores' ? 'COLABORADORES' : 
             label === 'Locais' ? 'LOCAIS' : 
             label === 'Concluídos' ? 'CONCLUÍDOS' : 
             label === 'Em Andamento' ? 'EM ANDAMENTO' : label.toUpperCase()}
          </p>
        </div>

        {isActive && (
          <div className="absolute -right-2 -top-2 w-12 h-12 bg-current opacity-5 rounded-full animate-pulse-slow lg:w-24 lg:h-24" />
        )}
      </div>
      <p className="text-[7px] font-bold uppercase tracking-widest text-slate-400 text-center truncate px-0.5 lg:hidden">
        {label === 'Colaboradores' ? 'COLABORADORES' : 
         label === 'Locais' ? 'LOCAIS' : 
         label === 'Concluídos' ? 'CONCLUÍDOS' : 
         label === 'Em Andamento' ? 'EM ANDAMENTO' : label.toUpperCase()}
      </p>
    </div>
  );
};

export default StatCard;
