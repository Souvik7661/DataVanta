import React, { useState } from 'react';
import type { ScreenView, WorkflowStepItem, PlanWorkflowResult } from '../../types';
import { apiClient } from '../../api/client';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Edit3,
  Cpu,
  ArrowRight,
  X,
  Sliders,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { NeoButton } from '../NeoButton';
import { AlertBanner } from '../ui/AlertBanner';

interface WorkflowBuilderScreenProps {
  onNavigate: (screen: ScreenView) => void;
  onStepsUpdated?: (steps: WorkflowStepItem[]) => void;
  onPlanGenerated?: (plan: PlanWorkflowResult) => void;
  currentSteps?: WorkflowStepItem[];
  filename?: string | null;
  fileId?: string | null;
}

export const WorkflowBuilderScreen: React.FC<WorkflowBuilderScreenProps> = ({
  onNavigate,
  onStepsUpdated,
  onPlanGenerated,
  currentSteps = [],
  filename = null,
  fileId = null,
}) => {
  const [prompt, setPrompt] = useState(
    'Standardize date formats to ISO-8601, remove duplicate records, normalize text casing, compute summary metrics, and export clean Excel & CSV.'
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [steps, setSteps] = useState<WorkflowStepItem[]>(currentSteps);
  const [editingStep, setEditingStep] = useState<WorkflowStepItem | null>(null);

  const examplePrompts = [
    'Clean dataset and remove duplicate rows',
    'Standardize date columns to ISO-8601',
    'Normalize text casing and compute group summary',
    'Export sanitized Excel workbook and PDF report',
  ];

  const targetFileRef = fileId || filename;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    if (!targetFileRef) {
      setErrorMsg('Please upload a spreadsheet first so the planner can inspect your columns.');
      return;
    }
    setIsGenerating(true);
    setErrorMsg(null);
    try {
      const plan = await apiClient.planWorkflowFull(targetFileRef, prompt);
      setSteps(plan.steps);
      onStepsUpdated?.(plan.steps);
      onPlanGenerated?.(plan);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to generate workflow plan.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteStep = (stepId: string) => {
    const remaining = steps
      .filter((s) => s.id !== stepId)
      .map((s, idx) => ({ ...s, stepNumber: idx + 1 }));
    setSteps(remaining);
    onStepsUpdated?.(remaining);
  };

  const handleSaveStep = () => {
    if (!editingStep) return;
    const updated = steps.map((s) => (s.id === editingStep.id ? editingStep : s));
    setSteps(updated);
    onStepsUpdated?.(updated);
    setEditingStep(null);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 text-left font-sans">
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight">AI Workflow Builder</h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Describe what you want to achieve. Our AI will synthesize a deterministic, strictly typed Directed Acyclic Graph (DAG).
        </p>
      </div>

      {/* Prompt Input Card */}
      <div className="bg-[#0E1019] p-6 rounded-[32px] border border-slate-800/80 shadow-[0_0_30px_rgba(0,0,0,0.6)] space-y-4">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold text-slate-300">Natural Language Intent</label>
          {filename && (
            <span className="text-[11px] font-bold text-emerald-400">
              Target File: {filename}
            </span>
          )}
        </div>

        {errorMsg && (
          <AlertBanner
            variant="error"
            message={errorMsg}
            action={
              !targetFileRef && (
                <NeoButton variant="secondary" onClick={() => onNavigate('upload')} className="px-3 py-1 text-[11px]">
                  Upload Dataset
                </NeoButton>
              )
            }
          />
        )}

        <div className="relative">
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Standardize date formats, remove duplicates, normalize text columns, and compute monthly summary..."
            className="w-full bg-[#131624] border border-slate-700 rounded-2xl p-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500/80 focus:bg-[#161928] resize-none pr-32 transition-all shadow-inner leading-relaxed"
          />
          <NeoButton
            variant="primary"
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="absolute bottom-3.5 right-3.5 px-4 py-2 text-xs"
            title="Generate AI Workflow"
          >
            {isGenerating ? <Cpu className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>{isGenerating ? 'Planning...' : 'Generate'}</span>
          </NeoButton>
        </div>

        {/* Suggestion pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] text-slate-400 flex items-center gap-1 font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Example Prompts:
          </span>
          {examplePrompts.map((ex, idx) => (
            <button
              key={idx}
              onClick={() => setPrompt(ex)}
              className="text-[11px] px-3 py-1 rounded-full bg-[#131624] hover:bg-red-950/40 border border-slate-700 hover:border-red-500/50 text-slate-300 hover:text-white font-semibold transition-all"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {/* Workflow Steps Canvas Card */}
      <div className="bg-[#0E1019] p-7 rounded-[32px] border border-slate-800/80 shadow-[0_0_30px_rgba(0,0,0,0.6)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-black text-white tracking-tight">Structured Workflow DAG Plan</h2>
            <p className="text-xs text-slate-400 mt-0.5">Strictly typed, deterministic execution steps ready for cryptographic sign-off</p>
          </div>
          <NeoButton
            variant="primary"
            onClick={() => onNavigate('approve')}
            disabled={steps.length === 0}
            className="px-6 py-2.5 text-xs self-start sm:self-auto"
          >
            <span>Proceed to Review & Approve</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </NeoButton>
        </div>

        {/* Animated DAG Steps List */}
        <div className="space-y-3">
          {steps.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-[#131624]/60 border border-slate-800 text-xs text-slate-400 space-y-2">
              <Sparkles className="w-6 h-6 text-amber-400/80 mx-auto" />
              <p className="font-bold text-slate-300">No workflow steps synthesized yet.</p>
              <p className="text-[11px] text-slate-500 max-w-md mx-auto">
                Enter your pipeline transformation intent in the text box above and click the generate button to produce a tailored DAG plan for your dataset.
              </p>
            </div>
          ) : (
            steps.map((step, idx) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="flex items-center justify-between p-4 rounded-2xl bg-[#131624] border border-slate-800 hover:border-red-500/40 transition-all group"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-8 h-8 rounded-xl bg-red-950/60 text-red-400 border border-red-500/40 font-black text-xs flex items-center justify-center shrink-0 shadow-sm">
                    {step.stepNumber}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-red-400 transition-colors">
                      {step.title}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{step.description}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-500/40">
                    {step.statusBadge}
                  </span>
                  <button
                    onClick={() => setEditingStep(step)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Edit Step Configuration"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  {steps.length > 1 && (
                    <button
                      onClick={() => handleDeleteStep(step.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-950/40 transition-colors cursor-pointer"
                      title="Remove Step"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Step Parameter Edit Modal */}
      <AnimatePresence>
        {editingStep && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0E1019] rounded-3xl p-6 max-w-md w-full border border-red-500/40 shadow-[0_0_40px_rgba(239,68,68,0.25)] space-y-4 text-left"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-red-400" />
                  <h3 className="text-sm font-black text-white">Configure Step #{editingStep.stepNumber}</h3>
                </div>
                <button
                  onClick={() => setEditingStep(null)}
                  className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Step Title</label>
                <input
                  type="text"
                  value={editingStep.title}
                  onChange={(e) => setEditingStep({ ...editingStep, title: e.target.value })}
                  className="w-full bg-[#131624] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editingStep.description}
                  onChange={(e) => setEditingStep({ ...editingStep, description: e.target.value })}
                  className="w-full bg-[#131624] border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-red-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setEditingStep(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveStep}
                  className="px-5 py-2 rounded-full text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-[0_0_15px_rgba(239,68,68,0.5)] border border-red-400/40"
                >
                  Save Configuration
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
