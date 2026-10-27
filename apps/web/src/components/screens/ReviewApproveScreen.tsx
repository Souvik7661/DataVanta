import React, { useState } from 'react';
import type { ScreenView, WorkflowStepItem } from '../../types';
import {
  Cloud,
  Laptop,
  Play,
  Info,
  X,
  ShieldCheck,
} from 'lucide-react';

interface ReviewApproveScreenProps {
  onNavigate: (screen: ScreenView) => void;
  steps: WorkflowStepItem[];
  onStartExecution?: (mode: 'cloud' | 'local') => void;
}

export const ReviewApproveScreen: React.FC<ReviewApproveScreenProps> = ({
  onNavigate,
  steps,
  onStartExecution,
}) => {
  const [executionMode, setExecutionMode] = useState<'cloud' | 'local'>('cloud');
  const [notifyStarted, setNotifyStarted] = useState(true);
  const [notifyCompleted, setNotifyCompleted] = useState(true);
  const [notifyFailed, setNotifyFailed] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<WorkflowStepItem | null>(null);
  const handleApprove = () => {
    onStartExecution?.(executionMode);
    onNavigate('execution');
  };

  return (
    <div className="space-y-4 text-left">
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight">Workflow Review & Approve</h1>
        <p className="text-xs text-zinc-400 mt-0.5">Review the AI-generated workflow. You can edit any step before approval.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 glass-panel p-4 rounded-xl border border-white/5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">Workflow Steps</h2>
            <span className="text-[11px] text-zinc-400">5 steps to approve</span>
          </div>
          <div className="space-y-2">
            {steps.map((step) => (
              <div
                key={step.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/5"
              >
                <div className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-amber-500 text-black flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                    {step.stepNumber}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">{step.title}</h3>
                    <p className="text-[11px] text-zinc-400">{step.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => setSelectedDetail(step)}
                    className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-zinc-300 text-[11px] border border-white/5"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => onNavigate('builder')}
                    className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-amber-400 text-[11px] border border-white/5"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="p-2 rounded-lg bg-white/[0.02] border border-white/5 flex items-center justify-between text-[11px] text-zinc-400">
            <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Content Hash: <code className="text-amber-400 font-mono">SHA-256:7f8c92a10b42</code></span>
            <span className="text-[10px] text-zinc-500">Cryptographically Bound</span>
          </div>
        </div>
        <div className="lg:col-span-4 glass-panel p-4 rounded-xl border border-white/5 space-y-3.5">
          <h2 className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider">Execution Settings</h2>
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-400">Run on:</span>
            <div className="space-y-1.5">
              <label
                onClick={() => setExecutionMode('cloud')}
                className={`flex items-start gap-2 p-2 rounded-lg border cursor-pointer ${
                  executionMode === 'cloud' ? 'border-amber-500/50 bg-amber-500/10' : 'border-white/5 bg-white/[0.02]'
                }`}
              >
                <div className="w-3.5 h-3.5 rounded-full border border-amber-500 flex items-center justify-center mt-0.5">
                  {executionMode === 'cloud' && <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1"><Cloud className="w-3 h-3 text-amber-400" /> Cloud (recommended)</div>
                  <div className="text-[10px] text-zinc-400">Faster processing</div>
                </div>
              </label>
              <label
                onClick={() => setExecutionMode('local')}
                className={`flex items-start gap-2 p-2 rounded-lg border cursor-pointer ${
                  executionMode === 'local' ? 'border-amber-500/50 bg-amber-500/10' : 'border-white/5 bg-white/[0.02]'
                }`}
              >
                <div className="w-3.5 h-3.5 rounded-full border border-zinc-500 flex items-center justify-center mt-0.5">
                  {executionMode === 'local' && <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1"><Laptop className="w-3 h-3 text-cyan-400" /> Local (desktop app)</div>
                  <div className="text-[10px] text-zinc-400">Use your machine</div>
                </div>
              </label>
            </div>
          </div>
          <div className="space-y-1.5 pt-1 border-t border-white/5">
            <span className="text-xs font-medium text-zinc-400">Notifications:</span>
            <div className="space-y-1.5 text-xs text-zinc-300">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={notifyStarted} onChange={(e) => setNotifyStarted(e.target.checked)} className="rounded text-amber-500" />
                <span>Notify when started</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={notifyCompleted} onChange={(e) => setNotifyCompleted(e.target.checked)} className="rounded text-amber-500" />
                <span>Notify on completion</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={notifyFailed} onChange={(e) => setNotifyFailed(e.target.checked)} className="rounded text-amber-500" />
                <span>Notify on failure</span>
              </label>
            </div>
          </div>
          <button
            onClick={handleApprove}
            className="w-full py-2.5 rounded-xl font-bold text-xs btn-gold shadow-lg shadow-amber-500/25 flex items-center justify-center gap-1.5 mt-2"
          >
            <Play className="w-3.5 h-3.5 fill-black" />
            <span>Approve & Run Workflow</span>
          </button>
        </div>
      </div>
      {selectedDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="glass-panel-gold max-w-sm w-full p-4 rounded-xl border border-amber-500/40 space-y-2.5 text-left">
            <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5"><Info className="w-3.5 h-3.5 text-amber-400" /> Step Details: {selectedDetail.title}</h3>
              <button onClick={() => setSelectedDetail(null)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <p className="text-xs text-zinc-300">{selectedDetail.description}</p>
            <pre className="bg-[#121316] p-2.5 rounded-lg border border-white/10 font-mono text-[10px] text-zinc-300 overflow-x-auto">{JSON.stringify(selectedDetail.config, null, 2)}</pre>
            <div className="flex justify-end pt-1"><button onClick={() => setSelectedDetail(null)} className="px-3 py-1 rounded text-xs btn-gold">Close</button></div>
          </div>
        </div>
      )}
    </div>
  );
};
