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
} from 'lucide-react';

interface SidebarProps {
  currentScreen: ScreenView;
  onNavigate: (screen: ScreenView) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentScreen, onNavigate }) => {
  const getActiveKey = (): string => {
    switch (currentScreen) {
      case 'dashboard': return 'dashboard';
      case 'upload': return 'upload';
      case 'profile': return 'datasets';
      case 'builder':
      case 'approve': return 'workflows';
      case 'execution':
      case 'results': return 'history';
      default: return 'dashboard';
    }
  };
  const activeKey = getActiveKey();
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, target: 'dashboard' as ScreenView },
    { id: 'projects', label: 'Projects', icon: FolderKanban, target: 'dashboard' as ScreenView },
    { id: 'upload', label: 'Upload Data', icon: UploadCloud, target: 'upload' as ScreenView },
    { id: 'workflows', label: 'Workflows', icon: Cpu, target: 'builder' as ScreenView },
    { id: 'datasets', label: 'Datasets', icon: Database, target: 'profile' as ScreenView },
    { id: 'integrations', label: 'Integrations', icon: Blocks, target: 'upload' as ScreenView },
    { id: 'history', label: 'History', icon: History, target: 'execution' as ScreenView },
    { id: 'team', label: 'Team', icon: Users2, target: 'dashboard' as ScreenView },
    { id: 'settings', label: 'Settings', icon: Settings, target: 'dashboard' as ScreenView },
  ];

  return (
    <aside className="w-52 shrink-0 bg-[#0d0e12] border-r border-white/5 flex flex-col justify-between py-4 px-3 select-none">
      <div>
        <div
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2 px-3 py-2 cursor-pointer group mb-5"
        >
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-amber-600 via-amber-500 to-amber-300 flex items-center justify-center shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform">
            <div className="w-3.5 h-3.5 border-2 border-black rotate-45 rounded-[2px]" />
          </div>
          <span className="text-sm font-bold tracking-tight text-white">DataPilot</span>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeKey === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.target)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-[#851d1d] text-white font-semibold shadow-md shadow-red-950/40'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-zinc-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
      <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-2.5">
        <div className="w-6 h-6 rounded-full bg-[#851d1d] text-white flex items-center justify-center text-[10px] font-bold">
          A
        </div>
        <div className="overflow-hidden">
          <p className="text-[11px] font-semibold text-zinc-200 truncate">Acme Corp</p>
          <p className="text-[9px] text-zinc-500">Enterprise Pilot</p>
        </div>
      </div>
    </aside>
  );
};
