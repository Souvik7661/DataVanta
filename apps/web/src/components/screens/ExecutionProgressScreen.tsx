import React, { useState, useEffect } from 'react';
import type { ScreenView, WorkflowStepItem } from '../../types';
import confetti from 'canvas-confetti';
import { PlayCircle, Terminal, XCircle } from 'lucide-react';

interface ExecutionProgressScreenProps {
  onNavigate: (screen: ScreenView) => void;
  steps: WorkflowStepItem[];
  onExecutionCompleted?: () => void;
}

export const ExecutionProgressScreen: React.FC<ExecutionProgressScreenProps> = ({
  onNavigate,
  steps,
  onExecutionCompleted,
}) => {
  const [progress, setProgress] = useState(60);
  const [activeStepIndex, setActiveStepIndex] = useState(1);
  const [isCancelled, setIsCancelled] = useState(false);
  const [logs, setLogs] = useState<string[]>([
    '[10:32:01] Starting data cleaning...',
    '[10:32:04] Found 37,419 rows',
    '[10:32:10] Checking for duplicates...',
    '[10:32:11] Found 210 duplicate rows',
    '[10:32:41] Removing duplicates...',
  ]);

  useEffect(() => {
    if (isCancelled) return;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#e59a24', '#f59e0b', '#fbbf24', '#ffffff'],
          });
          onExecutionCompleted?.();
          setTimeout(() => onNavigate('results'), 1000);
          return 100;
        }
        const next = prev + 5;
        if (next >= 75 && activeStepIndex < 2) {
          setActiveStepIndex(2);
          setLogs((l) => [...l, '[10:33:05] Standardizing dates to ISO-8601...', '[10:33:12] Normalizing customer names...']);
        } else if (next >= 88 && activeStepIndex < 3) {
          setActiveStepIndex(3);
          setLogs((l) => [...l, '[10:33:30] Aggregating regional sales metrics...', '[10:33:35] Total revenue computed: $2.1M']);
        } else if (next >= 98 && activeStepIndex < 4) {
          setActiveStepIndex(4);
          setLogs((l) => [...l, '[10:33:55] Generated Cleaned_Sales_Data.xlsx and Regional_Summary.xlsx', '[10:34:00] Workflow completed with 100% rule validation!']);
        }
        return next;
      });
    }, 700);
    return () => clearInterval(timer);
  }, [isCancelled, activeStepIndex, onNavigate, onExecutionCompleted]);

  return (
    <div className="space-y-4 text-left">
      <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <PlayCircle className="w-4 h-4 animate-spin" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white tracking-tight">Sales Data Cleaning & Analysis</h1>
              <p className="text-[11px] text-zinc-400">Started 6 minutes ago • Estimated time: 2-3 minutes</p>
            </div>
          </div>
          <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-[11px] font-semibold text-cyan-400">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping inline-block" /> Running
          </span>
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px]"><span className="text-zinc-400">Progress</span><span className="font-bold text-amber-400 font-mono">{progress}%</span></div>
          <div className="w-full h-2.5 bg-[#14151a] rounded-full overflow-hidden border border-white/5">
            <div className="h-full bg-gradient-to-r from-amber-600 to-amber-400 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-6 glass-panel p-4 rounded-xl border border-white/5 space-y-2.5">
          <h2 className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider mb-1">Execution Steps</h2>
          <div className="space-y-2 relative pl-4 border-l border-white/10 ml-2">
            {steps.map((step, idx) => {
              const isCompleted = idx < activeStepIndex;
              const isCurrent = idx === activeStepIndex;
              return (
                <div key={step.id} className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] border border-white/5 relative">
                  <div className={`absolute -left-[21px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-bold ${
                    isCompleted ? 'bg-emerald-500 text-black' : isCurrent ? 'bg-cyan-400 text-black animate-pulse' : 'bg-zinc-700 text-zinc-400'
                  }`}>
                    {isCompleted ? '✓' : step.stepNumber}
                  </div>
                  <div className="text-left">
                    <h3 className={`text-xs font-semibold ${isCurrent ? 'text-cyan-300' : 'text-zinc-200'}`}>{step.title}</h3>
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                    isCompleted ? 'text-emerald-400 bg-emerald-500/10' : isCurrent ? 'text-cyan-400 bg-cyan-500/15 animate-pulse' : 'text-zinc-500'
                  }`}>
                    {isCompleted ? (idx === 0 ? 'Completed (1m 12s)' : 'Completed') : isCurrent ? 'Running... (11m 30s)' : 'Pending'}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="pt-2 flex justify-end">
            <button
              onClick={() => { setIsCancelled(true); alert('Run cancelled.'); }}
              className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20"
            >
              <XCircle className="w-3.5 h-3.5" /> Cancel Run
            </button>
          </div>
        </div>
        <div className="lg:col-span-6 glass-panel p-4 rounded-xl border border-white/5 space-y-2">
          <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
            <h2 className="text-[11px] font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-amber-400" /> Live Logs
            </h2>
            <span className="text-[10px] text-zinc-500">Live output</span>
          </div>
          <div className="bg-[#0b0c0f] border border-white/10 rounded-lg p-3 font-mono text-[11px] text-zinc-300 h-52 overflow-y-auto space-y-1 scanline-effect shadow-inner">
            {logs.map((log, i) => (
              <div key={i} className="leading-snug">
                <span className={log.includes('duplicate') ? 'text-amber-300' : log.includes('completed') ? 'text-emerald-400 font-bold' : 'text-zinc-300'}>
                  {log}
                </span>
              </div>
            ))}
            <div className="text-amber-400 cursor-blink">_</div>
          </div>
        </div>
      </div>
    </div>
  );
};
