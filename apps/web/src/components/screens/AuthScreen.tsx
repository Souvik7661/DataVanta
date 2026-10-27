import React, { useState } from 'react';
import type { ScreenView } from '../../types';
import { Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

interface AuthScreenProps {
  onNavigate: (screen: ScreenView) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('analyst@acmecorp.com');
  const [password, setPassword] = useState('••••••••••••');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('dashboard');
  };

  return (
    <div className="min-h-screen bg-[#070709] text-white flex flex-col justify-center items-center p-6 relative overflow-hidden select-none">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-amber-600/10 via-amber-900/5 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Auth Card */}
      <div className="glass-panel-gold max-w-md w-full p-8 rounded-3xl border border-amber-500/30 shadow-2xl relative z-10 text-center">
        {/* Brand Icon */}
        <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/30 mb-5">
          <Sparkles className="w-6 h-6 text-black fill-black" />
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-white mb-1">
          Welcome back
        </h2>
        <p className="text-xs text-zinc-400 mb-6">
          Sign in to your enterprise workspace
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              required
              className="w-full bg-[#16171d] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/60 transition-colors"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-zinc-300">
                Password
              </label>
              <a
                href="#forgot"
                onClick={(e) => { e.preventDefault(); alert('Password reset link sent to registered email.'); }}
                className="text-[11px] text-amber-400 hover:text-amber-300 transition-colors"
              >
                Forgot password?
              </a>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-[#16171d] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/60 transition-colors"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl font-semibold text-xs bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-lg shadow-amber-500/25 transition-all hover:scale-[1.01] mt-2 flex items-center justify-center gap-1.5"
          >
            <span>Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/10" />
          </div>
          <div className="relative flex justify-center text-[11px] uppercase">
            <span className="bg-[#121316] px-2 text-zinc-500">or continue with</span>
          </div>
        </div>

        {/* SSO Options */}
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/5 text-xs text-zinc-300 transition-colors"
          >
            <span className="font-bold text-amber-400">G</span> Google
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/5 text-xs text-zinc-300 transition-colors"
          >
            <span className="font-bold text-cyan-400">M</span> Microsoft
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/5 text-xs text-zinc-300 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> SSO
          </button>
        </div>

        {/* Footer */}
        <p className="text-xs text-zinc-500 mt-6">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-amber-400 hover:text-amber-300 font-medium transition-colors"
          >
            Create one
          </button>
        </p>
      </div>
    </div>
  );
};
