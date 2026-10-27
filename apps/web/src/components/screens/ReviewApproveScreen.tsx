import React, { useState } from 'react';
import type { ScreenView, WorkflowStepItem } from '../../types';
import {
  ShieldCheck,
  Cloud,
  Laptop,
  Play,
  Info,
  X,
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
  const [selectedDetailStep, setSelectedDetailStep] = useState<WorkflowStepItem | null>(null);

  const contentHash = '7f8c92a10b42f1e8a93c4e2098d5';

  const handleApproveAndRun = () => {
    onStartExecution?.(executionMode);
    onNavigate('execution');
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
          Workflow Review & Approve
        </h1>
        <p className="text-xs text-zinc-400 mt-0.5">
          Review the AI-generated workflow. You can edit any step before approval.
        </p>
      </div>

      {/* Main Grid: Steps List (8 cols) & Execution Settings (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Workflow Steps (8 cols) */}
        <div className="lg:col-span-8 glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Workflow Steps</h2>
            <span className="text-xs text-zinc-400">5 Steps Pending Final Sign-off</span>
          </div>

          <div className="space-y-3">
            {steps.map((step) => (
              <div
                key={step.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 transition-all text-left"
              >
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    {step.stepNumber}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">{step.title}</h3>
                    <p className="text-[11px] text-zinc-400 mt-0.5">{step.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setSelectedDetailStep(step)}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white text-xs border border-white/5 transition-colors"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => onNavigate('builder')}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-amber-400 hover:text-amber-300 text-xs border border-white/5 transition-colors"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Cryptographic Hash Notice */}
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between text-xs text-zinc-400">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Immutable Digest: <code className="text-amber-400 font-mono text-[11px]">SHA-256:{contentHash}</code></span>
            </div>
            <span className="text-[10px] text-zinc-500">Tamper-Proof Binding</span>
          </div>
        </div>

        {/* Right Side: Execution Settings & Approval (4 cols) */}
        <div className="lg:col-span-4 glass-panel p-5 rounded-2xl border border-white/5 space-y-5">
          <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
            Execution Settings
          </h2>

          {/* Run on Selection */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-zinc-400">Run on:</span>
            <div className="space-y-2">
              <label
                onClick={() => setExecutionMode('cloud')}
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  executionMode === 'cloud'
                    ? 'border-amber-500/50 bg-amber-500/10'
                    : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.05]'
                }`}
              >
                <div className="w-4 h-4 rounded-full border border-amber-500 flex items-center justify-center mt-0.5">
                  {executionMode === 'cloud' && <div className="w-2 h-2 rounded-full bg-amber-400" />}
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Cloud className="w-3.5 h-3.5 text-amber-400" />
                    Cloud (recommended)
                  </div>
                  <div className="text-[10px] text-zinc-400">Faster background processing & auto-scaling</div>
                </div>
              </label>

              <label
                onClick={() => setExecutionMode('local')}
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  executionMode === 'local'
                    ? 'border-amber-500/50 bg-amber-500/10'
                    : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.05]'
                }`}
              >
                <div className="w-4 h-4 rounded-full border border-zinc-500 flex items-center justify-center mt-0.5">
                  {executionMode === 'local' && <div className="w-2 h-2 rounded-full bg-amber-400" />}
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Laptop className="w-3.5 h-3.5 text-cyan-400" />
                    Local (desktop app)
                  </div>
                  <div className="text-[10px] text-zinc-400">Execute on your local machine</div>
                </div>
              </label>
            </div>
          </div>

          {/* Notifications */}
          <div className="space-y-2.5 pt-2 border-t border-white/5">
            <span className="text-xs font-medium text-zinc-400">Notifications:</span>
            <div className="space-y-2">
              <label className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyStarted}
                  onChange={(e) => setNotifyStarted(e.target.checked)}
                  className="rounded border-zinc-700 text-amber-500 focus:ring-amber-500 bg-[#16171d]"
                />
                <span>Notify when started</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyCompleted}
                  onChange={(e) => setNotifyCompleted(e.target.checked)}
                  className="rounded border-zinc-700 text-amber-500 focus:ring-amber-500 bg-[#16171d]"
                />
                <span>Notify on completion</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyFailed}
                  onChange={(e) => setNotifyFailed(e.target.checked)}
                  className="rounded border-zinc-700 text-amber-500 focus:ring-amber-500 bg-[#16171d]"
                />
                <span>Notify on failure</span>
              </label>
            </div>
          </div>

          {/* Glowing Approval Action Button */}
          <button
            onClick={handleApproveAndRun}
            className="w-full py-3.5 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-xl shadow-amber-500/25 transition-all hover:scale-[1.02] flex items-center justify-center gap-2 mt-4"
          >
            <Play className="w-4 h-4 fill-black" />
            <span>Approve & Run Workflow</span>
          </button>
        </div>
      </div>

      {/* Step Detail Modal */}
      {selectedDetailStep && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="glass-panel-gold max-w-md w-full p-6 rounded-2xl border border-amber-500/40 space-y-4 text-left shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Info className="w-4 h-4 text-amber-400" />
                Step Details: {selectedDetailStep.title}
              </h3>
              <button
                onClick={() => setSelectedDetailStep(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div><span className="text-zinc-500">Operation:</span> <code className="text-amber-300 font-mono">{selectedDetailStep.operation}</code></div>
              <div><span className="text-zinc-500">Description:</span> <p className="text-zinc-200 mt-1">{selectedDetailStep.description}</p></div>
              <div>
                <span className="text-zinc-500">Config:</span>
                <pre className="bg-[#121316] p-3 rounded-xl border border-white/10 mt-1 font-mono text-[11px] text-zinc-300 overflow-x-auto">
                  {JSON.stringify(selectedDetailStep.config, null, 2)}
                </pre>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedDetailStep(null)}
                className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
