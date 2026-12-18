import React, { useState, useEffect, useRef } from 'react';
import type { ScreenView, WorkflowStepItem, JobExecutionResult } from '../../types';
import { apiClient } from '../../api/client';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { PlayCircle, Terminal, XCircle, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import { NeoButton } from '../NeoButton';
import { EmptyStateCard } from '../ui/EmptyStateCard';
import { AlertBanner } from '../ui/AlertBanner';

interface ExecutionProgressScreenProps {
  onNavigate: (screen: ScreenView) => void;
  steps: WorkflowStepItem[];
  workflowId?: string | null;
  fileId?: string | null;
  filename?: string | null;
  onExecutionCompleted?: (result?: JobExecutionResult) => void;
}

export const ExecutionProgressScreen: React.FC<ExecutionProgressScreenProps> = ({
  onNavigate,
  steps,
  workflowId = null,
  fileId = null,
  filename = null,
  onExecutionCompleted,
}) => {
  const [progress, setProgress] = useState(12);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [isCancelled, setIsCancelled] = useState(false);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>(() => [
    `[${new Date().toLocaleTimeString()}] Initializing deterministic execution worker...`,
    `[${new Date().toLocaleTimeString()}] Target Dataset: ${filename || 'Unassigned'}`,
  ]);
  const hasDispatchedRef = useRef(false);

  const displaySteps = steps;
  const targetFileRef = fileId || filename;
  const missingContextError =
    displaySteps.length > 0 && (!workflowId || !targetFileRef)
      ? 'Missing dataset or workflow ID. Please upload a file and synthesize a workflow first.'
      : null;
  const errorMsg = runtimeError || missingContextError;

  useEffect(() => {
    if (isCancelled || displaySteps.length === 0 || hasDispatchedRef.current) return;
    if (!workflowId || !targetFileRef) return;
    hasDispatchedRef.current = true;

    let cancelled = false;
    const progressTicker = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev;
        const next = prev + 16;
        const stepIdx = Math.min(
          Math.floor((next / 100) * displaySteps.length),
          Math.max(displaySteps.length - 1, 0)
        );
        setActiveStepIndex(stepIdx);
        return next;
      });
    }, 300);

    apiClient
      .createJob(workflowId, targetFileRef, displaySteps)
      .then((jobResult) => {
        if (cancelled) return;
        clearInterval(progressTicker);

        if (jobResult.logs && jobResult.logs.length > 0) {
          setLogs(jobResult.logs);
        }
        setActiveStepIndex(displaySteps.length - 1);
        setProgress(100);

        confetti({
          particleCount: 75,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#EF4444', '#F59E0B', '#10B981', '#06B6D4'],
        });

        onExecutionCompleted?.(jobResult);
        setTimeout(() => {
          if (!cancelled) onNavigate('results');
        }, 1000);
      })
      .catch((err: any) => {
        if (cancelled) return;
        clearInterval(progressTicker);
        setRuntimeError(err?.message || 'Execution failed on backend runner.');
        setLogs((prev) => [
          ...prev,
          `[${new Date().toLocaleTimeString()}] ERROR: ${err?.message || 'Job failed.'}`,
        ]);
      });

    return () => {
      cancelled = true;
      clearInterval(progressTicker);
    };
  }, [isCancelled, displaySteps, workflowId, targetFileRef, onNavigate, onExecutionCompleted]);

  if (displaySteps.length === 0) {
    return (
      <EmptyStateCard
        icon={PlayCircle}
        title="No Execution In Progress"
        description="Please configure and approve a workflow before starting execution."
        actionLabel="Open Workflow Builder"
        onAction={() => onNavigate('builder')}
      />
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 text-left font-sans">
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight">Execution Progress</h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Real-time telemetry and audit stream from deterministic Python execution worker.
        </p>
      </div>

      {errorMsg && (
        <AlertBanner
          variant="error"
          message={errorMsg}
          action={
            <NeoButton variant="secondary" onClick={() => onNavigate('builder')} className="px-4 py-1.5 text-xs">
              Back to Builder
            </NeoButton>
          }
        />
      )}

      {/* Main Execution Card */}
      <div className="bg-[#0E1019] p-7 rounded-[32px] border border-slate-800/80 shadow-[0_0_30px_rgba(0,0,0,0.6)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-950/60 text-red-400 border border-red-500/40 flex items-center justify-center shadow-sm">
              <PlayCircle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white">Deterministic Data Automation Runner</h2>
              <p className="text-xs text-slate-400">
                Target File: <strong className="text-slate-200">{filename || fileId}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {progress >= 100 ? (
              <NeoButton variant="primary" onClick={() => onNavigate('results')} className="px-4 py-2 text-xs">
                <span>View Cleaned Results</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </NeoButton>
            ) : (
              <NeoButton
                variant="secondary"
                onClick={() => setIsCancelled(true)}
                disabled={progress >= 100 || !!errorMsg}
                className="px-4 py-2 text-xs"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Cancel Run</span>
              </NeoButton>
            )}
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-bold">
            <span className="text-slate-300">Pipeline Completion</span>
            <span className="text-red-400 font-black text-sm">{progress}%</span>
          </div>
          <div className="w-full bg-[#131624] border border-slate-800 h-3 rounded-full overflow-hidden p-0.5">
            <motion.div
              className="h-full bg-gradient-to-r from-red-600 via-amber-500 to-rose-500 rounded-full shadow-[0_0_10px_#EF4444]"
              initial={{ width: '0%' }}
              animate={{ width: `${progress}%` }}
              transition={{ ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Step Progress Checklist */}
        <div className="space-y-2.5">
          {displaySteps.map((step, idx) => {
            const isCompleted = idx < activeStepIndex || progress === 100;
            const isCurrent = idx === activeStepIndex && progress < 100 && !errorMsg;
            return (
              <div
                key={step.id}
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                  isCompleted
                    ? 'bg-emerald-950/30 border-emerald-500/40'
                    : isCurrent
                      ? 'bg-red-950/40 border-red-500/60 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                      : 'bg-[#131624] border-slate-800 opacity-60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                      isCompleted
                        ? 'bg-emerald-500 text-slate-950'
                        : isCurrent
                          ? 'bg-red-600 text-white shadow-[0_0_8px_#EF4444]'
                          : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : step.stepNumber}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">{step.title}</h3>
                    <p className="text-[11px] text-slate-400">{step.description}</p>
                  </div>
                </div>

                <div>
                  {isCurrent && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-950/60 border border-red-500/40 text-red-300 text-[11px] font-bold">
                      <Loader2 className="w-3 h-3 animate-spin text-red-400" />
                      Running
                    </span>
                  )}
                  {isCompleted && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold">
                      Completed
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Terminal Live Audit Logs */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-red-400" /> Real-Time Execution Audit Stream
            </span>
          </div>
          <div className="bg-[#07080E] p-4 rounded-2xl border border-slate-800 font-mono text-xs text-red-300/90 max-h-48 overflow-y-auto space-y-1 shadow-inner">
            {logs.map((log, idx) => (
              <div key={idx} className="leading-relaxed">
                <span className="text-slate-500">{log.slice(0, 10)}</span>
                <span className="text-slate-200">{log.slice(10)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
