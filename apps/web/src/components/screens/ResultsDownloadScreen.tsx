import React, { useState } from 'react';
import type { ScreenView, ArtifactFile, JobExecutionResult } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  ArrowRight,
  Search,
  Table as TableIcon,
  BarChart2,
} from 'lucide-react';
import { NeoButton } from '../NeoButton';
import { EmptyStateCard } from '../ui/EmptyStateCard';
import { AlertBanner } from '../ui/AlertBanner';
import { KpiStatCard } from '../ui/KpiStatCard';
import { DataTable } from '../ui/DataTable';
import { downloadArtifactFromUrl } from '../../utils/formatters';

interface ResultsDownloadScreenProps {
  onNavigate: (screen: ScreenView) => void;
  filename?: string | null;
  stepsCount?: number;
  jobResult?: JobExecutionResult | null;
}

export const ResultsDownloadScreen: React.FC<ResultsDownloadScreenProps> = ({
  onNavigate,
  filename = null,
  stepsCount = 0,
  jobResult = null,
}) => {
  const [downloadMsg, setDownloadMsg] = useState<string | null>(null);
  const [downloadErr, setDownloadErr] = useState<string | null>(null);
  const [readerTab, setReaderTab] = useState<'cleaned' | 'summary'>('cleaned');
  const [searchQuery, setSearchQuery] = useState('');

  if (!filename || !jobResult) {
    return (
      <EmptyStateCard
        icon={FileSpreadsheet}
        title="No Deliverables Generated Yet"
        description="Please upload a dataset, configure workflow transformations, and execute the pipeline to inspect cleaned records and download deliverables."
        actionLabel="Upload Dataset"
        onAction={() => onNavigate('upload')}
      />
    );
  }

  const artifacts = jobResult.artifacts || [];
  const kr = jobResult.keyResults || {};
  const cleanedCols = jobResult.cleanedColumns || [];
  const cleanedRows = jobResult.cleanedPreviewRows || [];
  const summaryCols = jobResult.summaryColumns || [];
  const summaryRows = jobResult.summaryPreviewRows || [];

  const activeColumns = readerTab === 'cleaned' ? cleanedCols : summaryCols;
  const activeRows = (readerTab === 'cleaned' ? cleanedRows : summaryRows).filter((row) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return Object.values(row).some((val) => String(val ?? '').toLowerCase().includes(q));
  });

  const handleDownload = async (file: ArtifactFile) => {
    setDownloadErr(null);
    try {
      if (!file.downloadUrl) {
        throw new Error('Artifact download URL is missing.');
      }
      await downloadArtifactFromUrl(file.downloadUrl, file.filename);
      setDownloadMsg(`Downloaded real deliverable: ${file.filename}`);
      setTimeout(() => setDownloadMsg(null), 3500);
    } catch (err: any) {
      setDownloadErr(err?.message || `Unable to download ${file.filename}`);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 text-left font-sans">
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight">Clean Output Reader & Deliverables</h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Pipeline executed on <strong className="text-slate-200">{filename}</strong> in{' '}
          <strong className="text-emerald-400">{jobResult.executionDurationSeconds}s</strong>. Read converted data below or download verified files.
        </p>
      </div>

      <AnimatePresence>
        {downloadMsg && <AlertBanner variant="success" message={downloadMsg} />}
        {downloadErr && <AlertBanner variant="error" message={downloadErr} />}
      </AnimatePresence>

      {/* Success Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 rounded-[32px] bg-[#0E1019] border border-red-500/40 shadow-[0_0_30px_rgba(239,68,68,0.18)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/25">
            <CheckCircle2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-base font-black text-white">Pipeline Finished Successfully</h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Executed {stepsCount} deterministic steps • {kr.final_row_count ?? cleanedRows.length} clean rows verified.
            </p>
          </div>
        </div>

        <NeoButton variant="primary" onClick={() => onNavigate('dashboard')} className="px-5 py-2.5 text-xs self-start sm:self-auto">
          <span>Return to Dashboard</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </NeoButton>
      </motion.div>

      {/* Real Execution Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiStatCard
          label="Clean Output Rows"
          value={(kr.final_row_count ?? 0).toLocaleString()}
          subtext={`From ${(kr.initial_row_count ?? 0).toLocaleString()} raw rows`}
          subtextColor="emerald"
        />
        <KpiStatCard
          label="Duplicates Removed"
          value={(kr.duplicate_rows_removed ?? 0).toLocaleString()}
          valueColor="red"
          subtext={`${kr.cells_cleaned ?? 0} text cells normalized`}
          subtextColor="amber"
        />
        <KpiStatCard
          label="Post-Clean Quality"
          value={`${kr.data_quality_score ?? 100}%`}
          subtext="Deterministic Verification"
          subtextColor="emerald"
        />
        <KpiStatCard
          label="Formula Guards"
          value="Active"
          valueColor="emerald"
          subtext="Neutralized (=, +, -, @)"
        />
      </div>

      {/* Interactive Clean Data Reader */}
      <div className="bg-[#0E1019] p-6 sm:p-7 rounded-[32px] border border-slate-800/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setReaderTab('cleaned')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                readerTab === 'cleaned'
                  ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                  : 'bg-[#131624] text-slate-400 hover:text-white'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Read Cleaned Data ({cleanedRows.length} rows preview)</span>
            </button>
            {summaryRows.length > 0 && (
              <button
                type="button"
                onClick={() => setReaderTab('summary')}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  readerTab === 'summary'
                    ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                    : 'bg-[#131624] text-slate-400 hover:text-white'
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span>Read Summary ({summaryRows.length} groups)</span>
              </button>
            )}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter converted rows..."
              className="w-full bg-[#131624] border border-slate-700 rounded-full pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500/70"
            />
          </div>
        </div>

        <DataTable
          columns={activeColumns}
          rows={activeRows}
          showRowIndex
          emptyMessage="No matching records found for the current filter."
        />
      </div>

      {/* Verified Downloadable Deliverables */}
      <div className="bg-[#0E1019] p-7 rounded-[32px] border border-slate-800/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-xs font-black text-white uppercase tracking-wider">Downloadable Deliverables</h2>
          <span className="text-xs font-bold text-slate-400">{artifacts.length} Verified Files</span>
        </div>

        <div className="space-y-3">
          {artifacts.map((art) => (
            <motion.div
              key={art.id}
              whileHover={{ y: -2 }}
              className="flex items-center justify-between p-4 rounded-2xl bg-[#131624] border border-slate-800 hover:border-red-500/40 transition-all"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-red-950/60 text-red-400 border border-red-500/40 flex items-center justify-center shrink-0 shadow-sm">
                  {art.type === 'pdf' ? <FileText className="w-5 h-5" /> : <FileSpreadsheet className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white">{art.filename}</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {art.description} • <strong>{art.fileSize}</strong>
                  </p>
                </div>
              </div>

              <NeoButton variant="primary" onClick={() => handleDownload(art)} className="px-4 py-2 text-xs">
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </NeoButton>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
