import React from 'react';
import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react';
import type { ScreenView } from '../../types';
import { DataVantaLogo } from '../DataVantaLogo';
import { ThemeToggleButton } from '../ThemeToggleButton';
import { NeoButton } from '../NeoButton';
import { Breadcrumbs } from '../ui/Breadcrumbs';

interface LegalScreenProps {
  docType: 'privacy' | 'terms';
  onNavigate: (screen: ScreenView) => void;
}

const PRIVACY_SECTIONS = [
  {
    heading: '1. Information We Collect',
    body: 'When an employee registers on DataVanta, we store their Full Name, Employee ID, password, and assigned workspace database identifier inside the restricted admin directory (`datavanta_admin`). Uploaded spreadsheets, transformation pipelines, and generated artifacts are stored exclusively inside that employee’s dedicated personal database (`emp_work_<id>`).',
  },
  {
    heading: '2. Database Isolation & Access Grants',
    body: 'Each employee operates within an isolated database schema so records never collide across users. Other employees cannot view or query your works unless you explicitly grant access in your Workspace Access Control settings, and access stops immediately when revoked.',
  },
  {
    heading: '3. Cookies, Local Storage & Analytics',
    body: 'DataVanta uses strictly necessary browser storage (`datavanta_theme`, session authentication state, and cookie preference state) for core functionality. Optional analytics page-view tracking runs only after you select "Accept All" on the Cookie Consent banner.',
  },
  {
    heading: '4. Security & Data Retention',
    body: 'All exported spreadsheets pass through formula-injection sanitization before download, authentication endpoints enforce sliding-window IP rate limits and bot honeypot checks, and production traffic requires HTTPS transport encryption.',
  },
];

const TERMS_SECTIONS = [
  {
    heading: '1. Authorized Corporate Use',
    body: 'DataVanta is provided for legitimate organizational data processing, spreadsheet cleansing, schema profiling, and executive reporting. Users must register with an accurate Name and Employee ID and protect their login credentials.',
  },
  {
    heading: '2. Data Ownership & Sharing Responsibilities',
    body: 'You retain full responsibility for datasets uploaded into your personal database (`emp_work_<id>`). Granting workspace access to a colleague authorizes them to view and reuse works stored in your workspace until you revoke their permission.',
  },
  {
    heading: '3. Deterministic Execution & Formula Safety',
    body: 'All transformation pipelines execute deterministically without arbitrary eval execution on cell formulas. While DataVanta automatically profiles and sanitizes exported spreadsheets, users should verify approved summaries before external regulatory submission.',
  },
  {
    heading: '4. Service Availability & Acceptable Conduct',
    body: 'Automated scraping, credential stuffing, spam form submissions, and unauthorized attempts to bypass workspace isolation or query `datavanta_admin` without Administrator authorization are strictly prohibited.',
  },
];

export const LegalScreen: React.FC<LegalScreenProps> = ({ docType, onNavigate }) => {
  const isPrivacy = docType === 'privacy';
  const sections = isPrivacy ? PRIVACY_SECTIONS : TERMS_SECTIONS;

  return (
    <div className="min-h-screen bg-[#07080D] text-slate-100 flex flex-col font-sans px-4 sm:px-8 py-5">
      <header className="w-full max-w-4xl mx-auto flex items-center justify-between pb-4 border-b border-slate-800/80">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('landing');
          }}
          className="flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-amber-400 rounded-lg"
        >
          <DataVantaLogo size={32} />
          <span className="text-base font-black tracking-tight text-white">DataVanta</span>
        </a>

        <div className="flex items-center gap-3">
          <ThemeToggleButton />
          <NeoButton variant="secondary" onClick={() => onNavigate('landing')} className="px-4 py-1.5 text-xs">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back Home</span>
          </NeoButton>
        </div>
      </header>

      <main id="main-content" className="w-full max-w-4xl mx-auto flex-1 py-8">
        <Breadcrumbs currentScreen={docType} onNavigate={onNavigate} />

        <div className="rounded-[28px] bg-[#0E1019] border border-slate-800/90 p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-red-950/60 border border-red-500/40 text-red-400 flex items-center justify-center shrink-0">
              {isPrivacy ? <ShieldCheck className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Effective Date: December 2026 • DataVanta Enterprise Technologies
              </p>
            </div>
          </div>

          <div className="space-y-5 pt-2">
            {sections.map((sec) => (
              <section key={sec.heading} className="p-5 rounded-2xl bg-[#131624] border border-slate-800/80 space-y-2">
                <h2 className="text-sm font-bold text-white">{sec.heading}</h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{sec.body}</p>
              </section>
            ))}
          </div>

          <nav aria-label="Related legal and workspace links" className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <div className="flex items-center gap-4">
              <a
                href={isPrivacy ? '/terms' : '/privacy'}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(isPrivacy ? 'terms' : 'privacy');
                }}
                className="text-amber-300 hover:underline font-semibold"
              >
                {isPrivacy ? 'Read Terms & Conditions' : 'Read Privacy Policy'}
              </a>
              <a
                href="/login"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('auth');
                }}
                className="text-slate-300 hover:text-white hover:underline font-semibold"
              >
                Employee Login / Sign In
              </a>
            </div>
            <a
              href="/dashboard"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('dashboard');
              }}
              className="text-emerald-400 hover:underline font-semibold"
            >
              Go to Workspace Dashboard →
            </a>
          </nav>
        </div>
      </main>
    </div>
  );
};
