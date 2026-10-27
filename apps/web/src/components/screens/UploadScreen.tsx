import React, { useState } from 'react';
import type { ScreenView } from '../../types';
import {
  UploadCloud,
  FileSpreadsheet,
  FileText,
  Table,
  Database,
  Cloud,
  HardDrive,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

interface UploadScreenProps {
  onNavigate: (screen: ScreenView) => void;
  onFileLoaded?: (filename: string, rows: number, cols: number) => void;
}

export const UploadScreen: React.FC<UploadScreenProps> = ({ onNavigate, onFileLoaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const sampleDatasets = [
    { name: 'Sales_March.xlsx', rows: 12450, cols: 18, size: '3.2 MB', desc: 'Monthly enterprise sales, customer names & duplicate invoices' },
    { name: 'Customer_Orders.csv', rows: 8900, cols: 12, size: '1.8 MB', desc: 'E-commerce transactional records with unformatted dates' },
    { name: 'Inventory_Q1.xlsx', rows: 4200, cols: 9, size: '920 KB', desc: 'Warehouse SKU stock levels with missing category codes' },
  ];

  const handleSelectSample = (sample: typeof sampleDatasets[0]) => {
    setIsProcessing(true);
    setTimeout(() => {
      onFileLoaded?.(sample.name, sample.rows, sample.cols);
      setIsProcessing(false);
      onNavigate('profile');
    }, 600);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsProcessing(true);
      setTimeout(() => {
        onFileLoaded?.(file.name, 12450, 18);
        setIsProcessing(false);
        onNavigate('profile');
      }, 700);
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
          Upload Data
        </h1>
        <p className="text-xs text-zinc-400 mt-0.5">
          Get started by uploading your files or connecting a data source.
        </p>
      </div>

      {/* Main Grid: Upload Dropzone & Supported Formats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Dropzone (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) {
                handleSelectSample({
                  name: file.name,
                  rows: 12450,
                  cols: 18,
                  size: '3.2 MB',
                  desc: 'Uploaded file',
                });
              }
            }}
            className={`glass-panel p-10 rounded-3xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center relative overflow-hidden ${
              isDragging
                ? 'border-amber-500 bg-amber-500/10 scale-[1.01]'
                : 'border-white/10 hover:border-amber-500/40'
            }`}
          >
            {isProcessing && (
              <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center">
                <div className="w-10 h-10 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-3" />
                <p className="text-xs font-medium text-amber-300">
                  Profiling dataset structure and column statistics...
                </p>
              </div>
            )}

            {/* Glowing Upload Icon */}
            <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mb-4 shadow-xl shadow-amber-500/20 group">
              <UploadCloud className="w-8 h-8" />
            </div>

            <h3 className="text-base font-bold text-white mb-1">
              Drag & drop your files here
            </h3>
            <p className="text-xs text-zinc-400 mb-6 max-w-sm">
              Supports Excel (.xlsx, .xls), CSV and more. Maximum single file upload: 100 MB.
            </p>

            <label className="cursor-pointer">
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <span className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-lg shadow-amber-500/20 transition-all inline-block hover:scale-105">
                Choose Files
              </span>
            </label>
          </div>

          {/* Quick Instant Enterprise Samples */}
          <div className="glass-panel p-4 rounded-2xl border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Load Enterprise Sample Datasets (One-Click)
              </span>
              <span className="text-[11px] text-zinc-500">Ready to profile</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {sampleDatasets.map((sample, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSelectSample(sample)}
                  className="p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 hover:border-amber-500/30 cursor-pointer transition-all group text-left"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-zinc-200 group-hover:text-amber-300 truncate">
                      {sample.name}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <p className="text-[10px] text-zinc-400 mb-2 line-clamp-2">
                    {sample.desc}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                    <span>{sample.rows.toLocaleString()} rows</span>
                    <span>•</span>
                    <span>{sample.cols} cols</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Supported Formats Card (4 cols) */}
        <div className="lg:col-span-4 glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
          <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
            Supported Formats
          </h2>

          <div className="space-y-3">
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-zinc-200">Excel (.xlsx, .xls)</div>
                <div className="text-[10px] text-zinc-500">Multi-sheet, formulas stripped safely</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0">
                <Table className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-zinc-200">CSV</div>
                <div className="text-[10px] text-zinc-500">Comma, tab, or pipe-delimited files</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-zinc-200">Text Files (.txt)</div>
                <div className="text-[10px] text-zinc-500">Fixed-width and structured records</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="w-8 h-8 rounded-lg bg-green-500/10 text-green-400 flex items-center justify-center shrink-0">
                <Cloud className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-zinc-200">Google Sheets</div>
                <div className="text-[10px] text-zinc-500">Cloud synced spreadsheets</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
                <Database className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-zinc-200">SQL Databases</div>
                <div className="text-[10px] text-zinc-500">Postgres, MySQL, Snowflake (Read-only)</div>
              </div>
            </div>

            <div className="pt-2 text-center text-[11px] text-zinc-500">
              More connectors coming soon...
            </div>
          </div>
        </div>
      </div>

      {/* Cloud Connectors Bar */}
      <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-3">
        <span className="text-xs font-medium text-zinc-400">or import from</span>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => handleSelectSample(sampleDatasets[0])}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-xs text-zinc-300 transition-colors"
          >
            <Cloud className="w-3.5 h-3.5 text-amber-400" />
            <span>Google Drive</span>
          </button>
          <button
            onClick={() => handleSelectSample(sampleDatasets[0])}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-xs text-zinc-300 transition-colors"
          >
            <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
            <span>OneDrive</span>
          </button>
          <button
            onClick={() => handleSelectSample(sampleDatasets[0])}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-xs text-zinc-300 transition-colors"
          >
            <HardDrive className="w-3.5 h-3.5 text-blue-400" />
            <span>Dropbox</span>
          </button>
          <button
            onClick={() => handleSelectSample(sampleDatasets[0])}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-xs text-zinc-300 transition-colors"
          >
            <Database className="w-3.5 h-3.5 text-purple-400" />
            <span>Database</span>
          </button>
          <button
            onClick={() => handleSelectSample(sampleDatasets[0])}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-xs text-zinc-300 transition-colors"
          >
            <span>+ Other Sources</span>
          </button>
        </div>
      </div>
    </div>
  );
};
