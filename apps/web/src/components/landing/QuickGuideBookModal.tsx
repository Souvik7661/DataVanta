import React, { useState } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import {
  X,
  ArrowLeft,
  ArrowRight,
  FileSpreadsheet,
  Sparkles,
  ShieldCheck,
  BarChart3,
  Check,
  Cpu,
  Lock,
  CheckCircle2,
  type LucideIcon,
} from 'lucide-react';

interface ChapterSpec {
  page: number;
  chapterLabel: string;
  title: string;
  body: string;
  badgeText: string;
  icon: LucideIcon;
  iconBg: string;
  chapterTextCls: string;
  calloutCls: string;
  calloutIcon: LucideIcon;
  calloutIconCls: string;
}

const GUIDE_CHAPTERS: ChapterSpec[] = [
  {
    page: 1,
    chapterLabel: 'Chapter 01',
    title: 'Universal Ingestion & Auto-Delimit',
    body: 'DataVanta ingests Excel workbooks (.xlsx, .xls), CSV/TSV sheets, JSON records, and pasted spreadsheet tables without manual encoding adjustments. The profiler scans every column for null distributions, duplicates, and type mismatches instantly.',
    badgeText: 'Guaranteed 100% data integrity with zero runtime code execution on your source records.',
    icon: FileSpreadsheet,
    iconBg: 'from-emerald-600 to-teal-500 text-white',
    chapterTextCls: 'text-emerald-800',
    calloutCls: 'bg-amber-50/80 border-amber-200/80 text-amber-900',
    calloutIcon: Check,
    calloutIconCls: 'text-emerald-600',
  },
  {
    page: 2,
    chapterLabel: 'Chapter 02',
    title: 'Natural Language AI Planning',
    body: 'Simply state your goals in plain English: "Clean duplicates, trim whitespace, standardize dates, and compute summary metrics." The AI synthesizes a structured, inspectable DAG workflow without ever running unreviewed code on raw data.',
    badgeText: 'Strict separation of concerns: AI designs the plan, deterministic math executes the pipeline.',
    icon: Sparkles,
    iconBg: 'from-purple-600 to-indigo-600 text-white',
    chapterTextCls: 'text-purple-800',
    calloutCls: 'bg-purple-50/80 border-purple-200/80 text-purple-900',
    calloutIcon: Cpu,
    calloutIconCls: 'text-purple-600',
  },
  {
    page: 3,
    chapterLabel: 'Chapter 03',
    title: 'Cryptographic Sign-Off Gate',
    body: 'No pipeline executes without your explicit sign-off. Every workflow proposal generates a unique SHA-256 fingerprint, and outputs are protected by spreadsheet formula injection guards (=, +, -, @).',
    badgeText: 'Enterprise auditability with end-to-end verification on every clean deliverable.',
    icon: ShieldCheck,
    iconBg: 'from-rose-600 to-red-600 text-white',
    chapterTextCls: 'text-rose-800',
    calloutCls: 'bg-rose-50/80 border-rose-200/80 text-rose-900',
    calloutIcon: Lock,
    calloutIconCls: 'text-rose-600',
  },
  {
    page: 4,
    chapterLabel: 'Chapter 04',
    title: 'Clean Reader, Power BI & Exports',
    body: 'Inspect cleaned rows and summary metrics directly inside the built-in Output Reader, then download styled Excel (.xlsx), clean UTF-8 CSV, or valid PDF audit certificates ready for Microsoft Power BI and SQL warehouses.',
    badgeText: 'Your workspace is verified and ready—click below to open your dashboard.',
    icon: BarChart3,
    iconBg: 'from-amber-500 to-yellow-400 text-slate-950',
    chapterTextCls: 'text-amber-800',
    calloutCls: 'bg-amber-50/80 border-amber-200/80 text-amber-900',
    calloutIcon: CheckCircle2,
    calloutIconCls: 'text-amber-600',
  },
];

const bookPageVariants: Variants = {
  enter: (direction: number) => ({
    rotateY: direction > 0 ? 85 : -85,
    opacity: 0,
    transformOrigin: direction > 0 ? 'left center' : 'right center',
    scale: 0.96,
    boxShadow: direction > 0 ? '-25px 0 35px rgba(0,0,0,0.5)' : '25px 0 35px rgba(0,0,0,0.5)',
  }),
  center: {
    rotateY: 0,
    opacity: 1,
    transformOrigin: 'center center',
    scale: 1,
    boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
    transition: { duration: 0.55, ease: 'easeOut' },
  },
  exit: (direction: number) => ({
    rotateY: direction > 0 ? -85 : 85,
    opacity: 0,
    transformOrigin: direction > 0 ? 'right center' : 'left center',
    scale: 0.96,
    boxShadow: direction > 0 ? '25px 0 35px rgba(0,0,0,0.5)' : '-25px 0 35px rgba(0,0,0,0.5)',
    transition: { duration: 0.45, ease: 'easeIn' },
  }),
};

interface QuickGuideBookModalProps {
  open: boolean;
  onFinish: () => void;
}

export const QuickGuideBookModal: React.FC<QuickGuideBookModalProps> = ({ open, onFinish }) => {
  const [page, setPage] = useState(1);
  const [direction, setDirection] = useState(1);
  const totalPages = GUIDE_CHAPTERS.length;
  const chapter = GUIDE_CHAPTERS[page - 1] || GUIDE_CHAPTERS[0];
  const ChapterIcon = chapter.icon;
  const CalloutIcon = chapter.calloutIcon;

  const handleNext = () => {
    if (page < totalPages) {
      setDirection(1);
      setPage((prev) => prev + 1);
    } else {
      setPage(1);
      onFinish();
    }
  };

  const handlePrev = () => {
    if (page > 1) {
      setDirection(-1);
      setPage((prev) => prev - 1);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-lg flex items-center justify-center p-4 select-none"
        >
          <div className="w-full max-w-2xl relative text-left">
            <button
              onClick={() => {
                setPage(1);
                onFinish();
              }}
              className="absolute -top-11 right-0 text-amber-200/80 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors bg-white/10 px-3.5 py-1.5 rounded-full border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.2)] cursor-pointer"
            >
              <span>Close & Enter Dashboard</span>
              <X className="w-3.5 h-3.5" />
            </button>

            <div
              style={{ perspective: '1600px' }}
              className="relative rounded-[20px] p-2 sm:p-3 bg-gradient-to-r from-[#2B1B17] via-[#3E2723] to-[#2B1B17] border-4 border-amber-600/60 shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_35px_rgba(245,158,11,0.2)]"
            >
              <div className="absolute top-1 left-1 w-6 h-6 border-t-2 border-l-2 border-amber-400/80 rounded-tl-md pointer-events-none" />
              <div className="absolute top-1 right-1 w-6 h-6 border-t-2 border-r-2 border-amber-400/80 rounded-tr-md pointer-events-none" />
              <div className="absolute bottom-1 left-1 w-6 h-6 border-b-2 border-l-2 border-amber-400/80 rounded-bl-md pointer-events-none" />
              <div className="absolute bottom-1 right-1 w-6 h-6 border-b-2 border-r-2 border-amber-400/80 rounded-br-md pointer-events-none" />
              <div className="absolute top-3 bottom-3 right-0.5 w-2 bg-gradient-to-r from-[#E2D9C8] via-[#F4EFE6] to-[#D5CBB8] rounded-r-sm shadow-inner pointer-events-none border-l border-amber-900/40" />

              <div className="bg-[#FAF7F0] text-slate-800 rounded-[14px] p-6 sm:p-9 min-h-[380px] flex flex-col justify-between relative shadow-inner overflow-hidden border border-[#E8DFC8]">
                <div className="absolute inset-0 bg-gradient-to-b from-amber-50/30 via-transparent to-amber-100/20 pointer-events-none" />

                <AnimatePresence initial={false} custom={direction} mode="wait">
                  <motion.div
                    key={`book-page-${chapter.page}`}
                    custom={direction}
                    variants={bookPageVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    style={{ backfaceVisibility: 'hidden', transformStyle: 'preserve-3d' }}
                    className="space-y-4 relative z-10"
                  >
                    <div className="flex items-center justify-between border-b border-[#E3DAC4] pb-2.5">
                      <span className="font-serif italic text-xs font-bold text-amber-900 tracking-wider">
                        Volume I • Data Operations Handbook
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[10px] border border-amber-300">
                        Page {chapter.page} of {totalPages}
                      </span>
                    </div>

                    <div className="flex items-start gap-4 pt-1">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${chapter.iconBg} flex items-center justify-center shrink-0 shadow-md`}>
                        <ChapterIcon className="w-6 h-6" />
                      </div>
                      <div>
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${chapter.chapterTextCls}`}>
                          {chapter.chapterLabel}
                        </span>
                        <h2 className="text-xl sm:text-2xl font-serif font-black text-slate-900 tracking-tight leading-tight">
                          {chapter.title}
                        </h2>
                      </div>
                    </div>

                    <p className="text-xs sm:text-[13px] text-slate-700 font-serif leading-relaxed">
                      {chapter.body}
                    </p>

                    <div className={`p-3 rounded-xl border text-[11px] flex items-center gap-2 font-serif ${chapter.calloutCls}`}>
                      <CalloutIcon className={`w-4 h-4 shrink-0 ${chapter.calloutIconCls}`} />
                      <span>{chapter.badgeText}</span>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="pt-4 mt-4 border-t border-[#E3DAC4] flex items-center justify-between relative z-20">
                  {page > 1 ? (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handlePrev}
                      className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-serif font-bold text-amber-950 bg-[#EDE4D0] hover:bg-[#E3D7BF] border border-amber-300/80 transition-all shadow-sm cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous Page</span>
                    </motion.button>
                  ) : (
                    <div />
                  )}

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleNext}
                    className="flex items-center gap-2 px-5 py-2 rounded-full text-xs font-serif font-bold text-white bg-gradient-to-r from-red-600 via-rose-600 to-red-700 border border-red-400 shadow-[0_0_15px_rgba(239,68,68,0.4)] transition-all cursor-pointer"
                  >
                    {page < totalPages ? (
                      <>
                        <span>Turn Page ({page + 1}/{totalPages})</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <>
                        <span>Enter Dashboard</span>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </>
                    )}
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
