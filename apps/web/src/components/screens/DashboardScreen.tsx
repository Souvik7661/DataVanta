import React from 'react';
import type { ScreenView } from '../../types';
import {
  FolderKanban,
  Database,
  Cpu,
  CheckCircle2,
  TrendingUp,
  UploadCloud,
  FileSpreadsheet,
  AlertCircle,
  Clock,
  Layers,
  ChevronDown,
} from 'lucide-react';

interface DashboardScreenProps {
  onNavigate: (screen: ScreenView) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ onNavigate }) => {
  const kpis = [
    { label: 'Total Projects', value: '12', icon: FolderKanban, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { label: 'Datasets', value: '28', icon: Database, color: 'text-red-400', bg: 'bg-red-500/10' },
    { label: 'Workflows Run', value: '46', icon: Cpu, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { label: 'Success Rate', value: '98%', icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  ];
  const recentActivity = [
    { name: 'Sales_March.xlsx processed', time: '2 minutes ago', status: 'Completed', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', icon: FileSpreadsheet, target: 'results' as ScreenView },
    { name: 'Customer_Report cleaned', time: '12 minutes ago', status: 'Completed', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', icon: FileSpreadsheet, target: 'profile' as ScreenView },
    { name: 'Monthly Dashboard generated', time: '1 hour ago', status: 'Completed', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', icon: Layers, target: 'results' as ScreenView },
    { name: 'Inventory Data failed', time: '3 hours ago', status: 'Failed', color: 'text-red-400 bg-red-500/10 border-red-500/20', icon: AlertCircle, target: 'execution' as ScreenView },
    { name: 'New dataset uploaded', time: '4 hours ago', status: '120k rows', color: 'text-zinc-400 bg-white/5 border-white/10', icon: UploadCloud, target: 'upload' as ScreenView },
  ];
  const quickActions = [
    { label: 'Upload Data', icon: UploadCloud, target: 'upload' as ScreenView, color: 'border-amber-500/30 text-amber-400 hover:bg-amber-500/10' },
    { label: 'Create Workflow', icon: Cpu, target: 'builder' as ScreenView, color: 'border-red-500/30 text-red-400 hover:bg-red-500/10' },
    { label: 'Connect Source', icon: Database, target: 'upload' as ScreenView, color: 'border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10' },
    { label: 'Create Dashboard', icon: Layers, target: 'profile' as ScreenView, color: 'border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10' },
  ];

  return (
    <div className="space-y-4 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Dashboard</h1>
          <p className="text-xs text-zinc-400 mt-0.5">Here's what's happening in your workspace.</p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-medium text-zinc-300 hover:text-white">
          <span>Last 30 days</span>
          <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
        </button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={idx} className="glass-panel p-3.5 rounded-xl border border-white/5 hover:border-amber-500/30 transition-all flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg ${kpi.bg} ${kpi.color} flex items-center justify-center shrink-0`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xl font-extrabold text-white tracking-tight">{kpi.value}</div>
                <div className="text-[11px] text-zinc-400 font-medium">{kpi.label}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 glass-panel p-4 rounded-xl border border-white/5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">Recent Activity</h2>
            <button onClick={() => onNavigate('execution')} className="text-xs text-amber-400 hover:text-amber-300">View all</button>
          </div>
          <div className="space-y-2">
            {recentActivity.map((act, idx) => {
              const Icon = act.icon;
              return (
                <div
                  key={idx}
                  onClick={() => onNavigate(act.target)}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 cursor-pointer transition-all group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-md bg-white/5 text-amber-400 flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h3 className="text-xs font-medium text-zinc-200 group-hover:text-amber-300 transition-colors">{act.name}</h3>
                      <p className="text-[10px] text-zinc-500 flex items-center gap-1"><Clock className="w-3 h-3" /> {act.time}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${act.color}`}>{act.status}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="lg:col-span-5 space-y-3">
          <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-medium text-zinc-400">Time Saved</span>
                <div className="text-xl font-bold text-white tracking-tight">~ 18 hours</div>
                <span className="text-[10px] text-zinc-500">This month</span>
              </div>
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-semibold text-emerald-400">
                <TrendingUp className="w-3 h-3" />
                <span>↑ 32%</span>
              </div>
            </div>
            <div className="h-20 w-full pt-1">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 300 70">
                <defs>
                  <linearGradient id="goldGradientDash" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#e59a24" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#e59a24" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path d="M0,55 Q40,45 80,42 T160,32 T220,14 T300,6 L300,70 L0,70 Z" fill="url(#goldGradientDash)" />
                <path d="M0,55 Q40,45 80,42 T160,32 T220,14 T300,6" fill="none" stroke="#e59a24" strokeWidth="2" />
                <circle cx="300" cy="6" r="3.5" fill="#fbbf24" />
              </svg>
            </div>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-2.5">
            <h2 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Quick Actions</h2>
            <div className="grid grid-cols-4 gap-2">
              {quickActions.map((qa, idx) => {
                const Icon = qa.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => onNavigate(qa.target)}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl bg-white/[0.02] border transition-all ${qa.color} group`}
                  >
                    <Icon className="w-4 h-4 mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-medium text-zinc-200 text-center leading-tight">{qa.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
