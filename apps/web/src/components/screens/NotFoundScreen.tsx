import React from 'react';
import { AlertTriangle, ArrowLeft, LayoutDashboard } from 'lucide-react';
import type { ScreenView } from '../../types';
import { DataVantaLogo } from '../DataVantaLogo';
import { NeoButton } from '../NeoButton';
import { Breadcrumbs } from '../ui/Breadcrumbs';

interface NotFoundScreenProps {
  onNavigate: (screen: ScreenView) => void;
}

export const NotFoundScreen: React.FC<NotFoundScreenProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#07080D] text-slate-100 flex flex-col justify-center items-center p-6 font-sans">
      <div className="w-full max-w-lg">
        <Breadcrumbs currentScreen="notfound" onNavigate={onNavigate} />

        <div className="p-8 rounded-[32px] bg-[#0E1019] border border-red-500/40 shadow-[0_0_45px_rgba(239,68,68,0.18)] text-center space-y-5">
          <div className="mx-auto flex items-center justify-center gap-3">
            <DataVantaLogo size={42} />
            <div className="w-11 h-11 rounded-2xl bg-red-950/60 border border-red-500/40 text-red-400 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">Error 404</p>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Page Not Found
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              The DataVanta route you requested does not exist or may have moved. Use the links below to return safely.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <NeoButton variant="primary" onClick={() => onNavigate('landing')} className="px-5 py-2.5 text-xs">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return Home</span>
            </NeoButton>
            <NeoButton variant="secondary" onClick={() => onNavigate('dashboard')} className="px-5 py-2.5 text-xs">
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Open Dashboard</span>
            </NeoButton>
          </div>

          <nav aria-label="Helpful links" className="pt-4 border-t border-slate-800 flex items-center justify-center gap-4 text-xs text-slate-400">
            <a href="/login" onClick={(e) => { e.preventDefault(); onNavigate('auth'); }} className="hover:text-white underline-offset-4 hover:underline">
              Employee Login
            </a>
            <a href="/privacy" onClick={(e) => { e.preventDefault(); onNavigate('privacy'); }} className="hover:text-white underline-offset-4 hover:underline">
              Privacy Policy
            </a>
            <a href="/terms" onClick={(e) => { e.preventDefault(); onNavigate('terms'); }} className="hover:text-white underline-offset-4 hover:underline">
              Terms
            </a>
          </nav>
        </div>
      </div>
    </div>
  );
};
