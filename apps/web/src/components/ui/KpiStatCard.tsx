import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface KpiStatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  subtextColor?: 'emerald' | 'amber' | 'slate' | 'red';
  valueColor?: 'white' | 'red' | 'emerald';
  icon?: LucideIcon;
  iconColor?: 'red' | 'cyan' | 'amber' | 'emerald';
}

const iconStyles = {
  red: 'bg-red-950/60 text-red-400 border-red-500/40',
  cyan: 'bg-cyan-950/60 text-cyan-400 border-cyan-500/40',
  amber: 'bg-amber-950/60 text-amber-400 border-amber-500/40',
  emerald: 'bg-emerald-950/60 text-emerald-400 border-emerald-500/40',
};

const valueStyles = {
  white: 'text-white',
  red: 'text-red-400',
  emerald: 'text-emerald-400',
};

const subtextStyles = {
  emerald: 'text-emerald-400 font-bold',
  amber: 'text-amber-400 font-bold',
  red: 'text-red-400 font-bold',
  slate: 'text-slate-400',
};

export const KpiStatCard: React.FC<KpiStatCardProps> = ({
  label,
  value,
  subtext,
  subtextColor = 'slate',
  valueColor = 'white',
  icon: Icon,
  iconColor = 'red',
}) => {
  return (
    <div className="bg-[#0E1019] p-5 rounded-3xl border border-slate-800/80 shadow-sm flex items-center gap-3.5">
      {Icon && (
        <div
          className={`w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 ${iconStyles[iconColor]}`}
        >
          <Icon className="w-5 h-5" />
        </div>
      )}
      <div className="min-w-0">
        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider truncate">
          {label}
        </div>
        <div className={`text-2xl font-black mt-0.5 truncate ${valueStyles[valueColor]}`}>
          {value}
        </div>
        {subtext && (
          <div className={`text-[10px] mt-0.5 truncate ${subtextStyles[subtextColor]}`}>{subtext}</div>
        )}
      </div>
    </div>
  );
};
