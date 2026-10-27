import React from 'react';
import type { ScreenView, WorkflowStepItem } from '../types';
import { LandingScreen } from './screens/LandingScreen';
import { AuthScreen } from './screens/AuthScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { UploadScreen } from './screens/UploadScreen';
import { DatasetProfileScreen } from './screens/DatasetProfileScreen';
import { WorkflowBuilderScreen } from './screens/WorkflowBuilderScreen';
import { ReviewApproveScreen } from './screens/ReviewApproveScreen';
import { ExecutionProgressScreen } from './screens/ExecutionProgressScreen';
import { ResultsDownloadScreen } from './screens/ResultsDownloadScreen';
import { Sidebar } from './Sidebar';
import { HeaderBar } from './HeaderBar';
import { Maximize2 } from 'lucide-react';

interface MasterDesignBoardProps {
  onSelectScreen: (screen: ScreenView) => void;
  steps: WorkflowStepItem[];
  filename: string;
  rows: number;
  cols: number;
}

export const MasterDesignBoard: React.FC<MasterDesignBoardProps> = ({
  onSelectScreen,
  steps,
  filename,
  rows,
  cols,
}) => {
  const cards: { screen: ScreenView; label: string; num: number; component: React.ReactNode }[] = [
    {
      screen: 'landing',
      label: '1. Landing Hero',
      num: 1,
      component: <LandingScreen onNavigate={onSelectScreen} />,
    },
    {
      screen: 'auth',
      label: '2. Welcome Back / Sign In',
      num: 2,
      component: <AuthScreen onNavigate={onSelectScreen} />,
    },
    {
      screen: 'dashboard',
      label: '3. Workspace Dashboard',
      num: 3,
      component: (
        <div className="flex h-full w-full bg-[#08080a] text-zinc-100">
          <Sidebar currentScreen="dashboard" onNavigate={onSelectScreen} />
          <div className="flex-1 flex flex-col min-w-0">
            <HeaderBar />
            <div className="p-3 overflow-y-auto"><DashboardScreen onNavigate={onSelectScreen} /></div>
          </div>
        </div>
      ),
    },
    {
      screen: 'upload',
      label: '4. Upload Data',
      num: 4,
      component: (
        <div className="flex h-full w-full bg-[#08080a] text-zinc-100">
          <Sidebar currentScreen="upload" onNavigate={onSelectScreen} />
          <div className="flex-1 flex flex-col min-w-0">
            <HeaderBar />
            <div className="p-3 overflow-y-auto"><UploadScreen onNavigate={onSelectScreen} /></div>
          </div>
        </div>
      ),
    },
    {
      screen: 'profile',
      label: '5. Dataset Profile',
      num: 5,
      component: (
        <div className="flex h-full w-full bg-[#08080a] text-zinc-100">
          <Sidebar currentScreen="profile" onNavigate={onSelectScreen} />
          <div className="flex-1 flex flex-col min-w-0">
            <HeaderBar />
            <div className="p-3 overflow-y-auto"><DatasetProfileScreen onNavigate={onSelectScreen} filename={filename} rows={rows} cols={cols} /></div>
          </div>
        </div>
      ),
    },
    {
      screen: 'builder',
      label: '6. AI Workflow Builder',
      num: 6,
      component: (
        <div className="flex h-full w-full bg-[#08080a] text-zinc-100">
          <Sidebar currentScreen="builder" onNavigate={onSelectScreen} />
          <div className="flex-1 flex flex-col min-w-0">
            <HeaderBar />
            <div className="p-3 overflow-y-auto"><WorkflowBuilderScreen onNavigate={onSelectScreen} /></div>
          </div>
        </div>
      ),
    },
    {
      screen: 'approve',
      label: '7. Workflow Review & Approve',
      num: 7,
      component: (
        <div className="flex h-full w-full bg-[#08080a] text-zinc-100">
          <Sidebar currentScreen="approve" onNavigate={onSelectScreen} />
          <div className="flex-1 flex flex-col min-w-0">
            <HeaderBar />
            <div className="p-3 overflow-y-auto"><ReviewApproveScreen onNavigate={onSelectScreen} steps={steps} /></div>
          </div>
        </div>
      ),
    },
    {
      screen: 'execution',
      label: '8. Execution Progress',
      num: 8,
      component: (
        <div className="flex h-full w-full bg-[#08080a] text-zinc-100">
          <Sidebar currentScreen="execution" onNavigate={onSelectScreen} />
          <div className="flex-1 flex flex-col min-w-0">
            <HeaderBar />
            <div className="p-3 overflow-y-auto"><ExecutionProgressScreen onNavigate={onSelectScreen} steps={steps} /></div>
          </div>
        </div>
      ),
    },
    {
      screen: 'results',
      label: '9. Results & Download',
      num: 9,
      component: (
        <div className="flex h-full w-full bg-[#08080a] text-zinc-100">
          <Sidebar currentScreen="results" onNavigate={onSelectScreen} />
          <div className="flex-1 flex flex-col min-w-0">
            <HeaderBar />
            <div className="p-3 overflow-y-auto"><ResultsDownloadScreen onNavigate={onSelectScreen} /></div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="w-full min-h-screen bg-[#050507] p-4 md:p-6 text-zinc-100 select-none">
      <div className="max-w-[1720px] mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 border-b border-white/5 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-amber-600 to-amber-300 flex items-center justify-center font-bold text-black text-xs">
              D
            </div>
            <h1 className="text-base font-bold text-white tracking-tight">DataPilot Master Design Board (3x3 Matrix)</h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-medium">
              Exact Reference Grid
            </span>
          </div>
          <p className="text-[11px] text-zinc-400">Click any card to interact with that screen in full-screen mode</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {cards.map((card) => (
            <div
              key={card.num}
              onClick={() => onSelectScreen(card.screen)}
              className="group relative rounded-2xl border border-amber-500/30 bg-[#0d0e12] overflow-hidden shadow-2xl transition-all duration-300 hover:border-amber-400 hover:shadow-amber-500/20 hover:scale-[1.01] cursor-pointer flex flex-col h-[460px]"
            >
              <div className="h-8 bg-[#121317] border-b border-white/5 px-3 flex items-center justify-between z-10 shrink-0">
                <span className="text-[11px] font-semibold text-zinc-300 group-hover:text-amber-300 transition-colors">
                  {card.label}
                </span>
                <span className="flex items-center gap-1 text-[10px] text-amber-400 opacity-80 group-hover:opacity-100">
                  <Maximize2 className="w-3 h-3" /> Zoom In
                </span>
              </div>
              <div className="flex-1 w-full overflow-hidden pointer-events-auto transform transition-transform">
                {card.component}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
