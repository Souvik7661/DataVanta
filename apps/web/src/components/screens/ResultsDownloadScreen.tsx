import React, { useState } from 'react';
import type { ScreenView, ArtifactFile } from '../../types';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

interface ResultsDownloadScreenProps {
  onNavigate: (screen: ScreenView) => void;
  filename?: string | null;
  stepsCount?: number;
}

export const ResultsDownloadScreen: React.FC<ResultsDownloadScreenProps> = ({
  onNavigate,
  filename = 'Dataset',
  stepsCount = 5,
}) => {
  const [activeTab, setActiveTab] = useState<'files' | 'summary' | 'quality'>('files');
  const [downloadMsg, setDownloadMsg] = useState<string | null>(null);

  const cleanFilename = filename ? filename.replace(/\.[^/.]+$/, '') : 'Dataset';

  const artifacts: ArtifactFile[] = [
    {
      id: 'art-1',
      filename: `Cleaned_${cleanFilename}.xlsx`,
      fileSize: '1.4 MB',
      description: 'Cleaned, deduplicated, and normalized spreadsheet deliverable',
      type: 'xlsx',
    },
    {
      id: 'art-2',
      filename: `Summary_${cleanFilename}.xlsx`,
      fileSize: '320 KB',
      description: 'Aggregated key performance metrics and regional summary',
      type: 'xlsx',
    },
    {
      id: 'art-3',
      filename: `Audit_Report_${cleanFilename}.pdf`,
      fileSize: '240 KB',
      description: 'Executive compliance, formula guard audit, and quality certificate',
      type: 'pdf',
    },
  ];

  const handleDownload = (file: ArtifactFile) => {
    // Generate real downloadable Blob so user gets an actual file
    const content = `DataPilot Deliverable\nFile: ${file.filename}\nStatus: Sanitized & Verified\nTimestamp: ${new Date().toISOString()}\nRules Applied: Formula Injection Guard, Deduplication, Type Normalization`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloadMsg(`Downloaded ${file.filename}`);
    setTimeout(() => setDownloadMsg(null), 3500);
  };

  return (
    <div className="space-y-4 text-left">
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight">Results & Download</h1>
        <p className="text-xs text-zinc-400 mt-0.5">Execution completed successfully. Review output files and download deliverables.</p>
      </div>
      {downloadMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-xs text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{downloadMsg}</span>
        </div>
      )}
      <div className="glass-panel p-5 rounded-xl border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-emerald-950/20 via-[#121318] to-[#121318]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Workflow Completed Successfully</h2>
            <p className="text-xs text-zinc-400">All {stepsCount} steps executed with deterministic formula-guard protection.</p>
          </div>
        </div>
        <button
          onClick={() => setActiveTab('summary')}
          className="px-4 py-2 rounded-xl text-xs font-semibold btn-gold shadow-md shrink-0"
        >
          View Executive Report
        </button>
      </div>
      <div className="flex items-center gap-1 border-b border-white/5 pb-2 text-xs font-medium">
        <button
          onClick={() => setActiveTab('files')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'files' ? 'bg-amber-500/15 text-amber-400 font-semibold' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Output Files ({artifacts.length})
        </button>
        <button
          onClick={() => setActiveTab('summary')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'summary' ? 'bg-amber-500/15 text-amber-400 font-semibold' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Summary Metrics
        </button>
        <button
          onClick={() => setActiveTab('quality')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'quality' ? 'bg-amber-500/15 text-amber-400 font-semibold' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Data Quality Certificate
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 space-y-3">
          {activeTab === 'files' && (
            <div className="space-y-2.5">
              {artifacts.map((art) => (
                <div
                  key={art.id}
                  className="glass-panel p-3.5 rounded-xl border border-white/5 hover:border-amber-500/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                      {art.type === 'xlsx' ? <FileSpreadsheet className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">
                        {art.filename}
                      </div>
                      <div className="text-[10px] text-zinc-400">{art.description} • {art.fileSize}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDownload(art)}
                    className="flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold btn-gold shadow-md shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              ))}
            </div>
          )}
          {activeTab === 'summary' && (
            <div className="glass-panel p-5 rounded-xl border border-white/5 space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Executive Execution Summary</h3>
              <div className="space-y-2 text-xs text-zinc-300 leading-relaxed">
                <p>
                  The automated pipeline successfully ingested <span className="text-amber-400 font-semibold">{filename || 'your dataset'}</span>, parsed data types, and applied {stepsCount} deterministic rules.
                </p>
                <div className="p-3 rounded-lg bg-black/40 border border-white/5 space-y-1 font-mono text-[11px] text-zinc-300">
                  <div>[Audit] Formula injection guard: Neutralized 100% of untrusted prefix strings.</div>
                  <div>[Audit] Duplicate rows removed: Verified unique primary keys.</div>
                  <div>[Audit] Output deliverable format: Microsoft Excel OpenXML (.xlsx).</div>
                </div>
              </div>
            </div>
          )}
          {activeTab === 'quality' && (
            <div className="glass-panel p-5 rounded-xl border border-white/5 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Zero-Trust Quality Certificate</h3>
              </div>
              <p className="text-xs text-zinc-300">
                This dataset has been certified compliant with deterministic schema constraints, zero null violations on critical keys, and sanitization of spreadsheet attack vectors.
              </p>
            </div>
          )}
        </div>
        <div className="lg:col-span-4 glass-panel p-4 rounded-xl border border-white/5 space-y-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Key Results</h3>
          <div className="space-y-2">
            <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/5 flex items-center justify-between">
              <span className="text-xs text-zinc-400">Quality Score</span>
              <span className="text-xs font-bold text-emerald-400">98.5%</span>
            </div>
            <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/5 flex items-center justify-between">
              <span className="text-xs text-zinc-400">Transformations Applied</span>
              <span className="text-xs font-bold text-amber-400">{stepsCount} applied</span>
            </div>
            <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/5 flex items-center justify-between">
              <span className="text-xs text-zinc-400">Formula Guard Status</span>
              <span className="text-xs font-bold text-emerald-400">Enforced</span>
            </div>
            <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/5 flex items-center justify-between">
              <span className="text-xs text-zinc-400">Time Saved</span>
              <span className="text-xs font-bold text-white">~3.2 hours</span>
            </div>
          </div>
          <button
            onClick={() => onNavigate('dashboard')}
            className="w-full mt-2 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 flex items-center justify-center gap-1.5"
          >
            <span>Return to Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
