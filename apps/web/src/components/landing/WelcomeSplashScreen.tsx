import React, { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { DataVantaLogo } from '../DataVantaLogo';

interface WelcomeSplashScreenProps {
  onComplete: () => void;
  durationMs?: number;
}

const CRYSTAL_SHARDS = [
  {
    id: 'shard-tl',
    className: 'top-[8%] left-[7%] w-64 h-64 rounded-[44px] bg-gradient-to-br from-violet-500/65 via-fuchsia-500/40 to-transparent',
    initRotate: 18,
    dx: 48,
    dy: -32,
    duration: 6.8,
  },
  {
    id: 'shard-tr',
    className: 'top-[12%] right-[8%] w-72 h-72 rounded-full bg-gradient-to-bl from-amber-400/60 via-orange-500/35 to-transparent',
    initRotate: -16,
    dx: -44,
    dy: 36,
    duration: 7.4,
  },
  {
    id: 'shard-bl',
    className: 'bottom-[10%] left-[12%] w-80 h-56 rounded-[52px] bg-gradient-to-tr from-rose-500/55 via-red-500/35 to-transparent',
    initRotate: -22,
    dx: 38,
    dy: -40,
    duration: 8.2,
  },
  {
    id: 'shard-br',
    className: 'bottom-[12%] right-[10%] w-64 h-64 rounded-[40px] bg-gradient-to-tl from-cyan-400/50 via-violet-500/40 to-transparent',
    initRotate: 26,
    dx: -46,
    dy: -30,
    duration: 7.0,
  },
];

const MICRO_NODES = [
  { id: 'n1', left: '14%', top: '24%', delay: 0.1, dy: -26, tone: 'bg-amber-300' },
  { id: 'n2', left: '26%', top: '70%', delay: 0.35, dy: 24, tone: 'bg-violet-300' },
  { id: 'n3', left: '72%', top: '22%', delay: 0.2, dy: -22, tone: 'bg-cyan-300' },
  { id: 'n4', left: '84%', top: '62%', delay: 0.5, dy: 20, tone: 'bg-amber-300' },
  { id: 'n5', left: '42%', top: '16%', delay: 0.25, dy: -18, tone: 'bg-rose-300' },
  { id: 'n6', left: '62%', top: '80%', delay: 0.6, dy: 22, tone: 'bg-violet-300' },
];

export const WelcomeSplashScreen: React.FC<WelcomeSplashScreenProps> = ({
  onComplete,
  durationMs = 2000,
}) => {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const timer = setTimeout(onComplete, durationMs + 200);
    return () => clearTimeout(timer);
  }, [onComplete, durationMs]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03, filter: 'blur(8px)' }}
      transition={{ duration: 0.45, ease: 'easeInOut' }}
      className="fixed inset-0 z-[120] w-screen h-dvh min-h-screen bg-[#06070C] text-slate-100 overflow-hidden select-none font-sans"
    >
      {/* Layer 1: High-Contrast Crisp Architectural Lines & Kinetic Light Geometry (Refracts Through Glass) */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Moving crisp architectural grid */}
        <motion.div
          animate={prefersReducedMotion ? undefined : { backgroundPosition: ['0px 0px', '64px 64px'] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />

        {/* Crisp luminous crystal shapes positioned across the whole screen */}
        {CRYSTAL_SHARDS.map((shard) => (
          <motion.div
            key={shard.id}
            initial={{ rotate: shard.initRotate, scale: 0.94 }}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    x: [0, shard.dx, 0],
                    y: [0, shard.dy, 0],
                    rotate: [shard.initRotate, shard.initRotate + 18, shard.initRotate],
                    scale: [0.94, 1.08, 0.94],
                  }
            }
            transition={{ duration: shard.duration, repeat: Infinity, ease: 'easeInOut' }}
            className={`absolute ${shard.className} blur-xl opacity-85`}
          />
        ))}

        {/* Diagonal neon-gold & violet light ribbon cutting cleanly behind the frosted glass */}
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : { x: ['-8%', '8%', '-8%'], opacity: [0.55, 0.85, 0.55] }
          }
          transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/2 left-[-15%] right-[-15%] h-40 -translate-y-1/2 -rotate-12 bg-gradient-to-r from-violet-500/45 via-rose-500/40 to-amber-400/45 blur-xl"
        />
      </div>

      {/* Layer 2: Edge-to-Edge Full-Viewport Frosted Glassmorphism Canopy */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-white/[0.10] via-[#0B0E1A]/42 to-white/[0.08] backdrop-blur-lg pointer-events-none"
      />

      {/* Visible Full-Width Frosted Refraction Ribbons (highlights clear glass pane layers across the viewport) */}
      <motion.div
        aria-hidden="true"
        animate={prefersReducedMotion ? undefined : { x: ['-3%', '3%', '-3%'] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[18%] -left-12 -right-12 h-32 -rotate-3 bg-white/[0.05] backdrop-blur-xl border-y border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.28)] pointer-events-none"
      />
      <motion.div
        aria-hidden="true"
        animate={prefersReducedMotion ? undefined : { x: ['3%', '-3%', '3%'] }}
        transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-[19%] -left-12 -right-12 h-28 rotate-2 bg-white/[0.045] backdrop-blur-xl border-y border-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.22)] pointer-events-none"
      />

      {/* Specular Diagonal Glass Glint Sweeping Full-Screen */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          animate={{ x: ['-120%', '145%'] }}
          transition={{ duration: 2.3, repeat: Infinity, repeatDelay: 1.1, ease: 'easeInOut' }}
          className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.14] to-transparent -skew-x-12 pointer-events-none"
        />
      )}

      {/* Floating Micro Particle Nodes Across Viewport */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        {MICRO_NODES.map((node) => (
          <motion.span
            key={node.id}
            style={{ left: node.left, top: node.top }}
            animate={
              prefersReducedMotion
                ? { opacity: 0.5 }
                : { y: [0, node.dy, 0], opacity: [0.3, 0.9, 0.3], scale: [0.85, 1.35, 0.85] }
            }
            transition={{
              duration: 3.2,
              delay: node.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className={`absolute w-2.5 h-2.5 rounded-full ${node.tone} shadow-[0_0_16px_rgba(255,255,255,0.65)]`}
          />
        ))}
      </div>

      {/* Layer 3: Full-Viewport Kinetic Content Composition (No Box Container) */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-between px-6 sm:px-14 py-9 sm:py-14">
        {/* Top Edge-Spanning Glass Header Bar */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="w-full max-w-6xl flex items-center justify-between px-5 py-3 rounded-2xl bg-white/[0.08] backdrop-blur-xl border border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_12px_32px_rgba(0,0,0,0.35)] text-xs font-semibold text-slate-100"
        >
          <span className="inline-flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)] animate-pulse" />
            <span>Isolated Enterprise Runtime</span>
          </span>
          <span className="hidden sm:inline text-slate-300 font-medium">
            Zero-Cross-Leak Architecture
          </span>
        </motion.div>

        {/* Center Hero Stage: Floating Frosted Glass + Neomorphic Sculpted Logo Pedestal */}
        <div className="flex flex-col items-center text-center max-w-4xl w-full space-y-7">
          <div className="relative flex items-center justify-center">
            {/* Outer Orbital Kinetic Ring */}
            {!prefersReducedMotion && (
              <motion.div
                aria-hidden="true"
                animate={{ rotate: 360 }}
                transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
                className="absolute w-56 h-56 sm:w-64 sm:h-64 rounded-full border border-dashed border-white/30"
              >
                <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.95)]" />
              </motion.div>
            )}

            {/* Inner Counter-Rotating Frosted Halo */}
            {!prefersReducedMotion && (
              <motion.div
                aria-hidden="true"
                animate={{ rotate: -360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="absolute w-44 h-44 sm:w-48 sm:h-48 rounded-full border border-violet-300/45"
              >
                <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-violet-400 shadow-[0_0_14px_rgba(167,139,250,0.95)]" />
              </motion.div>
            )}

            {/* Translucent Frosted Glass + Neomorphic Sculpted Medallion */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { scale: 0.6, opacity: 0, y: 24, rotate: -6 }}
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { scale: 1, opacity: 1, y: [0, -8, 0], rotate: 0 }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.35 }
                  : {
                      scale: { type: 'spring', stiffness: 220, damping: 16 },
                      rotate: { type: 'spring', stiffness: 180, damping: 18 },
                      opacity: { duration: 0.4 },
                      y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 },
                    }
              }
              className="relative p-6 sm:p-8 rounded-[36px] bg-white/[0.12] backdrop-blur-2xl border border-white/35
                         shadow-[20px_20px_48px_rgba(0,0,0,0.75),-10px_-10px_28px_rgba(255,255,255,0.09),inset_0_1.5px_1px_rgba(255,255,255,0.48)]"
            >
              <DataVantaLogo size={112} />
            </motion.div>
          </div>

          {/* Kinetic Title & Tagline (No Studio Pill Badge) */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 22, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-3"
          >
            <h1 className="text-5xl sm:text-7xl font-black tracking-tight text-white drop-shadow-[0_8px_28px_rgba(0,0,0,0.65)]">
              DataVanta
            </h1>
            <motion.p
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28 }}
              className="text-sm sm:text-lg text-slate-100/90 font-medium max-w-2xl mx-auto"
            >
              Corporate Data Operations &amp; Isolated Workspace Engine
            </motion.p>
          </motion.div>
        </div>

        {/* Bottom Wide Frosted Glass Bar & 2-Second Kinetic Progress Track */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' }}
          className="w-full max-w-2xl px-6 py-4 rounded-3xl bg-white/[0.08] backdrop-blur-xl border border-white/25
                     shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_18px_40px_rgba(0,0,0,0.5)] space-y-3"
        >
          <div
            role="progressbar"
            aria-label="Loading DataVanta workspace"
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full h-4 rounded-full p-1 bg-black/45 border border-white/20
                       shadow-[inset_4px_4px_10px_rgba(0,0,0,0.9),inset_-2px_-2px_8px_rgba(255,255,255,0.08)] overflow-hidden"
          >
            <motion.div
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: durationMs / 1000, ease: [0.4, 0, 0.2, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-violet-500 via-rose-500 to-amber-400
                         shadow-[0_0_22px_rgba(245,158,11,0.85)] relative overflow-hidden"
            >
              {!prefersReducedMotion && (
                <motion.div
                  aria-hidden="true"
                  animate={{ x: ['-100%', '220%'] }}
                  transition={{ duration: 0.95, repeat: Infinity, ease: 'linear' }}
                  className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/65 to-transparent"
                />
              )}
            </motion.div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-100/95">
            <span className="inline-flex items-center gap-2 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>Preparing workspace...</span>
            </span>
            <motion.button
              type="button"
              whileHover={prefersReducedMotion ? undefined : { x: 2, scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={onComplete}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/[0.14] hover:bg-white/[0.24] border border-white/30 backdrop-blur-lg font-bold text-amber-300 hover:text-white transition-colors cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
            >
              <span>Enter</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};
