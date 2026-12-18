import React, { useState, useRef } from 'react';
import type { ScreenView, ColumnInsight } from '../../types';
import { apiClient } from '../../api/client';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UploadCloud,
  FileSpreadsheet,
  Table,
  Database,
  ArrowRight,
  CheckCircle2,
  ClipboardPaste,
  X,
} from 'lucide-react';
import { NeoButton } from '../NeoButton';
import { AlertBanner } from '../ui/AlertBanner';

interface UploadScreenProps {
  onNavigate: (screen: ScreenView) => void;
  onFileLoaded?: (
    filename: string,
    rows: number,
    cols: number,
    fileSize: string,
    insights?: ColumnInsight[],
    rawRows?: Record<string, any>[],
    fileId?: string,
    qualityScore?: number,
    duplicateCount?: number,
    anomalies?: string[]
  ) => void;
}

export const UploadScreen: React.FC<UploadScreenProps> = ({ onNavigate, onFileLoaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pastedTitle, setPastedTitle] = useState('Pasted_Data.csv');
  const [pastedText, setPastedText] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const processFile = async (file: File) => {
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const fileSizeStr = file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(Math.round(file.size / 1024), 1)} KB`;

      // Always upload to backend /v1/uploads so the DataFrame is registered with a real file_id
      const uploadData = await apiClient.uploadFile(file);
      const profile = uploadData.profile || {};
      const insights: ColumnInsight[] = (profile.columns || []).map((c: any) => ({
        name: c.name,
        dataType: c.data_type || 'Text',
        uniqueValues: c.unique_values || 0,
        missingPct: c.missing_pct || 0,
        quality: Math.round(c.quality_score ?? 100),
        suggestions: c.suggestions || 'OK',
        sampleValues: c.sample_values || [],
      }));

      onFileLoaded?.(
        uploadData.filename || file.name,
        uploadData.row_count,
        uploadData.column_count,
        uploadData.file_size || fileSizeStr,
        insights,
        profile.preview_rows || [],
        uploadData.file_id,
        uploadData.quality_score ?? profile.overall_quality_score ?? 100,
        profile.duplicate_rows_count ?? 0,
        profile.anomalies ?? []
      );
      setIsProcessing(false);
      onNavigate('profile');
    } catch (err: any) {
      setErrorMessage(
        err?.message || 'Failed to upload or parse file. Ensure it is a valid .xlsx, .xls, .csv, .tsv, or .json document.'
      );
      setIsProcessing(false);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handlePasteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pastedText.trim()) return;
    const fname = pastedTitle.trim().endsWith('.csv')
      ? pastedTitle.trim()
      : `${pastedTitle.trim() || 'Pasted_Data'}.csv`;
    const file = new File([pastedText], fname, { type: 'text/csv' });
    setShowPasteModal(false);
    await processFile(file);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 text-left font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Upload Dataset</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Ingest real Excel workbooks, CSV/TSV sheets, JSON exports, or pasted spreadsheet cells.
          </p>
        </div>
        <NeoButton
          variant="secondary"
          type="button"
          onClick={() => setShowPasteModal(true)}
          className="px-4 py-2 text-xs self-start sm:self-auto"
        >
          <ClipboardPaste className="w-3.5 h-3.5 text-amber-400" />
          <span>Paste Tabular Data</span>
        </NeoButton>
      </div>

      {errorMessage && <AlertBanner variant="error" message={errorMessage} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Dropzone Card */}
        <div className="lg:col-span-8">
          <motion.div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) processFile(file);
            }}
            animate={{ scale: isDragging ? 1.01 : 1 }}
            className={`p-12 rounded-[32px] bg-[#0E1019] border-2 border-dashed transition-all flex flex-col items-center justify-center text-center relative ${
              isDragging ? 'border-red-500 bg-red-950/20' : 'border-slate-700/80 hover:border-red-500/60'
            }`}
          >
            <AnimatePresence>
              {isProcessing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-[#07080D]/90 backdrop-blur-sm z-20 flex flex-col items-center justify-center rounded-[32px]"
                >
                  <div className="w-10 h-10 border-3 border-red-500 border-t-transparent rounded-full animate-spin mb-3 shadow-[0_0_15px_#EF4444]" />
                  <p className="text-xs font-bold text-white">Uploading & profiling dataset schema...</p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="w-16 h-16 rounded-3xl bg-red-950/60 text-red-400 border border-red-500/40 flex items-center justify-center mb-4 shadow-[0_0_15px_rgba(239,68,68,0.25)]">
              <UploadCloud className="w-8 h-8" />
            </div>

            <h3 className="text-base font-black text-white mb-1">Drag & drop your spreadsheet here</h3>
            <p className="text-xs text-slate-400 mb-5 max-w-sm">
              Supports Excel (.xlsx, .xls), CSV, TSV, and JSON tabular datasets
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,.tsv,.json,.txt"
              onChange={handleFileInput}
              className="hidden"
            />
            <div className="flex flex-wrap items-center justify-center gap-3">
              <NeoButton
                variant="primary"
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-2.5 text-xs"
              >
                <span>Browse Local File</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </NeoButton>
              <NeoButton
                variant="secondary"
                type="button"
                onClick={() => setShowPasteModal(true)}
                className="px-5 py-2.5 text-xs"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                <span>Paste Excel / CSV</span>
              </NeoButton>
            </div>
          </motion.div>
        </div>

        {/* Right Info Column */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#0E1019] p-6 rounded-[32px] border border-slate-800/80 shadow-sm space-y-3">
            <h2 className="text-xs font-black text-slate-200 uppercase tracking-wider">Supported Formats</h2>
            <div className="space-y-2.5">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#131624] border border-slate-800">
                <div className="w-8 h-8 rounded-xl bg-emerald-950/60 text-emerald-400 border border-emerald-500/40 flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Excel (.xlsx, .xls)</div>
                  <div className="text-[10px] text-slate-400">Direct XML workbook ingestion & export</div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#131624] border border-slate-800">
                <div className="w-8 h-8 rounded-xl bg-cyan-950/60 text-cyan-400 border border-cyan-500/40 flex items-center justify-center shrink-0">
                  <Table className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">CSV & TSV Files</div>
                  <div className="text-[10px] text-slate-400">Automatic delimiter & type inference</div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#131624] border border-slate-800">
                <div className="w-8 h-8 rounded-xl bg-amber-950/60 text-amber-400 border border-amber-500/40 flex items-center justify-center shrink-0">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">JSON Tabular Records</div>
                  <div className="text-[10px] text-slate-400">Structured API & SQL export arrays</div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#0E1019] p-5 rounded-[32px] border border-slate-800/80 shadow-sm flex items-center gap-3 text-xs text-slate-300">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>Automatic formula injection sanitization active on all outputs.</span>
          </div>
        </div>
      </div>

      {/* Paste CSV / Tabular Data Modal */}
      <AnimatePresence>
        {showPasteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.form
              onSubmit={handlePasteSubmit}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0E1019] rounded-3xl p-6 max-w-lg w-full border border-slate-800 space-y-4 text-left"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <ClipboardPaste className="w-4 h-4 text-red-400" />
                  <span>Paste CSV or Spreadsheet Rows</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowPasteModal(false)}
                  className="w-7 h-7 rounded-full bg-[#131624] text-slate-400 hover:text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Dataset Filename</label>
                <input
                  type="text"
                  value={pastedTitle}
                  onChange={(e) => setPastedTitle(e.target.value)}
                  className="w-full bg-[#131624] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  CSV / Tabular Content (First row = headers)
                </label>
                <textarea
                  rows={7}
                  required
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder={'Employee_ID,Name,Department,Date,Salary\nE01,Alice,Finance,03/14/2025,75000\nE02,Bob,Sales,2025-03-15,62000'}
                  className="w-full bg-[#131624] border border-slate-700 rounded-xl p-3 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
                />
              </div>
              <div className="flex justify-end gap-2">
                <NeoButton
                  variant="secondary"
                  type="button"
                  onClick={() => setShowPasteModal(false)}
                  className="px-4 py-2 text-xs"
                >
                  Cancel
                </NeoButton>
                <NeoButton variant="primary" type="submit" className="px-5 py-2 text-xs">
                  <span>Upload & Profile</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </NeoButton>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
