import React, { useState } from 'react';
import type { ScreenView, ColumnInsight } from '../../types';
import { motion } from 'framer-motion';
import {
  FileSpreadsheet,
  RefreshCw,
  Search,
  Rows3,
  Columns3,
  HardDrive,
  BadgeCheck,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { NeoButton } from '../NeoButton';
import { EmptyStateCard } from '../ui/EmptyStateCard';
import { KpiStatCard } from '../ui/KpiStatCard';
import { DataTable } from '../ui/DataTable';

interface DatasetProfileScreenProps {
  onNavigate: (screen: ScreenView) => void;
  filename?: string | null;
  rows?: number;
  cols?: number;
  fileSize?: string;
  qualityScore?: number;
  duplicateCount?: number;
  anomalies?: string[];
  columnInsights?: ColumnInsight[];
  rawRows?: Record<string, any>[];
}

export const DatasetProfileScreen: React.FC<DatasetProfileScreenProps> = ({
  onNavigate,
  filename,
  rows = 0,
  cols = 0,
  fileSize = '0 KB',
  qualityScore,
  duplicateCount = 0,
  anomalies = [],
  columnInsights = [],
  rawRows = [],
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'preview' | 'columns' | 'suggestions'>('overview');
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const displayInsights = columnInsights;
  const filteredColumns = displayInsights.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const computedQuality = qualityScore !== undefined
    ? qualityScore.toFixed(1)
    : displayInsights.length > 0
      ? (displayInsights.reduce((acc, c) => acc + (c.quality || 100), 0) / displayInsights.length).toFixed(1)
      : '100.0';

  const handleReanalyze = () => {
    setIsReanalyzing(true);
    setTimeout(() => setIsReanalyzing(false), 500);
  };

  if (!filename || displayInsights.length === 0) {
    return (
      <EmptyStateCard
        icon={FileSpreadsheet}
        title="No Dataset Ingested Yet"
        description="Upload an Excel (.xlsx, .xls) or CSV file to view real-time schema statistics, data quality scores, and anomaly distributions."
        actionLabel="Upload Dataset Now"
        onAction={() => onNavigate('upload')}
      />
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 text-left font-sans">
      {/* Top Header Card */}
      <div className="bg-[#0E1019] p-6 rounded-[32px] border border-slate-800/80 shadow-[0_0_30px_rgba(0,0,0,0.6)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-red-950/60 text-red-400 border border-red-500/40 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-white tracking-tight">{filename}</h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-500/40">
                Ready
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Statistical Profiling & Schema Quality Scorecard</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <NeoButton variant="secondary" onClick={handleReanalyze} className="px-3.5 py-2 text-xs">
            <RefreshCw className={`w-3.5 h-3.5 ${isReanalyzing ? 'animate-spin' : ''}`} />
            <span>Re-analyze</span>
          </NeoButton>
          <NeoButton variant="primary" onClick={() => onNavigate('builder')} className="px-5 py-2 text-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-200" />
            <span>Open AI Workflow Builder</span>
            <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
          </NeoButton>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiStatCard icon={Rows3} iconColor="red" label="Total Rows" value={rows ? rows.toLocaleString() : '0'} />
        <KpiStatCard icon={Columns3} iconColor="cyan" label="Columns" value={cols || displayInsights.length} />
        <KpiStatCard icon={HardDrive} iconColor="amber" label="File Size" value={fileSize} />
        <KpiStatCard icon={BadgeCheck} iconColor="emerald" label="Quality Score" value={`${computedQuality}%`} />
      </div>

      {/* Tabs & Content */}
      <div className="bg-[#0E1019] p-6 rounded-[32px] border border-slate-800/80 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-1 bg-[#131624] p-1 rounded-full border border-slate-800">
            {(['overview', 'preview', 'columns', 'suggestions'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold capitalize transition-all ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="relative w-64 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search columns..."
              className="w-full bg-[#131624] border border-slate-700 rounded-full pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500/70 transition-all shadow-inner"
            />
          </div>
        </div>

        {/* Tab 1: Overview / Column Quality Cards */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredColumns.map((col, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -2 }}
                className="p-4 rounded-2xl bg-[#131624] border border-slate-800 space-y-2 hover:border-red-500/40 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white truncate max-w-[150px]">{col.name}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-950/60 text-red-300 border border-red-500/40">
                    {col.dataType}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Unique: <strong className="text-slate-200">{col.uniqueValues.toLocaleString()}</strong></span>
                  <span>Missing: <strong className="text-slate-200">{col.missingPct}%</strong></span>
                </div>
                <div>
                  <div className="flex justify-between text-[10px] font-semibold text-slate-500 mb-1">
                    <span>Quality</span>
                    <span className="text-slate-300">{col.quality}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-red-500 to-amber-400 rounded-full"
                      style={{ width: `${col.quality}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Tab 2: Table Data Preview */}
        {activeTab === 'preview' && (
          <DataTable
            columns={displayInsights.slice(0, 8).map((c) => c.name)}
            rows={rawRows.slice(0, 8)}
            emptyMessage="Data structure profiled. Full tabular preview is rendered for uploaded CSV and delimited datasets."
          />
        )}

        {/* Tab 3: Column Specifications */}
        {activeTab === 'columns' && (
          <div className="space-y-2">
            {filteredColumns.map((col, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-2xl bg-[#131624] border border-slate-800 text-xs">
                <span className="font-bold text-white">{col.name}</span>
                <span className="text-slate-400">{col.dataType} • {col.uniqueValues.toLocaleString()} unique values</span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-950/60 text-amber-300 border border-amber-500/40">
                  {col.suggestions}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Tab 4: Suggestions & Real Anomalies */}
        {activeTab === 'suggestions' && (
          <div className="space-y-3">
            {duplicateCount > 0 && (
              <div className="p-4 rounded-2xl bg-red-950/40 border border-red-500/40 text-xs text-red-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-red-400">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span>Duplicate Records Detected</span>
                </div>
                <p className="text-slate-300">
                  Found <strong>{duplicateCount.toLocaleString()}</strong> exact duplicate rows in this dataset. Run the deduplication pipeline step to remove them automatically.
                </p>
              </div>
            )}

            {anomalies.map((anomaly, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-amber-400">
                  <Sparkles className="w-4 h-4" />
                  <span>Profiler Finding #{idx + 1}</span>
                </div>
                <p className="text-slate-300">{anomaly}</p>
              </div>
            ))}

            {displayInsights.some((c) => c.missingPct > 0) ? (
              <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-amber-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Missing Values Detected</span>
                </div>
                <p className="text-slate-300">
                  Columns with missing data:{' '}
                  {displayInsights.filter((c) => c.missingPct > 0).map((c) => `${c.name} (${c.missingPct}%)`).join(', ')}.
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Zero Null Values</span>
                </div>
                <p className="text-slate-300">All fields have 100% data completeness with zero missing records.</p>
              </div>
            )}

            {displayInsights.some((c) => c.dataType === 'Date') && (
              <div className="p-4 rounded-2xl bg-red-950/40 border border-red-500/40 text-xs text-red-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-red-400">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Date Standardization Recommended</span>
                </div>
                <p className="text-slate-300">
                  Standardize date columns ({displayInsights.filter((c) => c.dataType === 'Date').map((c) => c.name).join(', ')}) to ISO-8601 (YYYY-MM-DD).
                </p>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/40 text-xs text-cyan-200 space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-cyan-400">
                <BadgeCheck className="w-4 h-4" />
                <span>Formula Defense & Sanitization</span>
              </div>
              <p className="text-slate-300">Enforce cell-level formula injection defense (=, +, -, @) before generating corporate reports.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
