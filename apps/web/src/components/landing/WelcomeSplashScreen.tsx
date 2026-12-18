import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { DataVantaLogo } from '../DataVantaLogo';

interface WelcomeSplashScreenProps {
  onComplete: () => void;
  durationMs?: number;
}

export const WelcomeSplashScreen: React.FC<WelcomeSplashScreenProps> = ({
  onComplete,
  durationMs = 2000,
}) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, durationMs + 150);
    return () => clearTimeout(timer);
  }, [onComplete, durationMs]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03, filter: 'blur(6px)' }}
      transition={{ duration: 0.45, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 min-h-screen w-full bg-[#07080D] text-slate-100 flex flex-col items-center justify-center p-6 overflow-hidden select-none font-sans"
    >
      {/* Ambient Radial Glass Glows */}
      <motion.div
        aria-hidden="true"
        animate={{ scale: [1, 1.08, 1], opacity: [0.38, 0.58, 0.38] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute w-[520px] h-[520px] rounded-full bg-gradient-to-tr from-violet-700/30 via-red-600/20 to-amber-500/25 blur-3xl pointer-events-none"
      />

      {/* Combined Glassmorphic + Neomorphic Welcome Stage */}
      <motion.div
        initial={{ opacity: 0, y: 22, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative max-w-md w-full rounded-[36px] p-8 sm:p-10 text-center
                   bg-white/[0.045] backdrop-blur-2xl
                   border border-white/15
                   shadow-[14px_14px_34px_rgba(0,0,0,0.85),-8px_-8px_24px_rgba(255,255,255,0.04),inset_0_1px_1px_rgba(255,255,255,0.22)]"
      >
        {/* Subtle Inner Specular Glass Rim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-[36px] bg-gradient-to-br from-white/[0.08] via-transparent to-violet-500/[0.05] pointer-events-none"
        />

        <div className="relative z-10 flex flex-col items-center space-y-5">
          {/* Neomorphic recessed medallion cradling the Framer Motion Logo */}
          <motion.div
            initial={{ scale: 0.72, opacity: 0, rotate: -6 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.08 }}
            className="p-4 rounded-[28px] bg-[#0B0D16]/85 border border-white/10
                       shadow-[inset_5px_5px_12px_rgba(0,0,0,0.9),inset_-3px_-3px_10px_rgba(255,255,255,0.04),0_10px_30px_rgba(124,58,237,0.25)]"
          >
            <DataVantaLogo size={92} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            className="space-y-1.5"
          >
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-amber-400/30 text-[11px] font-bold text-amber-300 backdrop-blur-md">
              <Sparkles className="w-3 h-3 text-amber-300" aria-hidden="true" />
              <span>Welcome to the Studio</span>
            </div>
            <h1 className="text-3xl font-black tracking-tight text-white">DataVanta</h1>
            <p className="text-xs text-slate-300">
              Corporate Data Operations &amp; Isolated Workspace Engine
            </p>
          </motion.div>

          {/* Neomorphic Inset + Frosted Glass 2-Second Loading Bar */}
          <div className="w-full space-y-2 pt-2">
            <div
              role="progressbar"
              aria-label="Loading DataVanta workspace"
              aria-valuemin={0}
              aria-valuemax={100}
              className="w-full h-3.5 rounded-full p-0.5 bg-[#080A12]/90 border border-white/10
                         shadow-[inset_3px_3px_8px_rgba(0,0,0,0.95),inset_-2px_-2px_6px_rgba(255,255,255,0.05)] overflow-hidden"
            >
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: durationMs / 1000, ease: [0.4, 0, 0.2, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-violet-600 via-red-500 to-amber-400
                           shadow-[0_0_16px_rgba(245,158,11,0.65)] relative overflow-hidden"
              >
                <motion.div
                  aria-hidden="true"
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
                  className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/45 to-transparent"
                />
              </motion.div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-300 px-0.5">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Preparing workspace...</span>
              </span>
              <button
                type="button"
                onClick={onComplete}
                className="inline-flex items-center gap-1 font-bold text-amber-300 hover:text-white transition-colors cursor-pointer"
              >
                <span>Enter</span>
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
