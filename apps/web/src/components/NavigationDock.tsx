import React from 'react';
import type { ScreenView } from '../types';
import {
  LayoutDashboard,
  UploadCloud,
  FileSpreadsheet,
  Cpu,
  CheckCircle2,
  PlayCircle,
  DownloadCloud,
  Globe,
  Layers,
} from 'lucide-react';

interface NavigationDockProps {
  currentScreen: ScreenView;
  onSelectScreen: (screen: ScreenView) => void;
}

export const NavigationDock: React.FC<NavigationDockProps> = ({
  currentScreen,
  onSelectScreen,
}) => {
  const isMarketing = currentScreen === 'landing' || currentScreen === 'auth';
  const workspaceScreens: { id: ScreenView; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'upload', label: 'Upload Data', icon: <UploadCloud className="w-3.5 h-3.5" /> },
    { id: 'profile', label: 'Profile', icon: <FileSpreadsheet className="w-3.5 h-3.5" /> },
    { id: 'builder', label: 'AI Workflow', icon: <Cpu className="w-3.5 h-3.5" /> },
    { id: 'approve', label: 'Approve', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
    { id: 'execution', label: 'Execution', icon: <PlayCircle className="w-3.5 h-3.5" /> },
    { id: 'results', label: 'Results', icon: <DownloadCloud className="w-3.5 h-3.5" /> },
  ];

  return (
    <nav aria-label="Quick Navigation" className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-[95vw] overflow-x-auto p-1 rounded-2xl glass-panel-gold border border-amber-500/30 shadow-2xl backdrop-blur-xl select-none">
      <div className="flex items-center gap-1 text-xs">
        <button
          onClick={() => onSelectScreen('landing')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-medium transition-all ${
            isMarketing
              ? 'bg-gradient-to-r from-amber-600 to-amber-500 text-black font-semibold shadow-md shadow-amber-500/20'
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Website</span>
        </button>
        <div className="h-4 w-px bg-white/10 mx-0.5" />
        <button
          onClick={() => onSelectScreen('dashboard')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-medium transition-all ${
            !isMarketing
              ? 'bg-white/10 text-amber-300 font-semibold'
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Workspace</span>
        </button>
        {!isMarketing && (
          <>
            <div className="h-4 w-px bg-white/10 mx-0.5" />
            <div className="flex items-center gap-1">
              {workspaceScreens.map((s) => {
                const isActive = currentScreen === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => onSelectScreen(s.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-amber-600 to-amber-500 text-black font-semibold shadow-md shadow-amber-500/25'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {s.icon}
                    <span className="hidden sm:inline">{s.label}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </nav>
  );
};
