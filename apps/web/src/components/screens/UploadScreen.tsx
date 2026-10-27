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
} from 'lucide-react';

interface UploadScreenProps {
  onNavigate: (screen: ScreenView) => void;
  onFileLoaded?: (filename: string, rows: number, cols: number) => void;
}

export const UploadScreen: React.FC<UploadScreenProps> = ({ onNavigate, onFileLoaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const sampleDatasets = [
    { name: 'Sales_March.xlsx', rows: 12450, cols: 18, size: '3.2 MB' },
    { name: 'Customer_Orders.csv', rows: 8900, cols: 12, size: '1.8 MB' },
    { name: 'Inventory_Q1.xlsx', rows: 4200, cols: 9, size: '920 KB' },
  ];
  const handleSelectSample = (name: string, rows: number, cols: number) => {
    setIsProcessing(true);
    setTimeout(() => {
      onFileLoaded?.(name, rows, cols);
      setIsProcessing(false);
      onNavigate('profile');
    }, 500);
  };
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleSelectSample(file.name, 12450, 18);
  };

  return (
    <div className="space-y-4 text-left">
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight">Upload Data</h1>
        <p className="text-xs text-zinc-400 mt-0.5">Get started by uploading your files or connecting a data source.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 space-y-3">
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleSelectSample(file.name, 12450, 18);
            }}
            className={`glass-panel p-8 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center relative ${
              isDragging ? 'border-amber-500 bg-amber-500/10' : 'border-white/10 hover:border-amber-500/30'
            }`}
          >
            {isProcessing && (
              <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center">
                <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-2" />
                <p className="text-xs font-medium text-amber-300">Profiling dataset structure and quality...</p>
              </div>
            )}
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mb-3 shadow-lg shadow-amber-500/15">
              <UploadCloud className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-white mb-0.5">Drag & drop your files here</h3>
            <p className="text-[11px] text-zinc-400 mb-4 max-w-sm">Supports Excel (.xlsx, .xls), CSV and more</p>
            <label className="cursor-pointer">
              <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileUpload} className="hidden" />
              <span className="px-5 py-2 rounded-xl text-xs font-semibold btn-gold shadow-md inline-block">Choose Files</span>
            </label>
            <div className="w-full pt-6 mt-6 border-t border-white/5 space-y-2">
              <span className="text-[10px] uppercase font-semibold text-zinc-500">or import from</span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button onClick={() => handleSelectSample('Sales_March.xlsx', 12450, 18)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 text-[11px] text-zinc-300">
                  <Cloud className="w-3.5 h-3.5 text-amber-400" /> Google Drive
                </button>
                <button onClick={() => handleSelectSample('Sales_March.xlsx', 12450, 18)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 text-[11px] text-zinc-300">
                  <HardDrive className="w-3.5 h-3.5 text-blue-400" /> OneDrive
                </button>
                <button onClick={() => handleSelectSample('Sales_March.xlsx', 12450, 18)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 text-[11px] text-zinc-300">
                  <HardDrive className="w-3.5 h-3.5 text-cyan-400" /> Dropbox
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button onClick={() => handleSelectSample('Sales_March.xlsx', 12450, 18)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 text-[11px] text-zinc-300">
                  <Database className="w-3.5 h-3.5 text-purple-400" /> Database
                </button>
                <button onClick={() => handleSelectSample('Sales_March.xlsx', 12450, 18)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 text-[11px] text-zinc-400">
                  <span>+ Other Sources</span>
                </button>
              </div>
            </div>
          </div>
          <div className="glass-panel p-3 rounded-xl border border-white/5 flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Quick Load Sample:
            </span>
            <div className="flex items-center gap-2">
              {sampleDatasets.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectSample(s.name, s.rows, s.cols)}
                  className="px-2.5 py-1 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-[11px] text-amber-300 hover:text-amber-200"
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="lg:col-span-4 glass-panel p-4 rounded-xl border border-white/5 space-y-3">
          <h2 className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider">Supported Formats</h2>
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white/[0.02] border border-white/5">
              <div className="w-6 h-6 rounded bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0"><FileSpreadsheet className="w-3.5 h-3.5" /></div>
              <div className="text-left"><div className="text-xs font-semibold text-zinc-200">Excel (.xlsx, .xls)</div><div className="text-[10px] text-zinc-500">Multi-sheet support</div></div>
            </div>
            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white/[0.02] border border-white/5">
              <div className="w-6 h-6 rounded bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0"><Table className="w-3.5 h-3.5" /></div>
              <div className="text-left"><div className="text-xs font-semibold text-zinc-200">CSV</div><div className="text-[10px] text-zinc-500">Comma, tab delimited</div></div>
            </div>
            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white/[0.02] border border-white/5">
              <div className="w-6 h-6 rounded bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0"><FileText className="w-3.5 h-3.5" /></div>
              <div className="text-left"><div className="text-xs font-semibold text-zinc-200">Text Files (.txt)</div><div className="text-[10px] text-zinc-500">Structured logs</div></div>
            </div>
            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white/[0.02] border border-white/5">
              <div className="w-6 h-6 rounded bg-green-500/10 text-green-400 flex items-center justify-center shrink-0"><Cloud className="w-3.5 h-3.5" /></div>
              <div className="text-left"><div className="text-xs font-semibold text-zinc-200">Google Sheets</div><div className="text-[10px] text-zinc-500">Cloud synced</div></div>
            </div>
            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white/[0.02] border border-white/5">
              <div className="w-6 h-6 rounded bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0"><Database className="w-3.5 h-3.5" /></div>
              <div className="text-left"><div className="text-xs font-semibold text-zinc-200">SQL Databases</div><div className="text-[10px] text-zinc-500">Postgres, MySQL, Snowflake</div></div>
            </div>
            <div className="pt-1 text-center text-[10px] text-zinc-500">More coming soon...</div>
          </div>
        </div>
      </div>
    </div>
  );
};
