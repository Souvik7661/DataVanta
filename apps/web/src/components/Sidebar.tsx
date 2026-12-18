import React, { useState } from 'react';
import type { ScreenView } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Flame,
  Database,
  Cpu,
  ShieldCheck,
  PlayCircle,
  Bookmark,
  Shield,
  FileText,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { DataVantaLogo } from './DataVantaLogo';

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
  const [mobileOpen, setMobileOpen] = useState(false);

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

  const handleNav = (screen: ScreenView) => {
    setMobileOpen(false);
    onNavigate(screen);
  };

  const navContent = (
    <>
      <div>
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('landing');
          }}
          className="flex items-center gap-2.5 px-3 py-2 cursor-pointer group mb-7"
        >
          <DataVantaLogo size={34} />
          <span className="text-base font-black tracking-tight text-white group-hover:text-amber-300 transition-colors">
            DataVanta
          </span>
        </a>

        <nav aria-label="Workspace navigation" className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentScreen === item.target;
            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.target)}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-red-600/20 text-red-300 border border-red-500/40 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute -left-3 top-1.5 bottom-1.5 w-1 rounded-r-full bg-red-500 shadow-[0_0_8px_#EF4444]"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-red-400' : 'text-slate-400'}`} aria-hidden="true" />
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

      <div className="pt-4 border-t border-slate-800/80 space-y-1 text-slate-300">
        <a
          href="/privacy"
          onClick={(e) => {
            e.preventDefault();
            handleNav('privacy');
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium hover:text-white hover:bg-slate-800/50 transition-colors"
        >
          <Shield className="w-4 h-4 text-slate-400" aria-hidden="true" />
          <span>Privacy Policy</span>
        </a>
        <a
          href="/terms"
          onClick={(e) => {
            e.preventDefault();
            handleNav('terms');
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium hover:text-white hover:bg-slate-800/50 transition-colors"
        >
          <FileText className="w-4 h-4 text-slate-400" aria-hidden="true" />
          <span>Terms &amp; Conditions</span>
        </a>
        <motion.button
          type="button"
          onClick={() => (onLogout ? onLogout() : handleNav('auth'))}
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.98 }}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-950/30 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 text-red-400" aria-hidden="true" />
          <span>Log Out</span>
        </motion.button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Header Drawer Trigger */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation menu"
        className="md:hidden fixed bottom-4 left-4 z-40 w-11 h-11 rounded-full bg-red-600 text-white shadow-lg flex items-center justify-center cursor-pointer"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex">
            <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
            <motion.aside
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              className="relative w-60 bg-[#090B12] border-r border-slate-800/80 flex flex-col justify-between py-6 px-3 z-10 h-full overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="absolute top-4 right-3 w-7 h-7 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              {navContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-56 shrink-0 bg-[#090B12] border-r border-slate-800/80 flex-col justify-between py-6 px-3 select-none z-20">
        {navContent}
      </aside>
    </>
  );
};
