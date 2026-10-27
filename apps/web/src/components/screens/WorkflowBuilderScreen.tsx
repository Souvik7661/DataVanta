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
    {
      id: 'step-1',
      stepNumber: 1,
      title: 'Inspect Dataset',
      description: 'Analyze structure and data quality metrics.',
      statusBadge: 'Dataset profile complete',
      operation: 'inspect_dataset',
      config: { sample_size: 1000, detect_anomalies: true },
    },
    {
      id: 'step-2',
      stepNumber: 2,
      title: 'Clean Data',
      description: 'Remove duplicates, handle missing values, standardize formats.',
      statusBadge: '3 data quality issues found',
      operation: 'remove_duplicates',
      config: { key_columns: ['Order ID'], keep: 'first', strip_non_printable: true },
    },
    {
      id: 'step-3',
      stepNumber: 3,
      title: 'Transform Data',
      description: 'Normalize customer names, parse dates, fix data types.',
      statusBadge: '5 transformations will be applied',
      operation: 'parse_date',
      config: { column: 'Order Date', target_format: '%Y-%m-%d', name_casing: 'titlecase' },
    },
    {
      id: 'step-4',
      stepNumber: 4,
      title: 'Aggregate & Analyze',
      description: 'Create regional summary and key performance metrics.',
      statusBadge: 'Generate summary by region',
      operation: 'aggregate',
      config: { group_by: ['Region'], metrics: ['sum(Sales Amount)', 'mean(Sales Amount)'] },
    },
    {
      id: 'step-5',
      stepNumber: 5,
      title: 'Export Results',
      description: 'Generate Excel file and insights report with formula guards.',
      statusBadge: 'Download Excel + Report',
      operation: 'export_dataset',
      config: { format: 'xlsx', sanitize_formulas: true, include_pdf: true },
    },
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
    }, 800);
  };

  const handleSaveStepEdit = () => {
    if (!editingStep) return;
    setSteps(steps.map((s) => (s.id === editingStep.id ? editingStep : s)));
    onStepsUpdated?.(steps);
    setEditingStep(null);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
          AI Workflow Builder
        </h1>
        <p className="text-xs text-zinc-400 mt-0.5">
          Describe what you want to do with your data. Our AI will create a step-by-step workflow for you.
        </p>
      </div>

      {/* Main Grid: Prompt Input & Example Pills */}
      <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
        <div className="relative">
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your data cleaning or automation goal in plain English..."
            className="w-full bg-[#14151a] border border-white/10 rounded-2xl p-4 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500/60 transition-colors resize-none pr-14"
          />
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="absolute right-3 bottom-4 p-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-lg shadow-amber-500/20 transition-all hover:scale-105 disabled:opacity-50"
            title="Generate Workflow"
          >
            {isGenerating ? (
              <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Example Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-zinc-500">Try an example:</span>
          {examplePrompts.map((ex, idx) => (
            <button
              key={idx}
              onClick={() => {
                setPrompt(ex);
                handleGenerate();
              }}
              className="text-[11px] px-3 py-1 rounded-full bg-white/[0.03] hover:bg-white/[0.08] text-zinc-300 hover:text-amber-300 border border-white/5 transition-colors"
            >
              • {ex}
            </button>
          ))}
        </div>
      </div>

      {/* AI Generated Workflow Plan List */}
      <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-amber-400" />
            AI Generated Workflow Plan
          </h2>
          <span className="text-xs text-zinc-400">
            5 Deterministic Steps • Schema Validated
          </span>
        </div>

        {/* Step Cards */}
        <div className="space-y-3">
          {steps.map((step) => (
            <div
              key={step.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-amber-500/30 transition-all text-left group"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-7 h-7 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  {step.stepNumber}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors flex items-center gap-2">
                    {step.title}
                  </h3>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    {step.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                  ✓ {step.statusBadge}
                </span>

                <button
                  onClick={() => setEditingStep(step)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white text-xs border border-white/5 transition-colors"
                >
                  <Edit3 className="w-3 h-3 text-amber-400" />
                  <span>Edit</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-white/5">
          <button
            onClick={() => alert('Workflow configuration saved to workspace.')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-zinc-300 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Save Workflow</span>
          </button>

          <button
            onClick={() => {
              onStepsUpdated?.(steps);
              onNavigate('approve');
            }}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-lg shadow-amber-500/25 transition-all hover:scale-105"
          >
            <span>Proceed to Review</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Edit Step Modal */}
      {editingStep && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="glass-panel-gold max-w-lg w-full p-6 rounded-2xl border border-amber-500/50 space-y-4 text-left shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold text-white">
                  Edit Step {editingStep.stepNumber}: {editingStep.title}
                </h3>
              </div>
              <button
                onClick={() => setEditingStep(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Step Title</label>
                <input
                  type="text"
                  value={editingStep.title}
                  onChange={(e) => setEditingStep({ ...editingStep, title: e.target.value })}
                  className="w-full bg-[#16171d] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Description</label>
                <input
                  type="text"
                  value={editingStep.description}
                  onChange={(e) => setEditingStep({ ...editingStep, description: e.target.value })}
                  className="w-full bg-[#16171d] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Status Badge Text</label>
                <input
                  type="text"
                  value={editingStep.statusBadge}
                  onChange={(e) => setEditingStep({ ...editingStep, statusBadge: e.target.value })}
                  className="w-full bg-[#16171d] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
              <button
                onClick={() => setEditingStep(null)}
                className="px-3 py-1.5 rounded-xl text-xs text-zinc-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveStepEdit}
                className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-amber-500 text-black hover:bg-amber-400"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
