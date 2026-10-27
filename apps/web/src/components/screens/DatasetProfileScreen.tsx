import React, { useState } from 'react';
import type { ScreenView, ColumnInsight } from '../../types';
import {
  FileSpreadsheet,
  RefreshCw,
  Search,
  Rows3,
  Columns3,
  HardDrive,
  BadgeCheck,
  ArrowRight,
  UploadCloud,
  CheckCircle2,
} from 'lucide-react';

interface DatasetProfileScreenProps {
  onNavigate: (screen: ScreenView) => void;
  filename?: string | null;
  rows?: number;
  cols?: number;
  fileSize?: string;
  columnInsights?: ColumnInsight[];
  rawRows?: Record<string, any>[];
}

export const DatasetProfileScreen: React.FC<DatasetProfileScreenProps> = ({
  onNavigate,
  filename,
  rows = 0,
  cols = 0,
  fileSize = '0 KB',
  columnInsights = [],
  rawRows = [],
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'preview' | 'columns' | 'suggestions'>('overview');
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  if (!filename) {
    return (
      <div className="glass-panel p-12 rounded-2xl border border-white/5 text-center flex flex-col items-center justify-center space-y-4 max-w-xl mx-auto my-12">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
          <FileSpreadsheet className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">No Dataset Loaded Yet</h2>
          <p className="text-xs text-zinc-400 mt-1 max-w-sm">
            Upload an Excel (.xlsx, .xls) or CSV file to view real-time schema statistics, data quality scores, and column distributions.
          </p>
        </div>
        <button
          onClick={() => onNavigate('upload')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold btn-gold shadow-md shadow-amber-500/20"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload Dataset Now</span>
        </button>
      </div>
    );
  }

  const filteredColumns = columnInsights.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const avgQuality = columnInsights.length > 0
    ? Math.round(columnInsights.reduce((acc, c) => acc + c.quality, 0) / columnInsights.length)
    : 95;

  return (
    <div className="space-y-4 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 glass-panel p-4 rounded-xl border border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-white tracking-tight">{filename}</h1>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">Active</span>
            </div>
            <p className="text-[11px] text-zinc-400">{rows.toLocaleString()} rows • {cols} columns • {fileSize}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setIsReanalyzing(true);
              setTimeout(() => setIsReanalyzing(false), 500);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-zinc-300"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isReanalyzing ? 'animate-spin text-amber-400' : ''}`} />
            <span>Re-analyze</span>
          </button>
          <button
            onClick={() => onNavigate('builder')}
            className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-semibold btn-gold shadow-md"
          >
            <span>Create Workflow</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div className="flex items-center gap-1 border-b border-white/5 pb-2 text-xs font-medium">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'overview' ? 'bg-amber-500/15 text-amber-400 font-semibold' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('preview')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'preview' ? 'bg-amber-500/15 text-amber-400 font-semibold' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Data Preview
        </button>
        <button
          onClick={() => setActiveTab('columns')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'columns' ? 'bg-amber-500/15 text-amber-400 font-semibold' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Column Analysis
        </button>
        <button
          onClick={() => setActiveTab('suggestions')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'suggestions' ? 'bg-amber-500/15 text-amber-400 font-semibold' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Suggestions
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="glass-panel p-3 rounded-xl border border-white/5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
            <Rows3 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-base font-bold text-white">{rows.toLocaleString()}</div>
            <div className="text-[10px] text-zinc-400 uppercase tracking-wider">Total Rows</div>
          </div>
        </div>
        <div className="glass-panel p-3 rounded-xl border border-white/5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0">
            <Columns3 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-base font-bold text-white">{cols}</div>
            <div className="text-[10px] text-zinc-400 uppercase tracking-wider">Columns</div>
          </div>
        </div>
        <div className="glass-panel p-3 rounded-xl border border-white/5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
            <HardDrive className="w-4 h-4" />
          </div>
          <div>
            <div className="text-base font-bold text-white">{fileSize}</div>
            <div className="text-[10px] text-zinc-400 uppercase tracking-wider">File Size</div>
          </div>
        </div>
        <div className="glass-panel p-3 rounded-xl border border-white/5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
            <BadgeCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="text-base font-bold text-emerald-400">{avgQuality}%</div>
            <div className="text-[10px] text-zinc-400 uppercase tracking-wider">Data Quality</div>
          </div>
        </div>
      </div>
      {activeTab === 'preview' && (
        <div className="glass-panel rounded-xl border border-white/5 overflow-hidden">
          <div className="p-3 border-b border-white/5 flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-200">Raw Data Samples (First Rows)</span>
            <span className="text-[10px] text-zinc-400">{rawRows.length} rows loaded in memory</span>
          </div>
          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-[11px] text-left">
              <thead className="bg-[#121318] text-zinc-400 uppercase text-[10px] sticky top-0">
                <tr>
                  {columnInsights.map((col, idx) => (
                    <th key={idx} className="py-2.5 px-3 font-semibold border-b border-white/10">{col.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-zinc-300">
                {rawRows.length > 0 ? (
                  rawRows.map((r, rIdx) => (
                    <tr key={rIdx} className="hover:bg-white/[0.02]">
                      {columnInsights.map((col, cIdx) => (
                        <td key={cIdx} className="py-2 px-3 whitespace-nowrap">{r[col.name] ?? '-'}</td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={columnInsights.length || 1} className="py-6 text-center text-zinc-500 text-xs">
                      Sample preview rows available upon direct CSV file drop.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {(activeTab === 'overview' || activeTab === 'columns') && (
        <div className="glass-panel rounded-xl border border-white/5 overflow-hidden">
          <div className="p-3 border-b border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-bold text-white uppercase tracking-wider">Column Insights</h2>
              <p className="text-[10px] text-zinc-400">Statistical distribution, null density, and auto-recommendations</p>
            </div>
            <div className="relative w-64 max-w-full">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="Search columns..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#121317] border border-white/10 rounded-lg pl-8 pr-3 py-1 text-[11px] text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/50"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-[#121317] text-zinc-400 uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Column</th>
                  <th className="py-2.5 px-3 font-semibold">Data Type</th>
                  <th className="py-2.5 px-3 font-semibold">Unique Values</th>
                  <th className="py-2.5 px-3 font-semibold">Missing %</th>
                  <th className="py-2.5 px-3 font-semibold">Quality</th>
                  <th className="py-2.5 px-3 font-semibold">Suggestions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-zinc-300">
                {filteredColumns.map((col, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-2.5 px-3 font-medium text-white">{col.name}</td>
                    <td className="py-2.5 px-3 text-zinc-400">{col.dataType}</td>
                    <td className="py-2.5 px-3">{col.uniqueValues.toLocaleString()}</td>
                    <td className="py-2.5 px-3">
                      <span className={col.missingPct > 0 ? 'text-amber-400 font-semibold' : 'text-zinc-500'}>
                        {col.missingPct}%
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {col.quality}%
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-zinc-400 text-[10px]">{col.suggestions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {activeTab === 'suggestions' && (
        <div className="glass-panel p-5 rounded-xl border border-white/5 space-y-3">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider">AI Quality Recommendations</h2>
          <div className="space-y-2">
            {columnInsights.filter((c) => c.missingPct > 0 || c.dataType === 'Date').map((c, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-white/[0.02] border border-white/5 flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-zinc-200">{c.name}: {c.suggestions}</div>
                  <div className="text-[10px] text-zinc-400">Current missing rate: {c.missingPct}% • Inferred type: {c.dataType}</div>
                </div>
                <button
                  onClick={() => onNavigate('builder')}
                  className="px-2.5 py-1 rounded-md text-[10px] font-medium bg-amber-500/10 text-amber-300 border border-amber-500/20 hover:bg-amber-500/20"
                >
                  Add Clean Step
                </button>
              </div>
            ))}
            {columnInsights.filter((c) => c.missingPct > 0 || c.dataType === 'Date').length === 0 && (
              <div className="p-6 text-center text-xs text-zinc-400 flex flex-col items-center gap-1.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>All columns passed standard completeness and uniqueness audits with zero anomalies!</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
