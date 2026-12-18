import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, X, LogIn, UserPlus } from 'lucide-react';
import { useAuthForm, type AuthMode } from '../../hooks/useAuthForm';
import type { EmployeeSession } from '../../types';
import { NeoButton } from '../NeoButton';
import { AlertBanner } from '../ui/AlertBanner';
import { EmployeeAuthFields } from '../ui/EmployeeAuthFields';

interface LandingAuthModalProps {
  open: boolean;
  initialMode: AuthMode;
  onClose: () => void;
  onSuccess: (session: EmployeeSession, mode: AuthMode) => void;
}

export const LandingAuthModal: React.FC<LandingAuthModalProps> = ({
  open,
  initialMode,
  onClose,
  onSuccess,
}) => {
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
    initialMode,
    onSuccess: (session, m) => setTimeout(() => onSuccess(session, m), 400),
  });

  useEffect(() => {
    if (open) {
      switchMode(initialMode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialMode]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="bg-[#0E1019] rounded-[28px] p-7 max-w-md w-full border border-red-500/40 shadow-[0_0_40px_rgba(239,68,68,0.25)] relative text-left"
          >
            <button
              onClick={onClose}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1 bg-black/60 p-1 rounded-full w-fit mb-5 border border-slate-800">
              {([
                ['signin', 'Sign In (New User)'],
                ['login', 'Log In'],
              ] as const).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => switchMode(m)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    mode === m
                      ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-10 h-10 rounded-2xl bg-red-950/60 border border-red-500/40 text-red-400 flex items-center justify-center shrink-0">
                {mode === 'signin' ? <UserPlus className="w-5 h-5" /> : <LogIn className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-lg font-black text-white tracking-tight">
                  {mode === 'signin' ? 'Employee Sign In' : 'Employee Login'}
                </h3>
                <p className="text-xs text-slate-400">
                  {mode === 'signin'
                    ? 'Register your employee credentials to save to database'
                    : 'Enter previously registered employee credentials'}
                </p>
              </div>
            </div>

            {errorMsg && (
              <AlertBanner
                variant="error"
                message={errorMsg}
                className="my-3"
                action={
                  errorMsg.toLowerCase().includes('new user') && (
                    <button
                      type="button"
                      onClick={() => switchMode('signin')}
                      className="text-[11px] font-bold text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <UserPlus className="w-3 h-3" />
                      <span>Switch to Sign In</span>
                    </button>
                  )
                }
              />
            )}

            {successMsg && <AlertBanner variant="success" message={successMsg} className="my-3" />}

            <form onSubmit={handleSubmit} className="space-y-4 mt-3">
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
                autoFocus
              />

              <NeoButton variant="primary" type="submit" disabled={loading} className="w-full py-3 text-xs mt-2">
                {loading ? (
                  <span>Processing...</span>
                ) : mode === 'signin' ? (
                  <>
                    <span>Sign In & Continue to Quick Guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    <span>Log In to Dashboard</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </NeoButton>
            </form>

            <div className="mt-4 pt-3 border-t border-slate-800 text-center text-xs text-slate-400">
              {mode === 'signin' ? (
                <span>
                  Already registered before?{' '}
                  <button type="button" onClick={() => switchMode('login')} className="font-bold text-amber-400 hover:underline cursor-pointer">
                    Log in here
                  </button>
                </span>
              ) : (
                <span>
                  New user?{' '}
                  <button type="button" onClick={() => switchMode('signin')} className="font-bold text-amber-400 hover:underline cursor-pointer">
                    First sign in here
                  </button>
                </span>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
