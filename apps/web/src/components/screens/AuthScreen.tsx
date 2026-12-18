import React from 'react';
import type { ScreenView, EmployeeSession } from '../../types';
import { ArrowRight, ShieldCheck, Sparkles, LogIn, UserPlus } from 'lucide-react';
import { motion } from 'framer-motion';
import { ThemeToggleButton } from '../ThemeToggleButton';
import { NeoButton } from '../NeoButton';
import { DataVantaLogo } from '../DataVantaLogo';
import { AlertBanner } from '../ui/AlertBanner';
import { Breadcrumbs } from '../ui/Breadcrumbs';
import { EmployeeAuthFields } from '../ui/EmployeeAuthFields';
import { useAuthForm } from '../../hooks/useAuthForm';

interface AuthScreenProps {
  onNavigate: (screen: ScreenView) => void;
  onAuthSuccess?: (session: EmployeeSession) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onNavigate, onAuthSuccess }) => {
  const {
    employeeName,
    setEmployeeName,
    employeeId,
    setEmployeeId,
    password,
    setPassword,
    honeypot,
    setHoneypot,
    challengeLabel,
    botAnswer,
    setBotAnswer,
    mode,
    switchMode,
    errorMsg,
    successMsg,
    loading,
    clearError,
    handleSubmit,
  } = useAuthForm({
    initialMode: 'login',
    onSuccess: (session) => {
      onAuthSuccess?.(session);
      setTimeout(() => onNavigate('dashboard'), 450);
    },
  });

  return (
    <div className="min-h-screen bg-[#07080D] text-slate-100 flex flex-col justify-center items-center p-4 relative overflow-hidden select-none font-sans">
      <div className="absolute top-4 right-5 z-20 flex items-center gap-2">
        <ThemeToggleButton />
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-red-900/30 via-amber-900/20 to-transparent rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full p-8 rounded-[32px] bg-[#0E1019] border border-red-500/40 shadow-[0_0_50px_rgba(239,68,68,0.2)] relative z-10 text-center"
      >
        <div className="mx-auto mb-4 flex items-center justify-center">
          <DataVantaLogo size={64} />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-bold mb-3 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>DataVanta Operations Studio</span>
        </div>

        <Breadcrumbs currentScreen="auth" onNavigate={onNavigate} className="justify-center flex" />

        <h1 className="text-2xl font-black tracking-tight text-white mb-1">
          {mode === 'login' ? 'Employee Login' : 'Employee Sign In'}
        </h1>
        <p className="text-xs text-slate-400 mb-5">
          {mode === 'login'
            ? 'Enter your registered credentials to access your data workspace'
            : 'Register a new employee and save credentials to the database'}
        </p>

        <div className="flex items-center justify-center gap-1 mb-5 p-1 bg-black/60 border border-slate-800 rounded-full max-w-xs mx-auto">
          {([
            ['login', 'Log In'],
            ['signin', 'Sign In (New User)'],
          ] as const).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => switchMode(m)}
              className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-full transition-all cursor-pointer ${
                mode === m
                  ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {errorMsg && (
          <AlertBanner
            variant="error"
            message={errorMsg}
            className="mb-4"
            action={
              errorMsg.toLowerCase().includes('new user') && (
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="text-[11px] font-bold text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <UserPlus className="w-3 h-3" />
                  <span>Sign In</span>
                </button>
              )
            }
          />
        )}

        {successMsg && <AlertBanner variant="success" message={successMsg} className="mb-4" />}

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <EmployeeAuthFields
            mode={mode}
            employeeName={employeeName}
            setEmployeeName={setEmployeeName}
            employeeId={employeeId}
            setEmployeeId={setEmployeeId}
            password={password}
            setPassword={setPassword}
            honeypot={honeypot}
            setHoneypot={setHoneypot}
            challengeLabel={challengeLabel}
            botAnswer={botAnswer}
            setBotAnswer={setBotAnswer}
            clearError={clearError}
          />

          {mode === 'signin' && (
            <p className="text-[11px] text-amber-400/90 italic">
              * Automatically stores Name, Employee ID &amp; Password in admin registry and creates your personal database.
            </p>
          )}

          <NeoButton variant="primary" type="submit" disabled={loading} className="w-full py-3 text-xs mt-2">
            {loading ? (
              <span>Processing...</span>
            ) : mode === 'signin' ? (
              <>
                <UserPlus className="w-3.5 h-3.5" />
                <span>Sign In & Save to Database</span>
              </>
            ) : (
              <>
                <LogIn className="w-3.5 h-3.5" />
                <span>Log In to Dashboard</span>
              </>
            )}
            <ArrowRight className="w-3.5 h-3.5" />
          </NeoButton>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-800 space-y-2 text-[11px] text-slate-400">
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            <span>SOC 2 Type II Certified • Persistent Database Engine</span>
          </div>
          <nav aria-label="Legal links" className="flex items-center justify-center gap-3">
            <a href="/privacy" onClick={(e) => { e.preventDefault(); onNavigate('privacy'); }} className="hover:text-white underline-offset-4 hover:underline">
              Privacy Policy
            </a>
            <span aria-hidden="true">•</span>
            <a href="/terms" onClick={(e) => { e.preventDefault(); onNavigate('terms'); }} className="hover:text-white underline-offset-4 hover:underline">
              Terms &amp; Conditions
            </a>
          </nav>
        </div>
      </motion.div>
    </div>
  );
};
