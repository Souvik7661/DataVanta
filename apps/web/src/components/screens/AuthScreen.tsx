import React, { useState } from 'react';
import type { ScreenView } from '../../types';
import { ArrowRight, ShieldCheck } from 'lucide-react';

interface AuthScreenProps {
  onNavigate: (screen: ScreenView) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('you@company.com');
  const [password, setPassword] = useState('••••••••••••');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('dashboard');
  };

  return (
    <div className="min-h-screen bg-[#08080a] text-white flex flex-col justify-center items-center p-4 relative overflow-hidden select-none">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-tr from-amber-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="glass-panel-gold max-w-sm w-full p-6 rounded-2xl border border-amber-500/30 shadow-2xl relative z-10 text-center">
        <div className="mx-auto w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-500 to-amber-300 flex items-center justify-center shadow-md shadow-amber-500/25 mb-4">
          <div className="w-5 h-5 border-2 border-black rotate-45 rounded-[2px]" />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-white mb-0.5">Welcome back</h2>
        <p className="text-xs text-zinc-400 mb-5">Sign in to your workspace</p>
        <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              required
              className="w-full bg-[#131418] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/60 transition-colors"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-zinc-300">Password</label>
              <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('Password reset link sent.'); }} className="text-[11px] text-amber-400 hover:text-amber-300">Forgot password?</a>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-[#131418] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/60 transition-colors"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl font-semibold text-xs btn-gold shadow-md shadow-amber-500/20 flex items-center justify-center gap-1 mt-1"
          >
            <span>Sign In</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>
        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10" /></div>
          <div className="relative flex justify-center text-[10px] uppercase"><span className="bg-[#121316] px-2 text-zinc-500">or continue with</span></div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button type="button" onClick={() => onNavigate('dashboard')} className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 text-[11px] text-zinc-300 transition-colors">
            <span className="font-bold text-amber-400">G</span> Google
          </button>
          <button type="button" onClick={() => onNavigate('dashboard')} className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 text-[11px] text-zinc-300 transition-colors">
            <span className="font-bold text-blue-400">⊞</span> Microsoft
          </button>
          <button type="button" onClick={() => onNavigate('dashboard')} className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 text-[11px] text-zinc-300 transition-colors">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> SSO
          </button>
        </div>
        <p className="text-xs text-zinc-500 mt-4">
          Don't have an account?{' '}
          <button type="button" onClick={() => onNavigate('dashboard')} className="text-amber-400 hover:text-amber-300 font-medium">Create one</button>
        </p>
      </div>
    </div>
  );
};
