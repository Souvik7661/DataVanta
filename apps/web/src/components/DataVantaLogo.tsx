import React, { useId } from 'react';
import { motion } from 'framer-motion';

interface DataVantaLogoProps {
  /** Pixel width & height of the square badge */
  size?: number;
  className?: string;
  /** Enables continuous ambient idle animation (default: true) */
  animated?: boolean;
}

interface PixelSpec {
  x: number;
  y: number;
  s: number;
  tone: 'gold' | 'purple' | 'violet';
  delay: number;
  driftX: number;
  driftY: number;
}

const PIXEL_TILES: PixelSpec[] = [
  { x: 19, y: 31, s: 4.5, tone: 'gold', delay: 0.0, driftX: 1.4, driftY: -1.6 },
  { x: 26, y: 27, s: 5.5, tone: 'purple', delay: 0.3, driftX: -1.0, driftY: 1.5 },
  { x: 35, y: 23, s: 4.2, tone: 'violet', delay: 0.6, driftX: 1.2, driftY: -1.1 },
  { x: 33, y: 31, s: 8.2, tone: 'gold', delay: 0.15, driftX: 1.8, driftY: -1.2 },
  { x: 20, y: 40, s: 4.2, tone: 'violet', delay: 0.45, driftX: -1.2, driftY: -1.4 },
  { x: 26, y: 44, s: 7.4, tone: 'purple', delay: 0.25, driftX: 1.1, driftY: 1.6 },
  { x: 42, y: 39, s: 7.2, tone: 'gold', delay: 0.5, driftX: 1.6, driftY: -1.0 },
  { x: 22, y: 54, s: 4.5, tone: 'violet', delay: 0.7, driftX: -1.3, driftY: 1.1 },
  { x: 35, y: 49, s: 8.2, tone: 'purple', delay: 0.1, driftX: 1.5, driftY: 1.2 },
  { x: 29, y: 62, s: 5.2, tone: 'violet', delay: 0.4, driftX: 1.0, driftY: -1.5 },
];

const CHART_BARS = [
  { x: 42.5, y: 64.5, h: 12.5, delay: 0.08 },
  { x: 50.0, y: 56.5, h: 17.5, delay: 0.18 },
  { x: 57.5, y: 49.0, h: 21.0, delay: 0.28 },
  { x: 65.0, y: 41.5, h: 24.5, delay: 0.38 },
];

export const DataVantaLogo: React.FC<DataVantaLogoProps> = ({
  size = 34,
  className = '',
  animated = true,
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `dp-bg-${uid}`;
  const rimId = `dp-rim-${uid}`;
  const dGradId = `dp-d-${uid}`;
  const dSpecId = `dp-dspec-${uid}`;
  const goldId = `dp-gold-${uid}`;
  const purpleId = `dp-purple-${uid}`;
  const violetId = `dp-violet-${uid}`;
  const glowId = `dp-glow-${uid}`;

  const getPixelFill = (tone: PixelSpec['tone']) => {
    if (tone === 'gold') return `url(#${goldId})`;
    if (tone === 'purple') return `url(#${purpleId})`;
    return `url(#${violetId})`;
  };

  return (
    <motion.div
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      initial={animated ? { scale: 0.9, opacity: 0 } : false}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.08, rotate: 1.5 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 320, damping: 20 }}
    >
      {/* Ambient aura behind the glassmorphic badge */}
      {animated && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 rounded-[24%] blur-md pointer-events-none"
          style={{
            background:
              'linear-gradient(135deg, rgba(124,58,237,0.45) 0%, rgba(245,158,11,0.38) 100%)',
          }}
          animate={{ opacity: [0.45, 0.78, 0.45], scale: [0.96, 1.04, 0.96] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 w-full h-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.55)]"
        role="img"
        aria-label="DataVanta Logo"
      >
        <defs>
          <radialGradient id={bgId} cx="32%" cy="78%" r="85%">
            <stop offset="0%" stopColor="#2E1065" />
            <stop offset="48%" stopColor="#120E24" />
            <stop offset="100%" stopColor="#090812" />
          </radialGradient>

          <linearGradient id={rimId} x1="12" y1="108" x2="108" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="45%" stopColor="#6D28D9" stopOpacity="0.65" />
            <stop offset="75%" stopColor="#F59E0B" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FDE68A" />
          </linearGradient>

          <linearGradient id={dGradId} x1="42" y1="92" x2="88" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5B21B6" />
            <stop offset="48%" stopColor="#7C3AED" />
            <stop offset="82%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#E9D5FF" />
          </linearGradient>

          <linearGradient id={dSpecId} x1="42" y1="26" x2="88" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.85" />
            <stop offset="35%" stopColor="#C084FC" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.2" />
          </linearGradient>

          <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>

          <linearGradient id={purpleId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>

          <linearGradient id={violetId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9333EA" />
            <stop offset="100%" stopColor="#4C1D95" />
          </linearGradient>

          <filter id={glowId} x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="2.2" floodColor="#F59E0B" floodOpacity="0.5" />
          </filter>
        </defs>

        {/* Glassmorphic Rounded Square Container */}
        <rect
          x="8"
          y="8"
          width="104"
          height="104"
          rx="25"
          fill={`url(#${bgId})`}
          stroke={`url(#${rimId})`}
          strokeWidth="2.2"
        />

        {/* Subtle inner glass highlight */}
        <rect
          x="10"
          y="10"
          width="100"
          height="100"
          rx="23"
          stroke="#FFFFFF"
          strokeOpacity="0.08"
          strokeWidth="1"
        />

        {/* Sculpted Ribbon "D" Shape */}
        <motion.path
          d="M 42 26 L 61 26 C 80 26, 90 40, 90 59 C 90 78, 80 92, 61 92 L 42 92 C 51 83, 57 76, 61 76 C 72 76, 77 69, 77 59 C 77 49, 72 41, 61 41 C 55 41, 49 34, 42 26 Z"
          fill={`url(#${dGradId})`}
          stroke={`url(#${dSpecId})`}
          strokeWidth="1.2"
          initial={animated ? { opacity: 0, x: 5 } : false}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />

        {/* Floating Dissolving Data Squares */}
        {PIXEL_TILES.map((p, idx) => (
          <motion.rect
            key={idx}
            x={p.x}
            y={p.y}
            width={p.s}
            height={p.s}
            rx={1.5}
            fill={getPixelFill(p.tone)}
            initial={animated ? { opacity: 0.35, scale: 0.85 } : false}
            animate={
              animated
                ? {
                    x: [0, p.driftX, 0],
                    y: [0, p.driftY, 0],
                    opacity: [0.75, 1, 0.75],
                    scale: [0.95, 1.06, 0.95],
                  }
                : { opacity: 0.95 }
            }
            transition={{
              duration: 2.8 + (idx % 3) * 0.45,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}

        {/* 4 Ascending Golden Analytics Bars */}
        {CHART_BARS.map((bar, idx) => (
          <motion.rect
            key={idx}
            x={bar.x}
            y={bar.y}
            width="5.2"
            height={bar.h}
            rx="1.6"
            fill={`url(#${goldId})`}
            filter={`url(#${glowId})`}
            style={{ originY: `${bar.y + bar.h}px` }}
            initial={animated ? { scaleY: 0.15, opacity: 0 } : false}
            animate={
              animated
                ? {
                    scaleY: [1, 1.07, 1],
                    opacity: 1,
                  }
                : { opacity: 1 }
            }
            transition={
              animated
                ? {
                    opacity: { duration: 0.35, delay: bar.delay },
                    scaleY: {
                      duration: 2.2,
                      delay: bar.delay,
                      repeat: Infinity,
                      repeatType: 'reverse',
                      ease: 'easeInOut',
                    },
                  }
                : undefined
            }
          />
        ))}

        {/* Sweeping Golden Upward Trajectory Arrow */}
        <g filter={`url(#${glowId})`}>
          <motion.path
            d="M 27 86 Q 59 75 88 49"
            stroke={`url(#${goldId})`}
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
            initial={animated ? { pathLength: 0, opacity: 0 } : false}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
          />
          <motion.path
            d="M 81 45 L 96 42 L 92 56 L 87.5 49.5 Z"
            fill={`url(#${goldId})`}
            initial={animated ? { opacity: 0, scale: 0.5 } : false}
            animate={
              animated
                ? { opacity: 1, scale: 1, x: [0, 1.4, 0], y: [0, -1.2, 0] }
                : { opacity: 1, scale: 1 }
            }
            transition={{
              opacity: { duration: 0.3, delay: 0.45 },
              scale: { duration: 0.35, delay: 0.45 },
              x: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
              y: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
            }}
          />
        </g>
      </svg>
    </motion.div>
  );
};
