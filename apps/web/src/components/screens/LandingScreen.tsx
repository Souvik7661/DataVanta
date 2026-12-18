import React, { useState, lazy, Suspense } from 'react';
import type { ScreenView, EmployeeSession } from '../../types';
import { motion } from 'framer-motion';
import { ArrowRight, Database, UserPlus } from 'lucide-react';
import { ThemeToggleButton } from '../ThemeToggleButton';
import { NeoButton } from '../NeoButton';
import { DataVantaLogo } from '../DataVantaLogo';
import { MacBookHeroShowcase } from '../landing/MacBookHeroShowcase';
import type { AuthMode } from '../../hooks/useAuthForm';
import { trackEvent } from '../../utils/analytics';

const QuickGuideBookModal = lazy(() =>
  import('../landing/QuickGuideBookModal').then((m) => ({ default: m.QuickGuideBookModal }))
);
const LandingAuthModal = lazy(() =>
  import('../landing/LandingAuthModal').then((m) => ({ default: m.LandingAuthModal }))
);

interface LandingScreenProps {
  onNavigate: (screen: ScreenView) => void;
  onAuthSuccess?: (session: EmployeeSession) => void;
  onOpenCookieSettings?: () => void;
}

const EXCEL_ROWS = [
  ['X_01', 'Y_Alpha', 'Z_98.4'],
  ['X_02', 'Y_Beta', 'Z_94.1'],
  ['X_03', 'Y_Gamma', 'Z_99.8'],
];

const SQL_ROWS = [
  ['Field_X', 'VARCHAR(Y)', 'Policy_Z'],
  ['Key_X', 'INDEXED(Y)', 'Rule_Z'],
  ['Entity_X', 'SHA-256(Y)', 'Audit_Z'],
];

export const LandingScreen: React.FC<LandingScreenProps> = ({
  onNavigate,
  onAuthSuccess,
  onOpenCookieSettings,
}) => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [showGuideModal, setShowGuideModal] = useState(false);

  const openAuth = (mode: AuthMode) => {
    trackEvent(`cta_open_${mode}`, 'landing');
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  return (
    <div className="w-full min-h-screen lg:h-screen lg:max-h-screen lg:overflow-hidden bg-[#07080D] text-slate-100 flex flex-col justify-between font-sans select-none px-4 py-3 sm:px-8 sm:py-3 relative">
      {/* Ambient Radial Lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[360px] bg-gradient-to-b from-red-600/15 via-amber-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[900px] h-[280px] bg-gradient-to-t from-red-600/20 via-orange-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Geometric HUD Reticle Rings */}
      <div className="hidden xl:block absolute top-[16%] left-[6%] w-48 h-48 rounded-full border border-red-500/20 pointer-events-none">
        <div className="w-full h-full rounded-full border-t-2 border-r-2 border-red-500/40 animate-spin [animation-duration:12s]" />
        <div className="absolute inset-4 rounded-full border border-dashed border-red-500/30 animate-spin [animation-duration:8s] [animation-direction:reverse]" />
        <div className="absolute inset-10 rounded-full border border-red-500/20" />
      </div>
      <div className="hidden xl:block absolute top-[16%] right-[6%] w-48 h-48 rounded-full border border-amber-500/20 pointer-events-none">
        <div className="w-full h-full rounded-full border-b-2 border-l-2 border-amber-500/40 animate-spin [animation-duration:14s]" />
        <div className="absolute inset-4 rounded-full border border-dashed border-amber-500/30 animate-spin [animation-duration:9s]" />
        <div className="absolute inset-10 rounded-full border border-amber-500/20" />
      </div>

      {/* Top Navbar */}
      <header className="w-full max-w-7xl mx-auto flex items-center justify-between shrink-0 z-20 pt-1">
        <div className="flex items-center gap-2.5">
          <DataVantaLogo size={34} />
          <span className="text-base font-black tracking-tight text-white">DataVanta</span>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggleButton />
          <a
            href="/login"
            onClick={(e) => {
              e.preventDefault();
              openAuth('login');
            }}
            className="text-xs font-bold text-slate-300 hover:text-white px-2.5 py-1.5 transition-colors"
          >
            Log In
          </a>
          <NeoButton variant="primary" onClick={() => openAuth('signin')} className="px-5 py-1.5 text-xs">
            <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Get Started</span>
          </NeoButton>
        </div>
      </header>

      {/* Main Stage */}
      <main id="main-content" className="w-full max-w-7xl mx-auto my-auto py-2 lg:py-0.5 flex flex-col items-center justify-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-2 space-y-1"
        >
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
            Eliminate Spreadsheet Chaos.{' '}
            <span className="bg-gradient-to-r from-red-500 via-amber-400 to-rose-500 bg-clip-text text-transparent">
              Bridge The Enterprise Data Divide.
            </span>
          </h1>
          <p className="text-xs text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
            Enterprises lose countless hours firefighting broken formulas, unverified Excel sheets, and disconnected SQL silos. DataVanta replaces manual human error with pure deterministic workflows—turning messy tabular chaos into boardroom-ready intelligence.
          </p>
        </motion.div>

        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-center mt-1">
          {/* LEFT NODE: Excel & CSV Source */}
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            whileHover={{ y: -3, scale: 1.02 }}
            className="lg:col-span-3 bg-[#11131C]/90 backdrop-blur-md rounded-[24px] p-3 border border-red-500/50 shadow-[0_0_25px_rgba(239,68,68,0.2)] relative group cursor-pointer"
            onClick={() => openAuth('signin')}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-black text-xs shadow-sm">
                  <span>X</span>
                </div>
                <div>
                  <h3 className="text-xs font-black text-white">Excel & CSV Source</h3>
                  <p className="text-[9px] text-slate-400 font-medium">Tabular Data Input</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-red-950/60 border border-red-500/40 text-red-300 text-[9px] font-bold">
                .xlsx / .csv
              </span>
            </div>

            <div className="p-2 rounded-2xl bg-black/50 border border-red-500/20 space-y-1 text-[9px]">
              <div className="grid grid-cols-3 gap-1 font-bold text-slate-300 pb-1 border-b border-red-500/20">
                {['X', 'Y', 'Z'].map((col, i) => (
                  <span key={col} className={`flex items-center gap-1 font-mono text-red-400 ${i === 2 ? 'text-right justify-end' : ''}`}>
                    {col} <span className="w-1 h-1 rounded-full bg-red-500" />
                  </span>
                ))}
              </div>
              {EXCEL_ROWS.map(([x, y, z]) => (
                <div key={x} className="grid grid-cols-3 gap-1 font-mono text-slate-300 items-center py-0.5">
                  <span className="text-red-300">{x}</span>
                  <span>{y}</span>
                  <span className="text-right text-amber-400 font-bold">{z}</span>
                </div>
              ))}
              <div className="pt-1.5 flex items-end justify-between gap-1 h-6 border-t border-red-500/20">
                {[60, 90, 45, 80, 50, 75, 40].map((h, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: [`${h * 0.35}%`, `${h}%`, `${h * 0.5}%`] }}
                    transition={{ repeat: Infinity, duration: 1.1 + (i % 3) * 0.3, ease: 'easeInOut' }}
                    className="flex-1 bg-gradient-to-t from-red-600 to-rose-500 rounded-t shadow-[0_0_6px_rgba(239,68,68,0.5)]"
                  />
                ))}
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
              <span>Columns: "X", "Y", "Z"</span>
              <span className="font-bold text-red-400 group-hover:text-red-300 flex items-center gap-0.5">
                Ingest <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </motion.div>

          {/* CENTER NODE: Real MacBook Air Photo with Laser Streams */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 flex flex-col items-center justify-center relative"
          >
            <div className="hidden lg:block absolute inset-0 pointer-events-none -z-10">
              <div className="absolute left-[-42px] top-[34%] w-[65px] h-6 flex items-center">
                <div className="w-full h-0.5 bg-red-500/40 relative overflow-hidden">
                  <motion.div
                    animate={{ x: [-20, 65] }}
                    transition={{ repeat: Infinity, duration: 1.4, ease: 'linear' }}
                    className="w-4 h-1 bg-red-500 rounded-full shadow-[0_0_10px_#EF4444]"
                  />
                </div>
                <div className="w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-6 border-l-red-500 -ml-1" />
              </div>
              <div className="absolute right-[-42px] top-[34%] w-[65px] h-6 flex items-center">
                <div className="w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-r-6 border-r-amber-500 -mr-1" />
                <div className="w-full h-0.5 bg-amber-500/40 relative overflow-hidden">
                  <motion.div
                    animate={{ x: [65, -20] }}
                    transition={{ repeat: Infinity, duration: 1.4, ease: 'linear' }}
                    className="w-4 h-1 bg-amber-500 rounded-full shadow-[0_0_10px_#F59E0B]"
                  />
                </div>
              </div>
            </div>

            <MacBookHeroShowcase />
          </motion.div>

          {/* RIGHT NODE: SQL Warehouse */}
          <motion.div
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            whileHover={{ y: -3, scale: 1.02 }}
            className="lg:col-span-3 bg-[#11131C]/90 backdrop-blur-md rounded-[24px] p-3 border border-amber-500/50 shadow-[0_0_25px_rgba(245,158,11,0.2)] relative group cursor-pointer"
            onClick={() => openAuth('signin')}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center font-black shadow-sm">
                  <Database className="w-4 h-4 text-slate-900" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-white">SQL Warehouse</h3>
                  <p className="text-[9px] text-slate-400 font-medium">Relational Schema</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-amber-950/60 border border-amber-500/40 text-amber-300 text-[9px] font-bold">
                MySQL / PostgreSQL
              </span>
            </div>

            <div className="p-2 rounded-2xl bg-black/50 border border-amber-500/20 space-y-1 text-[9px]">
              <div className="grid grid-cols-3 gap-1 font-bold text-slate-300 pb-1 border-b border-amber-500/20">
                <span>Field</span>
                <span>Type</span>
                <span className="text-right">Constraint</span>
              </div>
              {SQL_ROWS.map(([field, type, constraint]) => (
                <div key={field} className="grid grid-cols-3 gap-1 items-center py-0.5 font-mono">
                  <span className="text-slate-200 flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full bg-red-500" /> {field}
                  </span>
                  <span className="text-amber-300">{type}</span>
                  <span className="text-right text-amber-400 font-bold">{constraint}</span>
                </div>
              ))}
              <div className="pt-1 flex items-center justify-between text-[8px] border-t border-amber-500/20">
                <span className="text-slate-400">
                  Database: <strong className="text-amber-300">Production</strong>
                </span>
                <span className="flex items-center gap-1 text-emerald-400 font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Port 3306
                </span>
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
              <span>Schema: "X", "Y", "Z"</span>
              <span className="font-bold text-amber-400 group-hover:text-amber-300 flex items-center gap-0.5">
                Query <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </motion.div>
        </div>
      </main>

      <footer className="w-full max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300 pt-2 border-t border-slate-800/80 shrink-0 z-20">
        <span>DataVanta Enterprise Technologies</span>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-4">
          <a
            href="/privacy"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('privacy');
            }}
            className="hover:text-white underline-offset-4 hover:underline"
          >
            Privacy Policy
          </a>
          <a
            href="/terms"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('terms');
            }}
            className="hover:text-white underline-offset-4 hover:underline"
          >
            Terms &amp; Conditions
          </a>
          <a
            href="/login"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('auth');
            }}
            className="hover:text-white underline-offset-4 hover:underline"
          >
            Employee Portal
          </a>
          {onOpenCookieSettings && (
            <button
              type="button"
              onClick={onOpenCookieSettings}
              className="hover:text-white underline-offset-4 hover:underline cursor-pointer"
            >
              Cookie Preferences
            </button>
          )}
        </nav>
        <span className="text-slate-400">v1.0.0</span>
      </footer>

      <Suspense fallback={null}>
        {showAuthModal && (
          <LandingAuthModal
            open={showAuthModal}
            initialMode={authMode}
            onClose={() => setShowAuthModal(false)}
            onSuccess={(session, mode) => {
              onAuthSuccess?.(session);
              setShowAuthModal(false);
              if (mode === 'signin') {
                setShowGuideModal(true);
              } else {
                onNavigate('dashboard');
              }
            }}
          />
        )}

        {showGuideModal && (
          <QuickGuideBookModal
            open={showGuideModal}
            onFinish={() => {
              setShowGuideModal(false);
              onNavigate('dashboard');
            }}
          />
        )}
      </Suspense>
    </div>
  );
};
