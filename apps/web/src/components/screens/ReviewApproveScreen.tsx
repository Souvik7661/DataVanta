import React, { useState } from 'react';
import type { ScreenView, WorkflowStepItem } from '../../types';
import {
  Cloud,
  Laptop,
  Play,
  Info,
  X,
  ShieldCheck,
  Lock,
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
        <p className="text-xs text-zinc-400 mt-0.5">Review the AI-generated workflow. You can inspect parameters and security rules before approval.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 glass-panel p-4 rounded-xl border border-white/5 space-y-3">
          <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">Workflow Steps</h2>
            <span className="text-[11px] text-zinc-400">{steps.length} steps configured</span>
          </div>
          <div className="space-y-2">
            {steps.map((step) => (
              <div
                key={step.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 transition-colors"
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
                    className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[10px] font-medium text-zinc-300 border border-white/10"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="pt-2 flex items-center justify-between text-[11px] text-zinc-400 border-t border-white/5">
            <span className="flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" /> Deterministic Execution Verified
            </span>
            <span className="font-mono text-[10px] text-zinc-500 flex items-center gap-1">
              <Lock className="w-3 h-3 text-amber-400" /> SHA-256 Digest Bound
            </span>
          </div>
        </div>
        <div className="lg:col-span-4 space-y-4">
          <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-3">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">Execution Settings</h2>
            <div className="space-y-2">
              <label
                onClick={() => setExecutionMode('cloud')}
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  executionMode === 'cloud' ? 'bg-amber-500/10 border-amber-500/50' : 'bg-white/[0.02] border-white/5'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Cloud className="w-4 h-4 text-amber-400" />
                  <div className="text-left">
                    <div className="text-xs font-semibold text-white">Cloud Runner</div>
                    <div className="text-[10px] text-zinc-400">Isolated background worker</div>
                  </div>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold uppercase">
                  Recommended
                </span>
              </label>
              <label
                onClick={() => setExecutionMode('local')}
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  executionMode === 'local' ? 'bg-amber-500/10 border-amber-500/50' : 'bg-white/[0.02] border-white/5'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Laptop className="w-4 h-4 text-zinc-400" />
                  <div className="text-left">
                    <div className="text-xs font-semibold text-white">Local Node</div>
                    <div className="text-[10px] text-zinc-400">Browser container sandbox</div>
                  </div>
                </div>
              </label>
            </div>
            <div className="space-y-1.5 pt-2 border-t border-white/5">
              <label className="text-[10px] uppercase font-semibold text-zinc-400 block mb-1">Notifications</label>
              <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyStarted}
                  onChange={(e) => setNotifyStarted(e.target.checked)}
                  className="rounded border-zinc-700 text-amber-500 focus:ring-0 bg-transparent"
                />
                <span>Notify when started</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyCompleted}
                  onChange={(e) => setNotifyCompleted(e.target.checked)}
                  className="rounded border-zinc-700 text-amber-500 focus:ring-0 bg-transparent"
                />
                <span>Notify on completion</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyFailed}
                  onChange={(e) => setNotifyFailed(e.target.checked)}
                  className="rounded border-zinc-700 text-amber-500 focus:ring-0 bg-transparent"
                />
                <span>Notify on failure</span>
              </label>
            </div>
            <button
              onClick={handleApprove}
              className="w-full mt-2 py-2.5 rounded-xl font-bold text-xs btn-gold shadow-lg shadow-amber-500/25 flex items-center justify-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-black" />
              <span>Approve & Run Workflow</span>
            </button>
          </div>
        </div>
      </div>
      {selectedDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="glass-panel-gold max-w-md w-full p-5 rounded-2xl border border-amber-500/40 text-left space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Info className="w-3.5 h-3.5 text-amber-400" />
                <span>Step {selectedDetail.stepNumber}: {selectedDetail.title}</span>
              </div>
              <button onClick={() => setSelectedDetail(null)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="text-zinc-300">{selectedDetail.description}</div>
              <div className="p-2 rounded bg-black/40 border border-white/5 font-mono text-[10px] text-amber-300">
                Operation: {selectedDetail.operation}<br />
                Config: {JSON.stringify(selectedDetail.config, null, 2)}
              </div>
            </div>
            <div className="flex justify-end pt-2 border-t border-white/10">
              <button onClick={() => setSelectedDetail(null)} className="px-3.5 py-1.5 rounded-lg text-xs font-semibold btn-gold">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
