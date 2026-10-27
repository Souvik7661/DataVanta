import React, { useState, useEffect } from 'react';
import type { ScreenView, WorkflowStepItem } from '../../types';
import confetti from 'canvas-confetti';
import {
  PlayCircle,
  Terminal,
  XCircle,
} from 'lucide-react';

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
    '[10:32:01] Starting data cleaning & pipeline validation...',
    '[10:32:04] Found 12,450 rows and 18 columns in Sales_March.xlsx',
    '[10:32:10] Checking for duplicates across primary keys...',
    '[10:32:11] Found 234 duplicate rows in customer invoices',
    '[10:32:41] Removing duplicate rows and trimming whitespace...',
  ]);

  // Live simulation of execution progress
  useEffect(() => {
    if (isCancelled) return;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          // Trigger celebratory confetti burst!
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#f59e0b', '#d97706', '#fbbf24', '#ffffff'],
          });
          onExecutionCompleted?.();
          setTimeout(() => {
            onNavigate('results');
          }, 1200);
          return 100;
        }

        const next = prev + 5;
        if (next >= 75 && activeStepIndex < 2) {
          setActiveStepIndex(2);
          setLogs((l) => [
            ...l,
            `[10:33:05] Standardizing dates to ISO-8601 (%Y-%m-%d)...`,
            `[10:33:12] Normalized customer names to Title Case...`,
          ]);
        } else if (next >= 88 && activeStepIndex < 3) {
          setActiveStepIndex(3);
          setLogs((l) => [
            ...l,
            `[10:33:30] Aggregating regional sales metrics across 5 regions...`,
            `[10:33:35] Total sample revenue computed: $2.1M`,
          ]);
        } else if (next >= 98 && activeStepIndex < 4) {
          setActiveStepIndex(4);
          setLogs((l) => [
            ...l,
            `[10:33:48] Neutralizing spreadsheet formula injections...`,
            `[10:33:55] Generated Cleaned_Sales_Data.xlsx and Regional_Summary.xlsx`,
            `[10:34:00] Workflow execution finished with 100% rule validation!`,
          ]);
        }
        return next;
      });
    }, 800);

    return () => clearInterval(timer);
  }, [isCancelled, activeStepIndex, onNavigate, onExecutionCompleted]);

  return (
    <div className="space-y-6 text-left">
      {/* Header Banner */}
      <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
              <PlayCircle className="w-5 h-5 animate-spin" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white tracking-tight">
                Sales Data Cleaning & Analysis
              </h1>
              <p className="text-xs text-zinc-400">
                Started just now • Estimated time: 2-3 minutes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-xs font-semibold text-cyan-400">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping inline-block" />
              Running
            </span>
          </div>
        </div>

        {/* Big Animated Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-400">Progress</span>
            <span className="font-bold text-amber-400 font-mono">{progress}%</span>
          </div>
          <div className="w-full h-3 bg-[#16171d] rounded-full overflow-hidden border border-white/5 p-0.5">
            <div
              className="h-full bg-gradient-to-r from-amber-600 via-amber-500 to-amber-400 rounded-full transition-all duration-500 relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-white/20 animate-pulse" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Steps Status (6 cols) & Live Logs Console (6 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Step Progress Tracker (6 cols) */}
        <div className="lg:col-span-6 glass-panel p-5 rounded-2xl border border-white/5 space-y-3">
          <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
            Execution Steps
          </h2>

          <div className="space-y-2.5">
            {steps.map((step, idx) => {
              const isCompleted = idx < activeStepIndex;
              const isCurrent = idx === activeStepIndex;

              return (
                <div
                  key={step.id}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                    isCurrent
                      ? 'bg-amber-500/10 border-amber-500/40 shadow-sm'
                      : isCompleted
                      ? 'bg-white/[0.02] border-white/5'
                      : 'bg-white/[0.01] border-white/5 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        isCompleted
                          ? 'bg-emerald-500 text-black'
                          : isCurrent
                          ? 'bg-amber-500 text-black animate-pulse'
                          : 'bg-white/10 text-zinc-400'
                      }`}
                    >
                      {isCompleted ? '✓' : step.stepNumber}
                    </div>
                    <div>
                      <h3 className={`text-xs font-bold ${isCurrent ? 'text-amber-300' : 'text-zinc-200'}`}>
                        {step.title}
                      </h3>
                      <p className="text-[10px] text-zinc-400">{step.description}</p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-medium px-2.5 py-0.5 rounded-full ${
                      isCompleted
                        ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                        : isCurrent
                        ? 'text-amber-400 bg-amber-500/15 border border-amber-500/30 animate-pulse'
                        : 'text-zinc-500'
                    }`}
                  >
                    {isCompleted ? 'Completed' : isCurrent ? 'Running...' : 'Pending'}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-3 flex justify-end">
            <button
              onClick={() => {
                setIsCancelled(true);
                alert('Job execution safely paused/cancelled.');
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-colors"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Cancel Run</span>
            </button>
          </div>
        </div>

        {/* Live Logs Terminal (6 cols) */}
        <div className="lg:col-span-6 glass-panel p-5 rounded-2xl border border-white/5 space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-amber-400" />
              <h2 className="text-xs font-bold text-white uppercase tracking-wider">
                Live Audit Logs
              </h2>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-zinc-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block mr-1" />
              Streaming stdout
            </div>
          </div>

          {/* Terminal Box */}
          <div className="bg-[#0b0c0f] border border-white/10 rounded-xl p-4 font-mono text-[11px] text-zinc-300 h-64 overflow-y-auto space-y-1.5 scanline-effect shadow-inner">
            {logs.map((log, i) => (
              <div key={i} className="leading-relaxed flex items-start gap-2">
                <span className="text-zinc-600 select-none">&gt;</span>
                <span className={log.includes('duplicate') ? 'text-amber-300' : log.includes('finished') ? 'text-emerald-400 font-bold' : 'text-zinc-300'}>
                  {log}
                </span>
              </div>
            ))}
            <div className="text-amber-400/80 terminal-cursor">_</div>
          </div>
        </div>
      </div>
    </div>
  );
};
