import React from 'react';
import type { ScreenView } from '../types';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Flame,
  Database,
  Cpu,
  ShieldCheck,
  PlayCircle,
  Bookmark,
  Settings,
  HelpCircle,
  LogOut,
} from 'lucide-react';

interface SidebarProps {
  currentScreen: ScreenView;
  onNavigate: (screen: ScreenView) => void;
  onLogout?: () => void;
  artifactsCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentScreen,
  onNavigate,
  onLogout,
  artifactsCount = 0,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, target: 'dashboard' as ScreenView },
    { id: 'upload', label: 'Upload Data', icon: Flame, target: 'upload' as ScreenView },
    { id: 'profile', label: 'Datasets', icon: Database, target: 'profile' as ScreenView },
    { id: 'builder', label: 'Workflows', icon: Cpu, target: 'builder' as ScreenView },
    { id: 'approve', label: 'Approvals', icon: ShieldCheck, target: 'approve' as ScreenView },
    { id: 'execution', label: 'Execution', icon: PlayCircle, target: 'execution' as ScreenView },
    {
      id: 'results',
      label: 'Results & Reader',
      icon: Bookmark,
      target: 'results' as ScreenView,
      badge: artifactsCount > 0 ? String(artifactsCount) : undefined,
    },
  ];

  return (
    <aside className="w-56 shrink-0 bg-[#090B12] border-r border-slate-800/80 flex flex-col justify-between py-6 px-3 select-none z-20">
      <div>
        {/* Brand Logo in Cyber Enterprise Style */}
        <div
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 px-3 py-2 cursor-pointer group mb-7"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-red-600 via-amber-500 to-yellow-400 p-0.5 shadow-[0_0_15px_rgba(239,68,68,0.3)] group-hover:scale-105 transition-transform">
            <div className="w-full h-full rounded-[10px] bg-[#0A0C14] flex items-center justify-center">
              <div className="w-3.5 h-3.5 rounded-sm bg-gradient-to-tr from-red-500 to-amber-400 rotate-45 shadow-[0_0_8px_#EF4444]" />
            </div>
          </div>
          <span className="text-base font-black tracking-tight text-white group-hover:text-red-400 transition-colors">
            DataPilot
          </span>
        </div>

        {/* Navigation items matching the reference design */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentScreen === item.target;
            return (
              <motion.button
                key={item.id}
                onClick={() => onNavigate(item.target)}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-red-600/20 text-red-300 border border-red-500/40 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                {/* Active indicator bar on left */}
                {isActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute -left-3 top-1.5 bottom-1.5 w-1 rounded-r-full bg-red-500 shadow-[0_0_8px_#EF4444]"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-red-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="w-4 h-4 rounded-full bg-gradient-to-r from-red-600 to-rose-600 text-white text-[9px] font-black flex items-center justify-center shadow-[0_0_8px_rgba(239,68,68,0.5)]">
                    {item.badge}
                  </span>
                )}
              </motion.button>
            );
          })}
        </nav>
      </div>

      {/* Bottom section: Settings, Help, Log out */}
      <div className="pt-4 border-t border-slate-800/80 space-y-1 text-slate-400">
        <button
          onClick={() => onNavigate('dashboard')}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium hover:text-white hover:bg-slate-800/50 transition-colors"
        >
          <Settings className="w-4 h-4 text-slate-500" />
          <span>Settings</span>
        </button>
        <button
          onClick={() => onNavigate('dashboard')}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium hover:text-white hover:bg-slate-800/50 transition-colors"
        >
          <HelpCircle className="w-4 h-4 text-slate-500" />
          <span>Help</span>
        </button>
        <motion.button
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => (onLogout ? onLogout() : onNavigate('auth'))}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-950/40 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Log out</span>
        </motion.button>
      </div>
    </aside>
  );
};
