import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from './ThemeContext';

export const ThemeToggleButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { toggleTheme, isLight } = useTheme();
  const [isHovered, setIsHovered] = useState(false);

  // Track & oversized glass lens dimensions matching the reference pin proportions
  // Track: 96px x 32px; Oversized glass bubble: 42px x 42px overhanging top/bottom/ends
  const knobTravel = 60; // left: -4px (Light) -> +56px (Dark)

  return (
    <motion.button
      type="button"
      role="switch"
      aria-checked={!isLight}
      aria-label={`Switch to ${isLight ? 'Sleep (Dark)' : 'Work (Light)'} theme`}
      title={`Switch to ${isLight ? 'Sleep (Dark)' : 'Work (Light)'} theme`}
      onClick={toggleTheme}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileTap={{ scale: 0.95 }}
      className={`relative inline-flex items-center select-none cursor-pointer focus:outline-none my-1.5 mx-2 ${className}`}
      style={{ width: '96px', height: '32px' }}
    >
      {/* Ambient outer radial glow under pill matching active state */}
      <motion.div
        aria-hidden="true"
        animate={{
          opacity: isHovered ? 0.95 : 0.72,
          scale: isHovered ? 1.06 : 1,
          background: isLight
            ? 'radial-gradient(ellipse at 35% 55%, rgba(255, 204, 0, 0.72) 0%, rgba(255, 179, 0, 0.25) 55%, transparent 80%)'
            : 'radial-gradient(ellipse at 65% 55%, rgba(168, 0, 255, 0.78) 0%, rgba(109, 40, 217, 0.35) 55%, transparent 80%)',
        }}
        transition={{ duration: 0.4 }}
        className="pointer-events-none absolute -inset-3 rounded-full blur-md"
      />

      {/* Frosted Glass Pill Track */}
      <motion.div
        animate={{
          boxShadow: isLight
            ? isHovered
              ? '0 8px 26px rgba(255, 196, 0, 0.55), inset 0 1.5px 2px rgba(255, 255, 255, 0.9), inset 0 -1.5px 3px rgba(255, 255, 255, 0.5)'
              : '0 6px 20px rgba(255, 196, 0, 0.4), inset 0 1.5px 2px rgba(255, 255, 255, 0.85), inset 0 -1.5px 3px rgba(255, 255, 255, 0.45)'
            : isHovered
              ? '0 8px 28px rgba(147, 51, 234, 0.65), inset 0 1.5px 2px rgba(255, 255, 255, 0.45), inset 0 -1.5px 3px rgba(139, 92, 246, 0.4)'
              : '0 6px 22px rgba(139, 92, 246, 0.48), inset 0 1.5px 2px rgba(255, 255, 255, 0.35), inset 0 -1.5px 3px rgba(139, 92, 246, 0.35)',
        }}
        transition={{ duration: 0.35 }}
        className="relative w-full h-full rounded-full overflow-hidden backdrop-blur-md"
        style={{
          border: isLight
            ? '1.25px solid rgba(255, 255, 255, 0.78)'
            : '1.25px solid rgba(192, 132, 252, 0.45)',
        }}
      >
        {/* Liquid Core Gradient inside Pill */}
        <motion.div
          aria-hidden="true"
          animate={{
            background: isLight
              ? 'linear-gradient(90deg, #FFD200 0%, #FFC300 52%, rgba(255, 214, 70, 0.45) 88%, rgba(255, 255, 255, 0.25) 100%)'
              : 'linear-gradient(90deg, rgba(67, 56, 202, 0.28) 0%, rgba(109, 40, 217, 0.58) 45%, #8B00FF 82%, #A855F7 100%)',
          }}
          transition={{ duration: 0.4 }}
          className="absolute inset-0"
        />

        {/* Subtle Inner Gloss Highlight across top arc of pill */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 top-[1px] h-[42%] rounded-full bg-gradient-to-b from-white/40 to-transparent"
        />

        {/* State Labels & Crisp Glowing Icons */}
        <div className="relative z-10 w-full h-full flex items-center justify-between px-3">
          {/* Left Side: Sun Icon (Light active) OR "Dark" label (Dark active) */}
          <div className="flex items-center justify-center min-w-[20px]">
            <AnimatePresence mode="wait">
              {isLight ? (
                <motion.svg
                  key="sun-icon"
                  viewBox="0 0 24 24"
                  className="w-4 h-4 text-white drop-shadow-[0_0_6px_rgba(255,255,255,0.95)]"
                  fill="none"
                  initial={{ scale: 0.5, rotate: -45, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  exit={{ scale: 0.5, rotate: 45, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                >
                  <circle cx="12" cy="12" r="4.5" fill="currentColor" />
                  <path
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"
                  />
                </motion.svg>
              ) : (
                <motion.span
                  key="sleep-text"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                  transition={{ duration: 0.2 }}
                  className="text-[12px] font-medium tracking-wide text-white/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)] pl-0.5"
                >
                  Sleep
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {/* Right Side: "Light" label (Light active) OR Crescent Moon Icon (Dark active) */}
          <div className="flex items-center justify-center min-w-[20px]">
            <AnimatePresence mode="wait">
              {isLight ? (
                <motion.span
                  key="work-text"
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 6 }}
                  transition={{ duration: 0.2 }}
                  className="text-[12px] font-medium tracking-wide text-white drop-shadow-[0_1px_3px_rgba(180,120,0,0.35)] pr-0.5"
                >
                  Work
                </motion.span>
              ) : (
                <motion.svg
                  key="moon-icon"
                  viewBox="0 0 24 24"
                  className="w-4 h-4 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.95)]"
                  fill="currentColor"
                  initial={{ scale: 0.5, rotate: 45, opacity: 0 }}
                  animate={{ scale: 1, rotate: -12, opacity: 1 }}
                  exit={{ scale: 0.5, rotate: -45, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                >
                  <path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </motion.svg>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* OVERSIZED TRANSLUCENT 3D GLASS LENS SPHERE (slides cleanly across ends with elastic Framer spring) */}
      <motion.div
        aria-hidden="true"
        animate={{
          x: isLight ? -5 : knobTravel - 5,
          scale: isHovered ? 1.09 : 1,
        }}
        transition={{
          x: { type: 'spring', stiffness: 320, damping: 22, mass: 0.85 },
          scale: { type: 'spring', stiffness: 420, damping: 20 },
        }}
        className="pointer-events-none absolute top-1/2 -translate-y-1/2 left-0 w-[42px] h-[42px] rounded-full z-20"
        style={{
          background: isLight
            ? 'radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.52) 0%, rgba(255, 255, 255, 0.14) 38%, rgba(255, 220, 90, 0.06) 72%, rgba(255, 255, 255, 0.28) 100%)'
            : 'radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.42) 0%, rgba(192, 132, 252, 0.12) 40%, rgba(88, 28, 135, 0.06) 74%, rgba(216, 180, 254, 0.32) 100%)',
          border: isLight
            ? '1.4px solid rgba(255, 255, 255, 0.78)'
            : '1.4px solid rgba(233, 213, 255, 0.55)',
          boxShadow: isLight
            ? 'inset 2px 3px 6px rgba(255, 255, 255, 0.8), inset -3px -4px 8px rgba(180, 130, 0, 0.18), 0 6px 16px rgba(0, 0, 0, 0.22)'
            : 'inset 2px 3px 6px rgba(255, 255, 255, 0.52), inset -3px -4px 8px rgba(45, 0, 95, 0.45), 0 6px 18px rgba(0, 0, 0, 0.55), 0 0 14px rgba(168, 85, 247, 0.45)',
          backdropFilter: 'blur(2.5px)',
        }}
      >
        {/* Top curved specular lens glint */}
        <div
          className="absolute top-[4px] left-[7px] w-[16px] h-[7px] rounded-full bg-white/55 blur-[0.6px] -rotate-18"
        />
        {/* Bottom rim bounce light */}
        <div
          className="absolute bottom-[3px] right-[7px] w-[14px] h-[4px] rounded-full bg-white/30 blur-[0.8px] -rotate-12"
        />
      </motion.div>
    </motion.button>
  );
};
