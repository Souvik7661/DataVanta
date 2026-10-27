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
} from 'lucide-react';

interface LandingScreenProps {
  onNavigate: (screen: ScreenView) => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({ onNavigate }) => {
  const [showDemoModal, setShowDemoModal] = useState(false);
  const featureBadges = [
    { title: 'Data Cleaning & Transformation', icon: Wand2 },
    { title: 'Automated Workflows', icon: Workflow },
    { title: 'Dashboards & Reporting', icon: BarChart3 },
    { title: 'Secure & Scalable for Businesses', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-[#08080a] text-white flex flex-col justify-between relative overflow-hidden select-none">
      <div className="absolute top-0 right-0 w-[500px] h-[300px] bg-gradient-to-b from-amber-600/10 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[300px] bg-gradient-to-t from-red-950/20 to-transparent blur-3xl pointer-events-none" />
      <nav className="relative z-10 max-w-7xl mx-auto w-full px-6 py-4 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => onNavigate('landing')}>
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-amber-600 via-amber-500 to-amber-300 flex items-center justify-center shadow-md shadow-amber-500/20">
            <div className="w-3.5 h-3.5 border-2 border-black rotate-45 rounded-[2px]" />
          </div>
          <span className="text-base font-bold tracking-tight text-white">DataPilot</span>
        </div>
        <div className="hidden md:flex items-center gap-7 text-xs font-medium text-zinc-400">
          <a href="#product" onClick={(e) => { e.preventDefault(); onNavigate('dashboard'); }} className="hover:text-amber-400 transition-colors">Product</a>
          <a href="#solutions" onClick={(e) => { e.preventDefault(); onNavigate('profile'); }} className="hover:text-amber-400 transition-colors">Solutions</a>
          <a href="#pricing" onClick={(e) => { e.preventDefault(); onNavigate('dashboard'); }} className="hover:text-amber-400 transition-colors">Pricing</a>
          <a href="#resources" onClick={(e) => { e.preventDefault(); onNavigate('builder'); }} className="hover:text-amber-400 transition-colors">Resources</a>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => onNavigate('auth')} className="text-xs font-medium text-zinc-300 hover:text-white px-2 py-1 transition-colors">
            Sign in
          </button>
          <button onClick={() => onNavigate('auth')} className="px-3.5 py-1.5 rounded-lg text-xs font-semibold btn-gold shadow-md shadow-amber-500/20">
            Get Started
          </button>
        </div>
      </nav>
      <main className="relative z-10 max-w-7xl mx-auto w-full px-6 py-6 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-5 text-left">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.08] text-white">
              From<br />
              <span className="text-white">Messy Data to</span><br />
              Business Results
            </h1>
            <p className="text-xs md:text-sm text-zinc-400 leading-relaxed max-w-md">
              AI-powered data automation for Excel, databases, BI and more. Clean. Transform. Analyze. Visualize. Automate.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onNavigate('dashboard')}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-semibold text-xs btn-gold shadow-lg shadow-amber-500/25 group"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
              <button
                onClick={() => setShowDemoModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-xs bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 border border-white/10 transition-all"
              >
                <div className="w-4 h-4 rounded-full border border-amber-400/80 flex items-center justify-center">
                  <Play className="w-2.5 h-2.5 text-amber-400 fill-amber-400 ml-0.5" />
                </div>
                <span>Watch Demo</span>
              </button>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-zinc-500 pt-1">
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> Deterministic Execution</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> Enterprise Isolation</span>
            </div>
          </div>
          <div className="lg:col-span-7 flex justify-center">
            <HologramHeroCanvas />
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-8">
          {featureBadges.map((badge, idx) => {
            const Icon = badge.icon;
            return (
              <div
                key={idx}
                onClick={() => onNavigate('dashboard')}
                className="glass-panel p-3 rounded-xl border border-white/5 hover:border-amber-500/30 transition-all cursor-pointer flex items-center gap-2.5 text-left group"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 group-hover:bg-amber-500/20 transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium text-zinc-200 group-hover:text-amber-300 transition-colors">
                  {badge.title}
                </span>
              </div>
            );
          })}
        </div>
      </main>
      {showDemoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="glass-panel-gold max-w-lg w-full p-5 rounded-2xl border border-amber-500/40 text-left shadow-2xl relative">
            <button onClick={() => setShowDemoModal(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">DataPilot Analyst Interactive Tour</h3>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed mb-4">
              Experience the 9-screen automated workflow: upload messy spreadsheets, let AI synthesize an auditable DAG, approve with cryptographic hash, execute in isolated workers, and download validated Excel deliverables.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowDemoModal(false)} className="px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-white">
                Close
              </button>
              <button onClick={() => { setShowDemoModal(false); onNavigate('dashboard'); }} className="px-4 py-1.5 rounded-lg text-xs font-semibold btn-gold">
                Launch Workspace &rarr;
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
