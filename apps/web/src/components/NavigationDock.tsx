import React, { useState, useEffect } from 'react';
import type { ScreenView } from '../types';
import {
  LayoutDashboard,
  UploadCloud,
  FileSpreadsheet,
  Cpu,
  CheckCircle2,
  PlayCircle,
  DownloadCloud,
  Home,
  LogIn,
  Play,
  Pause,
  Grid,
  Monitor,
} from 'lucide-react';

interface NavigationDockProps {
  currentScreen: ScreenView;
  onSelectScreen: (screen: ScreenView) => void;
  viewMode: 'app' | 'board';
  onToggleViewMode: (mode: 'app' | 'board') => void;
}

export const NavigationDock: React.FC<NavigationDockProps> = ({
  currentScreen,
  onSelectScreen,
  viewMode,
  onToggleViewMode,
}) => {
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const screens: { id: ScreenView; label: string; icon: React.ReactNode; num: string }[] = [
    { id: 'landing', label: 'Landing Hero', icon: <Home className="w-3.5 h-3.5" />, num: '1' },
    { id: 'auth', label: 'Auth Sign-in', icon: <LogIn className="w-3.5 h-3.5" />, num: '2' },
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-3.5 h-3.5" />, num: '3' },
    { id: 'upload', label: 'Upload Data', icon: <UploadCloud className="w-3.5 h-3.5" />, num: '4' },
    { id: 'profile', label: 'Dataset Profile', icon: <FileSpreadsheet className="w-3.5 h-3.5" />, num: '5' },
    { id: 'builder', label: 'AI Workflow', icon: <Cpu className="w-3.5 h-3.5" />, num: '6' },
    { id: 'approve', label: 'Review & Approve', icon: <CheckCircle2 className="w-3.5 h-3.5" />, num: '7' },
    { id: 'execution', label: 'Execution Live', icon: <PlayCircle className="w-3.5 h-3.5" />, num: '8' },
    { id: 'results', label: 'Results & Download', icon: <DownloadCloud className="w-3.5 h-3.5" />, num: '9' },
  ];

  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(() => {
      const order: ScreenView[] = ['landing', 'auth', 'dashboard', 'upload', 'profile', 'builder', 'approve', 'execution', 'results'];
      const curIdx = order.indexOf(currentScreen);
      onSelectScreen(order[(curIdx + 1) % order.length]);
    }, 4500);
    return () => clearInterval(interval);
  }, [isAutoPlaying, currentScreen, onSelectScreen]);

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 max-w-[98vw] overflow-x-auto p-1.5 rounded-2xl glass-panel-gold border border-amber-500/40 shadow-2xl backdrop-blur-xl select-none">
      <div className="flex items-center gap-1">
        <div className="flex items-center gap-1 border-r border-white/10 pr-1.5 mr-1">
          <button
            onClick={() => onToggleViewMode('app')}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'app' ? 'bg-amber-500 text-black shadow-sm' : 'text-zinc-400 hover:text-white'
            }`}
            title="Interactive App Flow"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">App</span>
          </button>
          <button
            onClick={() => onToggleViewMode('board')}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'board' ? 'bg-amber-500 text-black shadow-sm' : 'text-zinc-400 hover:text-white'
            }`}
            title="Exact 3x3 Reference Board"
          >
            <Grid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">3x3 Board</span>
          </button>
        </div>
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {screens.map((s) => {
            const isActive = currentScreen === s.id && viewMode === 'app';
            return (
              <button
                key={s.id}
                onClick={() => {
                  onToggleViewMode('app');
                  setIsAutoPlaying(false);
                  onSelectScreen(s.id);
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-600 to-amber-500 text-black font-semibold shadow-md shadow-amber-500/25 scale-105'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-bold ${
                  isActive ? 'bg-black/30 text-amber-200' : 'bg-white/10 text-zinc-300'
                }`}>
                  {s.num}
                </span>
                <span className="hidden md:inline">{s.label}</span>
              </button>
            );
          })}
        </div>
        <button
          onClick={() => setIsAutoPlaying(!isAutoPlaying)}
          className={`ml-1 flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-medium border transition-all shrink-0 ${
            isAutoPlaying ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 animate-pulse' : 'text-zinc-400 hover:text-white border-white/10'
          }`}
          title="Toggle Auto Walkthrough"
        >
          {isAutoPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          <span className="hidden sm:inline">{isAutoPlaying ? 'Pause' : 'Tour'}</span>
        </button>
      </div>
    </div>
  );
};
