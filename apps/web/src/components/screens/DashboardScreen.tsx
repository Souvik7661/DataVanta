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
  Layers,
  ChevronDown,
  ArrowRight,
} from 'lucide-react';

interface DashboardScreenProps {
  onNavigate: (screen: ScreenView) => void;
  datasetCount?: number;
  workflowsRunCount?: number;
  lastActiveFile?: string | null;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  onNavigate,
  datasetCount = 0,
  workflowsRunCount = 0,
  lastActiveFile = null,
}) => {
  const kpis = [
    { label: 'Active Workspaces', value: '1', icon: FolderKanban, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { label: 'Datasets Loaded', value: String(datasetCount), icon: Database, color: 'text-red-400', bg: 'bg-red-500/10' },
    { label: 'Workflows Executed', value: String(workflowsRunCount), icon: Cpu, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { label: 'Engine Health', value: '100%', icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  ];

  const quickActions = [
    { label: 'Upload Data', icon: UploadCloud, target: 'upload' as ScreenView, color: 'border-amber-500/30 text-amber-400 hover:bg-amber-500/10' },
    { label: 'AI Workflow Builder', icon: Cpu, target: 'builder' as ScreenView, color: 'border-red-500/30 text-red-400 hover:bg-red-500/10' },
    { label: 'Dataset Profile', icon: FileSpreadsheet, target: 'profile' as ScreenView, color: 'border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10' },
    { label: 'Artifact Downloads', icon: Layers, target: 'results' as ScreenView, color: 'border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10' },
  ];

  return (
    <div className="space-y-4 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Dashboard</h1>
          <p className="text-xs text-zinc-400 mt-0.5">Here's what's happening in your workspace.</p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-medium text-zinc-300 hover:text-white">
          <span>Active Session</span>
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
                <div className="text-lg font-bold text-white">{kpi.value}</div>
                <div className="text-[10px] text-zinc-400 uppercase tracking-wider">{kpi.label}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 glass-panel p-4 rounded-xl border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-bold text-zinc-200 uppercase tracking-wider">Recent Activity</h2>
            <span className="text-[10px] text-zinc-500">Live Audit Trail</span>
          </div>
          {lastActiveFile ? (
            <div className="space-y-2">
              <div
                onClick={() => onNavigate('profile')}
                className="flex items-center justify-between p-2.5 rounded-lg bg-white/[0.02] border border-white/5 hover:border-amber-500/30 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-zinc-200">{lastActiveFile}</div>
                    <div className="text-[10px] text-zinc-500">Processed in active session</div>
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                  Ready
                </span>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center flex flex-col items-center justify-center space-y-2 border border-dashed border-white/10 rounded-xl p-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <UploadCloud className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-bold text-white">No Datasets Ingested Yet</h3>
              <p className="text-[11px] text-zinc-400 max-w-sm">
                Get started by uploading your first spreadsheet or CSV file to activate automated profiling.
              </p>
              <button
                onClick={() => onNavigate('upload')}
                className="mt-1 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold btn-gold shadow-md"
              >
                <span>Upload Dataset</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}
          <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-zinc-500">
            <span>Deterministic Execution Engine: Online</span>
            <span className="flex items-center gap-1 text-emerald-400"><CheckCircle2 className="w-3 h-3" /> Zero-Trust Verified</span>
          </div>
        </div>
        <div className="lg:col-span-4 space-y-4">
          <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Time Saved</span>
              <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                <TrendingUp className="w-3 h-3" /> Real-Time
              </span>
            </div>
            <div>
              <div className="text-2xl font-black text-white">{workflowsRunCount > 0 ? `${workflowsRunCount * 2.5} hrs` : '0.0 hrs'}</div>
              <div className="text-[10px] text-zinc-400">Automated cleaning and transformations</div>
            </div>
            <div className="h-10 w-full flex items-end gap-1 pt-2">
              {[20, 35, 30, 50, 45, 60, 55, 75, 70, 85, 90, 100].map((h, i) => (
                <div key={i} className="flex-1 bg-amber-500/20 hover:bg-amber-400 rounded-t transition-colors" style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-2">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Quick Actions</span>
            <div className="grid grid-cols-2 gap-2">
              {quickActions.map((action, idx) => {
                const Icon = action.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => onNavigate(action.target)}
                    className={`p-2.5 rounded-lg border text-left transition-all flex flex-col justify-between ${action.color} bg-white/[0.02]`}
                  >
                    <Icon className="w-4 h-4 mb-2" />
                    <span className="text-[11px] font-semibold text-zinc-200">{action.label}</span>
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
