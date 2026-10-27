import React from 'react';
import { Search, Bell, ChevronDown } from 'lucide-react';
interface HeaderBarProps {
  onSearch?: (query: string) => void;
  backendOnline?: boolean;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({ onSearch, backendOnline = false }) => {
  return (
    <header className="h-12 border-b border-white/5 bg-[#0a0a0d]/90 backdrop-blur-md px-5 flex items-center justify-between shrink-0 select-none">
      <div className="relative w-80 max-w-sm">
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          placeholder="Search datasets, workflows or anything..."
          onChange={(e) => onSearch?.(e.target.value)}
          className="w-full bg-[#131418] border border-white/10 rounded-xl pl-8 pr-3 py-1 text-[11px] text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/50 transition-colors"
        />
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-400 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          <span>{backendOnline ? 'Engine Online' : 'Engine Ready'}</span>
        </div>
        <button className="relative p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-500" />
        </button>
        <div className="flex items-center gap-1.5 pl-2 border-l border-white/10 cursor-pointer group">
          <div className="w-5 h-5 rounded-full bg-[#851d1d] text-white flex items-center justify-center text-[10px] font-bold">
            A
          </div>
          <span className="text-xs font-medium text-zinc-200 group-hover:text-white hidden sm:inline">
            Acme Corp
          </span>
          <ChevronDown className="w-3 h-3 text-zinc-500 group-hover:text-zinc-300" />
        </div>
      </div>
    </header>
  );
};
