import React from 'react';
import { Search, ChevronDown, CheckCircle2, Bell } from 'lucide-react';
import { motion } from 'framer-motion';
import { ThemeToggleButton } from './ThemeToggleButton';
import { UserAvatarBadge } from './ui/UserAvatarBadge';

interface HeaderBarProps {
  onSearch?: (query: string) => void;
  backendOnline?: boolean;
  employeeId?: string | null;
  employeeName?: string | null;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  onSearch,
  backendOnline = false,
  employeeId = null,
  employeeName = null,
}) => {
  return (
    <header className="h-14 border-b border-slate-800/80 bg-[#090B12]/90 backdrop-blur-md px-6 flex items-center justify-between shrink-0 select-none z-10">
      <div className="relative w-72 max-w-sm">
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          placeholder="Search datasets, workflows, metrics..."
          onChange={(e) => onSearch?.(e.target.value)}
          className="w-full bg-[#131624] border border-slate-800 rounded-full pl-9 pr-4 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-red-500/70 focus:bg-[#161A2B] transition-all shadow-inner"
        />
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggleButton />

        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-xs font-semibold text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>{backendOnline ? 'Engine Online' : 'Engine Ready'}</span>
        </div>

        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          title="Notifications"
          className="w-8 h-8 rounded-full bg-[#131624] hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors relative cursor-pointer"
        >
          <Bell className="w-3.5 h-3.5" />
          <span className="w-2 h-2 rounded-full bg-red-500 absolute top-1.5 right-1.5 ring-2 ring-[#090B12] shadow-[0_0_6px_#EF4444]" />
        </motion.button>

        <motion.div whileHover={{ scale: 1.02 }} className="flex items-center gap-1.5 pl-2 cursor-pointer">
          <UserAvatarBadge employeeId={employeeId} employeeName={employeeName} />
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </motion.div>
      </div>
    </header>
  );
};
