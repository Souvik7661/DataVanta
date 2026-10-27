import React, { useState } from 'react';
import type { ScreenView } from '../../types';
import { HologramHeroCanvas } from '../HologramHeroCanvas';
import {
  Sparkles,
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
    {
      title: 'Data Cleaning & Transformation',
      desc: 'Automatic deduplication, whitespace trimming, date normalization',
      icon: Wand2,
    },
    {
      title: 'Automated Workflows',
      desc: 'AI-assisted planning with deterministic, auditable execution',
      icon: Workflow,
    },
    {
      title: 'Dashboards & Reporting',
      desc: 'Instant sanitized Excel sheets, executive PDFs, regional analytics',
      icon: BarChart3,
    },
    {
      title: 'Secure & Scalable for Businesses',
      desc: 'Multi-tenant isolation, cryptographic approval, zero code execution risks',
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="min-h-screen bg-[#070709] text-white flex flex-col justify-between relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-b from-amber-600/15 via-amber-900/5 to-transparent blur-3xl pointer-events-none" />

      {/* Top Navbar */}
      <nav className="relative z-10 max-w-7xl mx-auto w-full px-6 py-5 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate('landing')}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/25">
            <Sparkles className="w-5 h-5 text-black fill-black" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">DataPilot</span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
          <a href="#product" onClick={(e) => { e.preventDefault(); onNavigate('dashboard'); }} className="hover:text-amber-400 transition-colors">Product</a>
          <a href="#solutions" onClick={(e) => { e.preventDefault(); onNavigate('profile'); }} className="hover:text-amber-400 transition-colors">Solutions</a>
          <a href="#pricing" onClick={(e) => { e.preventDefault(); onNavigate('dashboard'); }} className="hover:text-amber-400 transition-colors">Pricing</a>
          <a href="#resources" onClick={(e) => { e.preventDefault(); onNavigate('builder'); }} className="hover:text-amber-400 transition-colors">Resources</a>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('auth')}
            className="text-sm font-medium text-zinc-300 hover:text-white px-3 py-1.5 transition-colors"
          >
            Sign in
          </button>
          <button
            onClick={() => onNavigate('auth')}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-lg shadow-amber-500/20 transition-all hover:scale-105"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Main Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto w-full px-6 pt-10 pb-16 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Vision & Actions */}
          <div className="lg:col-span-5 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-xs text-amber-400 font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Next-Gen Enterprise AI Data Engine</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
              From{' '}
              <span className="text-gradient-gold">Messy Data</span>
              <br />
              to Business Results
            </h1>

            <p className="text-base text-zinc-400 leading-relaxed max-w-lg">
              AI-powered data automation for Excel, databases, BI and more. Clean. Transform.
              Analyze. Visualize. Automate.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => onNavigate('dashboard')}
                className="flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-xl shadow-amber-500/25 transition-all hover:scale-105 group"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => setShowDemoModal(true)}
                className="flex items-center gap-2 px-5 py-3.5 rounded-xl font-medium text-sm bg-white/[0.05] hover:bg-white/[0.1] text-zinc-200 border border-white/10 transition-all"
              >
                <Play className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>Watch Demo</span>
              </button>
            </div>

            {/* Trust badge */}
            <div className="pt-2 flex items-center gap-4 text-xs text-zinc-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Zero code injection risk
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                100% Deterministic Engine
              </span>
            </div>
          </div>

          {/* Right Column: 3D Holographic Visual Canvas */}
          <div className="lg:col-span-7 relative flex justify-center">
            <HologramHeroCanvas />
          </div>
        </div>

        {/* 4 Bottom Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
          {featureBadges.map((badge, idx) => {
            const Icon = badge.icon;
            return (
              <div
                key={idx}
                onClick={() => onNavigate('dashboard')}
                className="glass-panel p-4 rounded-2xl border border-white/5 hover:border-amber-500/40 transition-all hover:scale-[1.02] cursor-pointer group text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-3 group-hover:bg-amber-500/20 transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-semibold text-zinc-100 group-hover:text-amber-300 transition-colors">
                  {badge.title}
                </h3>
                <p className="text-xs text-zinc-400 mt-1 leading-snug">
                  {badge.desc}
                </p>
              </div>
            );
          })}
        </div>
      </main>

      {/* Demo Video / Tour Modal */}
      {showDemoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="glass-panel-gold max-w-2xl w-full p-6 rounded-2xl relative border border-amber-500/50 shadow-2xl">
            <button
              onClick={() => setShowDemoModal(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">DataPilot Analyst Interactive Tour</h3>
                <p className="text-xs text-zinc-400">Complete vertical slice demo preview</p>
              </div>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed mb-4">
              Experience the 9-screen end-to-end automation workflow: upload messy sales reports,
              let AI synthesize a structured DAG, review and cryptographically approve, run deterministic
              deduplication and normalization in the background, and download validated outputs.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowDemoModal(false)}
                className="px-4 py-2 rounded-xl text-xs text-zinc-400 hover:text-white"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setShowDemoModal(false);
                  onNavigate('dashboard');
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-amber-500 text-black hover:bg-amber-400"
              >
                Launch Workspace &rarr;
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
