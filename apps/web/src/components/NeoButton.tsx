import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { useTheme } from './ThemeContext';

type NeoVariant = 'primary' | 'secondary' | 'ghost' | 'emerald';

interface NeoButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: NeoVariant;
  children: React.ReactNode;
}

export const NeoButton: React.FC<NeoButtonProps> = ({
  variant = 'primary',
  className = '',
  children,
  disabled,
  ...props
}) => {
  const { isLight } = useTheme();

  const variantClasses: Record<NeoVariant, string> = {
    primary: isLight
      ? 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white border border-red-400/70 shadow-[6px_6px_14px_rgba(239,68,68,0.32),-4px_-4px_12px_rgba(255,255,255,0.9),inset_0_1px_1px_rgba(255,255,255,0.4)] hover:shadow-[8px_8px_20px_rgba(239,68,68,0.45),-5px_-5px_14px_rgba(255,255,255,1)]'
      : 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white border border-red-400/70 shadow-[6px_6px_16px_rgba(0,0,0,0.85),-3px_-3px_10px_rgba(239,68,68,0.22),0_0_18px_rgba(239,68,68,0.35)] hover:shadow-[8px_8px_20px_rgba(0,0,0,0.95),0_0_26px_rgba(239,68,68,0.6)]',
    secondary: isLight
      ? 'bg-[#EEF2F7] text-slate-800 border border-white/90 shadow-[6px_6px_14px_rgba(148,163,184,0.36),-6px_-6px_14px_rgba(255,255,255,0.95)] hover:shadow-[8px_8px_18px_rgba(148,163,184,0.45),-8px_-8px_18px_rgba(255,255,255,1)] hover:text-red-600'
      : 'bg-[#131624] text-slate-200 border border-slate-700/80 shadow-[6px_6px_14px_rgba(0,0,0,0.85),-3px_-3px_10px_rgba(255,255,255,0.035)] hover:border-red-500/50 hover:text-white',
    ghost: isLight
      ? 'bg-white/60 text-slate-700 border border-slate-200/80 shadow-[3px_3px_8px_rgba(148,163,184,0.22),-3px_-3px_8px_rgba(255,255,255,0.8)] hover:text-slate-950'
      : 'bg-[#0E1019]/80 text-slate-300 border border-slate-800 shadow-[3px_3px_8px_rgba(0,0,0,0.7)] hover:text-white hover:border-slate-700',
    emerald: isLight
      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border border-emerald-400/60 shadow-[6px_6px_14px_rgba(16,185,129,0.28),-4px_-4px_12px_rgba(255,255,255,0.9)]'
      : 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border border-emerald-400/60 shadow-[6px_6px_16px_rgba(0,0,0,0.85),0_0_18px_rgba(16,185,129,0.35)]',
  };

  return (
    <motion.button
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -2, scale: 1.025 }}
      whileTap={disabled ? undefined : { y: 1, scale: 0.965 }}
      transition={{ type: 'spring', stiffness: 460, damping: 24 }}
      className={`group relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-full font-bold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {/* Framer Specular Sweep Sheen on Hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-[-20deg]"
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </motion.button>
  );
};
