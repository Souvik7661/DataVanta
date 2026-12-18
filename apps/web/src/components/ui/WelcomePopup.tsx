import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Sparkles, X } from 'lucide-react';
import type { EmployeeSession } from '../../types';

interface WelcomePopupProps {
  session: EmployeeSession | null;
  open: boolean;
  onClose: () => void;
}

export const WelcomePopup: React.FC<WelcomePopupProps> = ({ session, open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(onClose, 7000);
    return () => clearTimeout(timer);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && session && (
        <motion.div
          initial={{ opacity: 0, y: -24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] w-[92%] max-w-md pointer-events-auto"
        >
          <div className="rounded-2xl bg-[#0E1019]/95 backdrop-blur-xl border border-emerald-500/50 shadow-[0_0_40px_rgba(16,185,129,0.28)] px-5 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-[0_0_15px_rgba(16,185,129,0.4)] shrink-0">
                <div className="w-full h-full rounded-[10px] bg-[#0A0C14] flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                </div>
              </div>
              <div className="min-w-0 text-left">
                <div className="text-base font-black text-white tracking-tight truncate">
                  Welcome {session.employeeName}
                </div>
                <div className="text-[11px] text-slate-300 flex items-center gap-1.5 mt-0.5 truncate">
                  <Database className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span>
                    ID: <strong className="text-white">{session.employeeId}</strong> • DB:{' '}
                    <code className="text-amber-300">{session.workspaceDb}</code>
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close welcome message"
              className="w-7 h-7 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
