import React, { useState } from 'react';
import type { ScreenView, WorkflowStepItem } from '../../types';
import {
  Send,
  Edit3,
  Cpu,
  ArrowRight,
  Bookmark,
  X,
  Sliders,
} from 'lucide-react';

interface WorkflowBuilderScreenProps {
  onNavigate: (screen: ScreenView) => void;
  onStepsUpdated?: (steps: WorkflowStepItem[]) => void;
}

export const WorkflowBuilderScreen: React.FC<WorkflowBuilderScreenProps> = ({
  onNavigate,
  onStepsUpdated,
}) => {
  const [prompt, setPrompt] = useState(
    'Clean this sales data, standardize dates, remove duplicates, normalize customer names and create a summary report by region.'
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [editingStep, setEditingStep] = useState<WorkflowStepItem | null>(null);
  const initialSteps: WorkflowStepItem[] = [
    { id: 'step-1', stepNumber: 1, title: 'Inspect Dataset', description: 'Analyze structure and data quality.', statusBadge: 'Dataset profile complete', operation: 'inspect_dataset', config: { sample_size: 1000 } },
    { id: 'step-2', stepNumber: 2, title: 'Clean Data', description: 'Remove duplicates, handle missing values, standardize formats.', statusBadge: '3 data quality issues found', operation: 'remove_duplicates', config: { key_columns: ['Order ID'] } },
    { id: 'step-3', stepNumber: 3, title: 'Transform Data', description: 'Normalize customer names, parse dates, fix data types.', statusBadge: '5 transformations will be applied', operation: 'parse_date', config: { column: 'Order Date' } },
    { id: 'step-4', stepNumber: 4, title: 'Aggregate & Analyze', description: 'Create regional summary and key metrics.', statusBadge: 'Generate summary by region', operation: 'aggregate', config: { group_by: ['Region'] } },
    { id: 'step-5', stepNumber: 5, title: 'Export Results', description: 'Generate Excel file and insights report.', statusBadge: 'Download Excel + Report', operation: 'export_dataset', config: { format: 'xlsx' } },
  ];
  const [steps, setSteps] = useState<WorkflowStepItem[]>(initialSteps);
  const examplePrompts = [
    'Clean and analyze sales data',
    'Merge multiple Excel files',
    'Create a Power BI dashboard',
    'Find and remove duplicates',
  ];
  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      onStepsUpdated?.(steps);
    }, 600);
  };
  const handleSaveStep = () => {
    if (!editingStep) return;
    const updated = steps.map((s) => (s.id === editingStep.id ? editingStep : s));
    setSteps(updated);
    onStepsUpdated?.(updated);
    setEditingStep(null);
  };

  return (
    <div className="space-y-4 text-left">
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight">AI Workflow Builder</h1>
        <p className="text-xs text-zinc-400 mt-0.5">Describe what you want to do with your data. Our AI will create a step-by-step workflow for you.</p>
      </div>
      <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-3">
        <div className="relative">
          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full bg-[#131418] border border-white/10 rounded-xl p-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500/60 resize-none pr-12 font-sans"
          />
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="absolute right-2.5 bottom-3 p-2 rounded-lg btn-gold shadow-md"
            title="Generate"
          >
            {isGenerating ? <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="text-zinc-500">Try an example:</span>
          {examplePrompts.map((ex, idx) => (
            <button
              key={idx}
              onClick={() => { setPrompt(ex); handleGenerate(); }}
              className="px-2.5 py-0.5 rounded-full bg-white/[0.03] hover:bg-white/[0.08] text-zinc-300 hover:text-amber-300 border border-white/5"
            >
              • {ex}
            </button>
          ))}
        </div>
      </div>
      <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-amber-400" /> AI Generated Workflow Plan
          </h2>
          <span className="text-[11px] text-zinc-400">5 Registered Operations</span>
        </div>
        <div className="space-y-2.5 relative pl-4 border-l border-amber-500/30 ml-2">
          {steps.map((step) => (
            <div
              key={step.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 group relative"
            >
              <div className="absolute -left-[23px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-amber-500 text-black flex items-center justify-center text-[10px] font-bold">
                {step.stepNumber}
              </div>
              <div>
                <h3 className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">{step.title}</h3>
                <p className="text-[11px] text-zinc-400 mt-0.5">{step.description}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setEditingStep(step)}
                  className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-zinc-300 text-[11px] border border-white/5"
                >
                  <Edit3 className="w-3 h-3 text-amber-400" /> Edit
                </button>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                  ✓ {step.statusBadge}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/5">
          <button
            onClick={() => alert('Workflow saved to workspace.')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-300 bg-white/5 hover:bg-white/10 border border-white/10"
          >
            <Bookmark className="w-3 h-3" /> Save Workflow
          </button>
          <button
            onClick={() => { onStepsUpdated?.(steps); onNavigate('approve'); }}
            className="flex items-center gap-1 px-4 py-1.5 rounded-lg text-xs font-semibold btn-gold shadow-md"
          >
            <span>Proceed to Review</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      {editingStep && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="glass-panel-gold max-w-md w-full p-4 rounded-xl border border-amber-500/40 space-y-3 text-left">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-amber-400" /> Edit Step {editingStep.stepNumber}: {editingStep.title}
              </h3>
              <button onClick={() => setEditingStep(null)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-2">
              <div>
                <label className="block text-[11px] text-zinc-300 mb-0.5">Title</label>
                <input
                  type="text"
                  value={editingStep.title}
                  onChange={(e) => setEditingStep({ ...editingStep, title: e.target.value })}
                  className="w-full bg-[#131418] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-300 mb-0.5">Description</label>
                <input
                  type="text"
                  value={editingStep.description}
                  onChange={(e) => setEditingStep({ ...editingStep, description: e.target.value })}
                  className="w-full bg-[#131418] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
              <button onClick={() => setEditingStep(null)} className="px-3 py-1 rounded text-xs text-zinc-400 hover:text-white">Cancel</button>
              <button onClick={handleSaveStep} className="px-3 py-1 rounded text-xs font-semibold btn-gold">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
