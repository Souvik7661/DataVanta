import React, { useState } from 'react';
import { motion } from 'framer-motion';

const KPI_TILES = [
  { label: 'Total Sales', badge: '▲ 14.8%', badgeCls: 'text-emerald-400', value: '₹84,200', valueCls: 'text-white', border: 'border-amber-500/35' },
  { label: 'Total Orders', badge: '100% OK', badgeCls: 'text-amber-400 font-bold', value: '1,245', valueCls: 'text-white', border: 'border-red-500/35' },
  { label: 'Data Quality', badge: 'Zero Leaks', badgeCls: 'text-red-400', value: '99.8%', valueCls: 'text-amber-300', border: 'border-red-500/35' },
  { label: 'SQL Warehouse', badge: 'Port 3306', badgeCls: 'text-emerald-400', value: 'MySQL Synced', valueCls: 'text-emerald-300', border: 'border-emerald-500/35' },
];

const REGIONAL_BARS = [
  { label: 'NA', range: ['78%', '92%', '78%'], duration: 2, cls: 'from-red-600 via-rose-500 to-amber-400' },
  { label: 'EMEA', range: ['58%', '70%', '58%'], duration: 2.2, cls: 'from-red-600 to-amber-400' },
  { label: 'APAC', range: ['70%', '84%', '70%'], duration: 1.8, cls: 'from-red-600 via-rose-500 to-amber-400' },
  { label: 'LATAM', range: ['42%', '54%', '42%'], duration: 2.4, cls: 'from-red-600 to-rose-500' },
];

const SPLINE_PATHS: Record<1 | 2 | 3, { area: string; line: string }> = {
  1: {
    area: 'M 10 65 Q 40 40, 70 25 T 130 50 T 190 15 L 230 35 L 230 70 L 10 70 Z',
    line: 'M 10 65 Q 40 40, 70 25 T 130 50 T 190 15 L 230 35',
  },
  2: {
    area: 'M 10 55 Q 50 25, 85 40 T 145 20 T 200 30 L 230 18 L 230 70 L 10 70 Z',
    line: 'M 10 55 Q 50 25, 85 40 T 145 20 T 200 30 L 230 18',
  },
  3: {
    area: 'M 10 40 Q 45 55, 85 20 T 145 35 T 195 12 L 230 22 L 230 70 L 10 70 Z',
    line: 'M 10 40 Q 45 55, 85 20 T 145 35 T 195 12 L 230 22',
  },
};

export const MacBookHeroShowcase: React.FC = () => {
  const [activePbiPage, setActivePbiPage] = useState<1 | 2 | 3>(1);
  const currentPath = SPLINE_PATHS[activePbiPage];

  return (
    <div className="w-full max-w-[390px] sm:max-w-[430px] xl:max-w-[455px] mx-auto relative text-left select-none">
      <div className="relative w-full">
        <img
          src="/macbook-air-real.webp"
          width={864}
          height={895}
          fetchPriority="high"
          decoding="async"
          alt="Space Gray MacBook Air held in hand displaying DataVanta Power BI Executive Dashboard"
          className="w-full h-auto block pointer-events-none drop-shadow-[0_24px_45px_rgba(0,0,0,0.65)]"
        />

        {/* Screen Overlay positioned inside MacBook Air bezel */}
        <div
          className="macbook-screen-dark absolute overflow-hidden bg-[#080A10] rounded-[4px]"
          style={{ left: '19.56%', top: '5.81%', width: '62.73%', height: '42.79%' }}
        >
          <div
            className="flex flex-col justify-between p-2.5 text-slate-100"
            style={{ width: '142.86%', height: '142.86%', transform: 'scale(0.7)', transformOrigin: 'top left' }}
          >
            {/* Top Navigation Bar */}
            <div className="flex items-center justify-between pb-1 border-b border-slate-800/90 text-[7px] sm:text-[8px] shrink-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <div className="flex items-center gap-0.5 shrink-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                </div>
                <div className="flex items-center gap-1 font-semibold text-slate-300 truncate">
                  <div className="w-2.5 h-2.5 bg-gradient-to-tr from-amber-500 to-yellow-300 rounded-[2px] flex items-end justify-center gap-[1px] p-[2px] shrink-0">
                    <div className="w-[1.5px] h-1 bg-slate-950" />
                    <div className="w-[1.5px] h-1.5 bg-slate-950" />
                    <div className="w-[1.5px] h-1 bg-slate-950" />
                  </div>
                  <span className="font-bold text-amber-400 truncate">Power BI Report</span>
                  <span className="text-slate-600 hidden sm:inline">/</span>
                  <span className="font-mono text-slate-400 hidden sm:inline truncate">
                    Executive Sales & Operations.pbix
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="font-bold text-emerald-400">DirectSync Active</span>
              </div>
            </div>

            {/* KPI Tiles */}
            <div className="grid grid-cols-4 gap-1 my-1 shrink-0">
              {KPI_TILES.map((tile) => (
                <div key={tile.label} className={`p-1 rounded bg-[#0E111C] border ${tile.border}`}>
                  <div className="flex items-center justify-between text-[5.5px] text-slate-400 uppercase font-bold">
                    <span>{tile.label}</span>
                    <span className={tile.badgeCls}>{tile.badge}</span>
                  </div>
                  <div className={`text-[9px] sm:text-[10px] font-black tracking-tight mt-0.5 truncate ${tile.valueCls}`}>
                    {tile.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-12 gap-1 flex-1 min-h-0">
              {/* Spline Curve */}
              <div className="col-span-5 bg-[#0D0F18] p-1 rounded border border-slate-800 flex flex-col justify-between min-h-0">
                <div className="flex items-center justify-between text-[6px] sm:text-[7px] font-bold text-slate-300">
                  <span className="truncate">Revenue Velocity (Monthly)</span>
                  <span className="text-amber-400 font-mono shrink-0">₹84.2K</span>
                </div>
                <div className="relative w-full flex-1 min-h-[38px] my-0.5">
                  <svg viewBox="0 0 240 80" preserveAspectRatio="none" className="w-full h-full overflow-visible">
                    <defs>
                      <linearGradient id="pbiGlowGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#EF4444" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    {[20, 45, 70].map((y) => (
                      <line key={y} x1="10" y1={y} x2="230" y2={y} stroke="#1F2433" strokeDasharray={y < 70 ? '3 3' : undefined} strokeWidth="0.8" />
                    ))}
                    <path d={currentPath.area} fill="url(#pbiGlowGradient)" />
                    <path d={currentPath.line} fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
                    <circle cx="190" cy="15" r="3" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.2" />
                  </svg>
                </div>
                <div className="flex items-center justify-between text-[5.5px] text-slate-500 font-mono">
                  {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((m) => <span key={m}>{m}</span>)}
                </div>
              </div>

              {/* Regional Bars */}
              <div className="col-span-4 bg-[#0D0F18] p-1 rounded border border-slate-800 flex flex-col justify-between min-h-0">
                <div className="flex items-center justify-between text-[6px] sm:text-[7px] font-bold text-slate-300">
                  <span>Regional Units</span>
                  <span className="text-red-400 font-mono">1,420 Max</span>
                </div>
                <div className="flex items-end justify-between gap-1 flex-1 pt-1 px-0.5 min-h-[38px]">
                  {REGIONAL_BARS.map((bar) => (
                    <div key={bar.label} className="flex-1 flex flex-col items-center gap-0.5 h-full justify-end">
                      <motion.div
                        animate={{ height: bar.range }}
                        transition={{ repeat: Infinity, duration: bar.duration, ease: 'easeInOut' }}
                        className={`w-full bg-gradient-to-t ${bar.cls} rounded-t`}
                      />
                      <span className="text-[5.5px] font-mono text-slate-400">{bar.label}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between text-[5.5px] text-slate-400 font-mono pt-0.5 border-t border-slate-800">
                  <span>Units Total: 4,050</span>
                  <span className="text-emerald-400">100% Verified</span>
                </div>
              </div>

              {/* Channel SOV Donut */}
              <div className="col-span-3 bg-[#0D0F18] p-1 rounded border border-slate-800 flex flex-col justify-between items-center min-h-0">
                <div className="w-full flex items-center justify-between text-[6px] sm:text-[7px] font-bold text-slate-300">
                  <span>Channel SOV</span>
                  <span className="text-amber-400">3 Tiers</span>
                </div>
                <div className="relative w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center my-auto">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    <circle cx="50" cy="50" r="36" fill="none" stroke="#161926" strokeWidth="12" />
                    <circle cx="50" cy="50" r="36" fill="none" stroke="#F59E0B" strokeWidth="12" strokeDasharray="226.19" strokeDashoffset="124.4" strokeLinecap="round" />
                    <circle cx="50" cy="50" r="36" fill="none" stroke="#EF4444" strokeWidth="12" strokeDasharray="226.19" strokeDashoffset="147.0" strokeLinecap="round" />
                    <circle cx="50" cy="50" r="36" fill="none" stroke="#06B6D4" strokeWidth="12" strokeDasharray="226.19" strokeDashoffset="180.9" strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[8px] font-black text-amber-400 leading-none">99.8%</span>
                    <span className="text-[4.5px] text-slate-400 uppercase font-bold">Integrity</span>
                  </div>
                </div>
                <div className="w-full flex items-center justify-between text-[5px] sm:text-[5.5px] text-slate-400 font-mono">
                  <span className="text-amber-400 font-bold">■ Direct</span>
                  <span className="text-red-400 font-bold">■ SQL</span>
                  <span className="text-cyan-400 font-bold">■ Auto</span>
                </div>
              </div>
            </div>

            {/* Bottom Page Tabs */}
            <div className="flex items-center justify-between pt-1 mt-1 border-t border-slate-800 text-[6px] sm:text-[7px] shrink-0">
              <div className="flex items-center gap-1 font-semibold">
                {([
                  [1, 'Page 1: Executive KPI'],
                  [2, 'Page 2: Regional Matrix'],
                  [3, 'Page 3: Data Quality Audit'],
                ] as const).map(([pg, label]) => (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => setActivePbiPage(pg)}
                    className={`px-1.5 py-0.5 rounded cursor-pointer transition-colors ${pg === 3 ? 'hidden sm:inline' : ''} ${
                      activePbiPage === pg
                        ? 'bg-amber-500/20 text-amber-300 border-b border-amber-400 font-bold'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span className="text-amber-400 font-bold flex items-center gap-0.5">
                <span>⚡</span> DirectSync Connected
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
