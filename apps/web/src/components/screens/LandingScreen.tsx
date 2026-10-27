import React, { useState } from 'react';
import type { ScreenView } from '../../types';
import { HologramHeroCanvas } from '../HologramHeroCanvas';
import {
  ArrowRight,
  Play,
  Wand2,
  Workflow,
  BarChart3,
  ShieldCheck,
  CheckCircle2,
  X,
  FileSpreadsheet,
  Lock,
  Cpu,
  Layers,
  Sparkles,
  Database,
  Terminal,
} from 'lucide-react';

interface LandingScreenProps {
  onNavigate: (screen: ScreenView) => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({ onNavigate }) => {
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [activePipelineTab, setActivePipelineTab] = useState<number>(0);

  const featureBadges = [
    { title: 'Data Cleaning & Transformation', icon: Wand2 },
    { title: 'Automated Workflows', icon: Workflow },
    { title: 'Dashboards & Reporting', icon: BarChart3 },
    { title: 'Secure & Scalable for Businesses', icon: ShieldCheck },
  ];

  const pipelineStages = [
    {
      step: '01',
      title: 'Universal Ingestion',
      icon: Database,
      desc: 'Seamlessly ingest complex spreadsheets (.xlsx, .xls), delimited CSVs, SQL warehouses, and cloud storage.',
      highlight: 'Zero schema friction with auto-delimiter and encoding detection.',
      color: 'from-amber-500/20 to-amber-700/5',
    },
    {
      step: '02',
      title: 'Automated Profiling',
      icon: FileSpreadsheet,
      desc: 'Statistical inspection engine scans for null distributions, duplicate keys, type mismatches, and data drift.',
      highlight: 'Calculates unified 0-100% data quality scores per column.',
      color: 'from-amber-600/20 to-orange-700/5',
    },
    {
      step: '03',
      title: 'AI Workflow Synthesis',
      icon: Cpu,
      desc: 'Describe what you need in plain English. Our AI planner outputs a typed, deterministic Directed Acyclic Graph (DAG).',
      highlight: 'Zero arbitrary code execution — strictly bounded to auditable operations.',
      color: 'from-yellow-500/20 to-amber-700/5',
    },
    {
      step: '04',
      title: 'Secure Execution & Guarded Export',
      icon: ShieldCheck,
      desc: 'Run workflows with cryptographic approval hashes. Generates sanitized Excel and PDF deliverables immune to formula injection.',
      highlight: 'Neutralizes =, +, -, @ spreadsheet payload attacks automatically.',
      color: 'from-emerald-500/20 to-amber-700/5',
    },
  ];

  const securityFeatures = [
    {
      title: 'Cryptographic Hash Binding',
      desc: 'Every generated workflow DAG is stamped with a SHA-256 specification digest. Changes to any parameter invalidate execution approval.',
      icon: Lock,
    },
    {
      title: 'Formula Injection Neutralizer',
      desc: 'Automated prefix-neutralization strips malicious spreadsheet formula macros (=, +, -, @) before generating exportable Excel/CSV files.',
      icon: ShieldCheck,
    },
    {
      title: 'Zero Arbitrary Code Execution',
      desc: 'The AI planner never emits raw python eval() or bash commands. It outputs strictly typed JSON specifications verified against Pydantic schemas.',
      icon: Terminal,
    },
    {
      title: 'Tenant Workspace Isolation',
      desc: 'Complete logical and cryptographic data segregation ensures customer datasets and transformation logs never cross workspace boundaries.',
      icon: Layers,
    },
  ];

  return (
    <div className="min-h-screen bg-[#08080a] text-white flex flex-col relative overflow-x-hidden select-none font-sans">
      <div className="absolute top-0 right-0 w-[600px] h-[400px] bg-gradient-to-b from-amber-600/15 via-orange-600/5 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute top-[800px] left-0 w-[500px] h-[400px] bg-gradient-to-t from-red-950/20 to-transparent blur-3xl pointer-events-none" />
      <nav className="relative z-20 max-w-7xl mx-auto w-full px-6 py-4 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => onNavigate('landing')}>
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-amber-600 via-amber-500 to-amber-300 flex items-center justify-center shadow-md shadow-amber-500/20">
            <div className="w-3.5 h-3.5 border-2 border-black rotate-45 rounded-[2px]" />
          </div>
          <span className="text-base font-bold tracking-tight text-white">DataPilot</span>
        </div>
        <div className="hidden md:flex items-center gap-7 text-xs font-medium text-zinc-400">
          <a href="#pipeline" className="hover:text-amber-400 transition-colors">Pipeline</a>
          <a href="#security" className="hover:text-amber-400 transition-colors">Security</a>
          <a href="#workspace" onClick={(e) => { e.preventDefault(); onNavigate('dashboard'); }} className="hover:text-amber-400 transition-colors">Workspace</a>
          <a href="#docs" onClick={(e) => { e.preventDefault(); onNavigate('builder'); }} className="hover:text-amber-400 transition-colors">AI Builder</a>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => onNavigate('auth')} className="text-xs font-medium text-zinc-300 hover:text-white px-2.5 py-1.5 transition-colors">
            Sign in
          </button>
          <button onClick={() => onNavigate('upload')} className="px-3.5 py-1.5 rounded-xl text-xs font-semibold btn-gold shadow-md shadow-amber-500/20 flex items-center gap-1">
            <span>Launch App</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </nav>
      <section className="relative z-10 max-w-7xl mx-auto w-full px-6 pt-10 pb-16 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-5 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-300 font-medium">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Next-Gen AI Data Automation</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.06] text-white">
              From<br />
              <span className="text-white">Messy Data to</span><br />
              <span className="bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 bg-clip-text text-transparent">Business Results</span>
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-md">
              AI-powered data automation for Excel, databases, BI and more. Clean. Transform. Analyze. Visualize. Automate.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onNavigate('upload')}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs btn-gold shadow-lg shadow-amber-500/25 group transition-all"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
              <button
                onClick={() => setShowDemoModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-xs bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 border border-white/10 transition-all"
              >
                <div className="w-4 h-4 rounded-full border border-amber-400/80 flex items-center justify-center">
                  <Play className="w-2 h-2 text-amber-400 fill-amber-400 ml-0.5" />
                </div>
                <span>Watch Architecture Demo</span>
              </button>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-zinc-500 pt-2">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Deterministic DAG Engine</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Enterprise Isolation</span>
            </div>
          </div>
          <div className="lg:col-span-7 flex justify-center">
            <HologramHeroCanvas />
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-12">
          {featureBadges.map((badge, idx) => {
            const Icon = badge.icon;
            return (
              <div
                key={idx}
                onClick={() => onNavigate('upload')}
                className="glass-panel p-3.5 rounded-xl border border-white/5 hover:border-amber-500/30 transition-all cursor-pointer flex items-center gap-3 text-left group"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 group-hover:bg-amber-500/20 transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium text-zinc-200 group-hover:text-amber-300 transition-colors">
                  {badge.title}
                </span>
              </div>
            );
          })}
        </div>
      </section>
      <section id="pipeline" className="relative z-10 max-w-7xl mx-auto w-full px-6 py-16 border-t border-white/5">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold">End-To-End Architecture</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">The Deterministic AI Data Pipeline</h2>
          <p className="text-xs text-zinc-400">From raw ingestion to sanitized executive deliverables in four auditable stages.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {pipelineStages.map((stage, idx) => {
            const Icon = stage.icon;
            const isSelected = activePipelineTab === idx;
            return (
              <div
                key={idx}
                onClick={() => setActivePipelineTab(idx)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer text-left flex flex-col justify-between ${
                  isSelected
                    ? 'bg-gradient-to-b from-[#14151b] to-[#0c0d10] border-amber-500/40 shadow-xl shadow-amber-500/10'
                    : 'bg-[#0d0e12] border-white/5 hover:border-white/15'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-amber-400">{stage.step}</span>
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="text-sm font-bold text-white">{stage.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{stage.desc}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/5 text-[11px] text-amber-300/80 font-medium">
                  {stage.highlight}
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <section id="security" className="relative z-10 max-w-7xl mx-auto w-full px-6 py-16 border-t border-white/5">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold">Security & Zero-Trust AI</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Engineered for Enterprise Compliance</h2>
          <p className="text-xs text-zinc-400">Strict boundaries prevent hallucinated mutations and untrusted script execution.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {securityFeatures.map((sec, idx) => {
            const Icon = sec.icon;
            return (
              <div key={idx} className="p-5 rounded-2xl bg-[#0c0d11] border border-white/5 flex gap-4 text-left hover:border-amber-500/20 transition-all">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-white">{sec.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{sec.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <section className="relative z-10 max-w-5xl mx-auto w-full px-6 py-14">
        <div className="rounded-3xl p-8 bg-gradient-to-r from-amber-950/40 via-[#14151a] to-amber-950/40 border border-amber-500/30 text-center space-y-4 shadow-2xl relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 mx-auto flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Automate Your Data Pipelines With DataPilot</h2>
          <p className="text-xs sm:text-sm text-zinc-300 max-w-lg mx-auto">
            Upload your Excel or CSV datasets, let AI synthesize an auditable workflow plan, and execute with deterministic reliability.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button onClick={() => onNavigate('upload')} className="px-6 py-2.5 rounded-xl font-semibold text-xs btn-gold shadow-lg shadow-amber-500/25 flex items-center gap-1.5">
              <span>Start Ingesting Data</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => onNavigate('dashboard')} className="px-5 py-2.5 rounded-xl font-medium text-xs bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 transition-all">
              Open Workspace
            </button>
          </div>
        </div>
      </section>
      <footer className="relative z-10 border-t border-white/5 py-8 px-6 text-center text-xs text-zinc-500 bg-[#060608]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-gradient-to-tr from-amber-600 to-amber-300 flex items-center justify-center">
              <div className="w-2.5 h-2.5 border-2 border-black rotate-45 rounded-[1px]" />
            </div>
            <span className="text-zinc-300 font-bold">DataPilot</span>
            <span className="text-zinc-600">|</span>
            <span>AI Data Automation Platform</span>
          </div>
          <div className="flex items-center gap-6 text-zinc-400">
            <button onClick={() => onNavigate('dashboard')} className="hover:text-amber-400 transition-colors">Workspace</button>
            <button onClick={() => onNavigate('upload')} className="hover:text-amber-400 transition-colors">Upload</button>
            <button onClick={() => onNavigate('builder')} className="hover:text-amber-400 transition-colors">AI Builder</button>
            <button onClick={() => onNavigate('auth')} className="hover:text-amber-400 transition-colors">Sign In</button>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-zinc-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Deterministic Engine Active</span>
          </div>
        </div>
      </footer>
      {showDemoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="glass-panel-gold max-w-lg w-full p-6 rounded-2xl border border-amber-500/40 text-left shadow-2xl relative">
            <button onClick={() => setShowDemoModal(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">DataPilot Architecture Overview</h3>
                <span className="text-[10px] text-amber-400">Zero-Trust Pipeline Demo</span>
              </div>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed mb-4">
              DataPilot takes your raw files, profiles statistical distributions without leaking sensitive data, generates an auditable DAG with zero unvetted code execution, enforces formula injection guards, and delivers verified results.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowDemoModal(false)} className="px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-white">
                Close
              </button>
              <button onClick={() => { setShowDemoModal(false); onNavigate('upload'); }} className="px-4 py-1.5 rounded-lg text-xs font-semibold btn-gold">
                Launch Live App &rarr;
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
