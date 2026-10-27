import React from 'react';
import type { ScreenView } from '../types';
import {
  LayoutDashboard,
  FolderKanban,
  UploadCloud,
  Cpu,
  Database,
  Blocks,
  History,
  Users2,
  Settings,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  currentScreen: ScreenView;
  onNavigate: (screen: ScreenView) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentScreen, onNavigate }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, targetScreen: 'dashboard' as ScreenView },
    { id: 'projects', label: 'Projects', icon: FolderKanban, targetScreen: 'dashboard' as ScreenView },
    { id: 'upload', label: 'Upload Data', icon: UploadCloud, targetScreen: 'upload' as ScreenView },
    { id: 'workflows', label: 'Workflows', icon: Cpu, targetScreen: 'builder' as ScreenView },
    { id: 'datasets', label: 'Datasets', icon: Database, targetScreen: 'profile' as ScreenView },
    { id: 'integrations', label: 'Integrations', icon: Blocks, targetScreen: 'upload' as ScreenView },
    { id: 'history', label: 'History', icon: History, targetScreen: 'execution' as ScreenView },
    { id: 'team', label: 'Team', icon: Users2, targetScreen: 'dashboard' as ScreenView },
    { id: 'settings', label: 'Settings', icon: Settings, targetScreen: 'dashboard' as ScreenView },
  ];

  return (
    <aside className="w-56 shrink-0 bg-[#0d0e12]/95 border-r border-white/5 flex flex-col justify-between py-4 px-3 select-none">
      <div>
        {/* Brand Logo */}
        <div
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 px-3 py-2 cursor-pointer group mb-6"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/30 group-hover:scale-105 transition-transform">
            <Sparkles className="w-4 h-4 text-black fill-black" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white flex items-center gap-1">
              DataPilot
            </span>
            <span className="text-[10px] text-amber-400 font-medium tracking-wide block uppercase">
              Enterprise
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              (item.targetScreen === 'dashboard' && currentScreen === 'dashboard') ||
              (item.targetScreen === 'upload' && currentScreen === 'upload') ||
              (item.targetScreen === 'builder' && (currentScreen === 'builder' || currentScreen === 'approve')) ||
              (item.targetScreen === 'profile' && currentScreen === 'profile') ||
              (item.targetScreen === 'execution' && (currentScreen === 'execution' || currentScreen === 'results'));

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.targetScreen)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-600/30 to-amber-500/10 text-amber-300 border border-amber-500/30 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-zinc-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Workspace Footer Card */}
      <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5 flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-bold border border-amber-500/30">
          A
        </div>
        <div className="overflow-hidden">
          <p className="text-xs font-medium text-zinc-200 truncate">Acme Corp</p>
          <p className="text-[10px] text-zinc-500 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
            Active Workspace
          </p>
        </div>
      </div>
    </aside>
  );
};
