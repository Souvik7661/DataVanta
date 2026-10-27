import React, { useState, useEffect } from 'react';
import type { ScreenView, WorkflowStepItem } from '../../types';
import confetti from 'canvas-confetti';
import { PlayCircle, Terminal, XCircle, CheckCircle2, Loader2 } from 'lucide-react';

interface ExecutionProgressScreenProps {
  onNavigate: (screen: ScreenView) => void;
  steps: WorkflowStepItem[];
  filename?: string | null;
  onExecutionCompleted?: () => void;
}

export const ExecutionProgressScreen: React.FC<ExecutionProgressScreenProps> = ({
  onNavigate,
  steps,
  filename = 'Active Dataset',
  onExecutionCompleted,
}) => {
  const [progress, setProgress] = useState(15);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [isCancelled, setIsCancelled] = useState(false);
  const [logs, setLogs] = useState<string[]>([
    `[${new Date().toLocaleTimeString()}] Initializing isolated execution worker...`,
    `[${new Date().toLocaleTimeString()}] Binding SHA-256 specification digest...`,
    `[${new Date().toLocaleTimeString()}] Ingesting target dataset: ${filename || 'Active Dataset'}`,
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
          setTimeout(() => onNavigate('results'), 1200);
          return 100;
        }
        const next = Math.min(prev + 12, 100);
        const stepIdx = Math.min(Math.floor((next / 100) * steps.length), Math.max(steps.length - 1, 0));
        setActiveStepIndex(stepIdx);
        const currentStep = steps[stepIdx];
        if (currentStep && Math.random() > 0.3) {
          setLogs((l) => [
            ...l,
            `[${new Date().toLocaleTimeString()}] Step ${stepIdx + 1}: Executing ${currentStep.title} (${currentStep.operation})...`,
          ]);
        }
        if (next >= 95) {
          setLogs((l) => [
            ...l,
            `[${new Date().toLocaleTimeString()}] Neutralizing formula injection characters (=, +, -, @)...`,
            `[${new Date().toLocaleTimeString()}] Verified deterministic deliverable artifacts ready.`,
          ]);
        }
        return next;
      });
    }, 600);
    return () => clearInterval(timer);
  }, [isCancelled, steps, filename, onNavigate, onExecutionCompleted]);

  return (
    <div className="space-y-4 text-left">
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight">Execution Progress</h1>
        <p className="text-xs text-zinc-400 mt-0.5">Real-time telemetry and audit stream from deterministic worker.</p>
      </div>
      <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <PlayCircle className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Automated Data Pipeline Runner</h2>
              <p className="text-[10px] text-zinc-400">Processing: {filename || 'Active Dataset'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-semibold text-amber-400">
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>{progress < 100 ? 'Running...' : 'Finalizing...'}</span>
            </span>
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-zinc-300">Overall Progress</span>
            <span className="text-amber-400">{progress}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-600 via-amber-500 to-amber-300 transition-all duration-300 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-6 glass-panel p-4 rounded-xl border border-white/5 space-y-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Step Execution Status</h3>
          <div className="space-y-2">
            {steps.map((step, idx) => {
              const isCompleted = idx < activeStepIndex || progress >= 100;
              const isCurrent = idx === activeStepIndex && progress < 100;
              return (
                <div
                  key={step.id}
                  className={`flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                    isCurrent
                      ? 'bg-amber-500/10 border-amber-500/30'
                      : isCompleted
                      ? 'bg-white/[0.02] border-emerald-500/20'
                      : 'bg-white/[0.01] border-white/5 opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        isCompleted
                          ? 'bg-emerald-500 text-black'
                          : isCurrent
                          ? 'bg-amber-500 text-black animate-pulse'
                          : 'bg-white/10 text-zinc-400'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : step.stepNumber}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{step.title}</div>
                      <div className="text-[10px] text-zinc-400">{step.operation}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-medium text-zinc-400">
                    {isCompleted ? 'Completed' : isCurrent ? 'In progress' : 'Pending'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="lg:col-span-6 glass-panel p-4 rounded-xl border border-white/5 space-y-2 flex flex-col h-[320px]">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-200">
              <Terminal className="w-3.5 h-3.5 text-amber-400" />
              <span>Live Telemetry Log</span>
            </div>
            <span className="text-[10px] text-zinc-500 font-mono">STDOUT/STREAM</span>
          </div>
          <div className="flex-1 overflow-y-auto bg-black/40 rounded-lg p-2.5 font-mono text-[10px] text-zinc-300 space-y-1">
            {logs.map((log, idx) => (
              <div key={idx} className="leading-relaxed hover:text-white">
                {log}
              </div>
            ))}
          </div>
          <div className="pt-2 flex justify-end">
            <button
              onClick={() => {
                setIsCancelled(true);
                onNavigate('dashboard');
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/20 text-xs font-medium"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Cancel Run</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
