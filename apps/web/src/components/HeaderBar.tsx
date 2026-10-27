import React from 'react';
import { Search, Bell, Sparkles, ChevronDown } from 'lucide-react';

interface HeaderBarProps {
  onSearch?: (query: string) => void;
  backendOnline?: boolean;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({ onSearch, backendOnline = false }) => {
  return (
    <header className="h-14 border-b border-white/5 bg-[#0a0a0d]/80 backdrop-blur-md px-6 flex items-center justify-between shrink-0 select-none">
      {/* Search Input */}
      <div className="relative w-80 max-w-sm">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          placeholder="Search datasets, workflows or anything..."
          onChange={(e) => onSearch?.(e.target.value)}
          className="w-full bg-[#14151a] border border-white/10 rounded-xl pl-9 pr-4 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/50 transition-colors"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Live System Engine Status */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-400 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
          <span>Engine {backendOnline ? 'Cloud v1.0 Connected' : 'Deterministic v1.0'}</span>
        </div>

        {/* AI Planning Model Indicator */}
        <div className="hidden md:flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-300 font-medium">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>AI Planner Active</span>
        </div>

        {/* Notifications */}
        <button
          className="relative p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500" />
        </button>

        {/* User Account / Workspace Dropdown */}
        <div className="flex items-center gap-2 pl-2 border-l border-white/10 cursor-pointer group">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-amber-600 to-amber-400 text-black flex items-center justify-center text-xs font-bold shadow-md shadow-amber-500/20">
            A
          </div>
          <span className="text-xs font-medium text-zinc-200 group-hover:text-white hidden sm:inline">
            Acme Corp
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-300" />
        </div>
      </div>
    </header>
  );
};
