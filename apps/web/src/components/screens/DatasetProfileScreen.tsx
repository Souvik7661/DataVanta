import React, { useState } from 'react';
import type { ScreenView, ColumnInsight } from '../../types';
import {
  FileSpreadsheet,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Search,
  Sparkles,
  Rows3,
  Columns3,
  HardDrive,
  BadgeCheck,
} from 'lucide-react';

interface DatasetProfileScreenProps {
  onNavigate: (screen: ScreenView) => void;
  filename?: string;
  rows?: number;
  cols?: number;
}

export const DatasetProfileScreen: React.FC<DatasetProfileScreenProps> = ({
  onNavigate,
  filename = 'Sales_March.xlsx',
  rows = 12450,
  cols = 18,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'preview' | 'columns' | 'suggestions'>('overview');
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const columnInsights: ColumnInsight[] = [
    { name: 'Order ID', dataType: 'Text', uniqueValues: 12450, missingPct: 0.0, quality: 100, suggestions: 'OK' },
    { name: 'Order Date', dataType: 'Date', uniqueValues: 1230, missingPct: 0.5, quality: 95, suggestions: 'Standardize format' },
    { name: 'Customer Name', dataType: 'Text', uniqueValues: 2340, missingPct: 2.1, quality: 95, suggestions: 'Normalize names' },
    { name: 'Region', dataType: 'Text', uniqueValues: 5, missingPct: 0.0, quality: 100, suggestions: 'OK' },
    { name: 'Sales Amount', dataType: 'Number', uniqueValues: 6234, missingPct: 0.3, quality: 95, suggestions: 'Check outliers' },
    { name: 'Product Category', dataType: 'Text', uniqueValues: 12, missingPct: 1.2, quality: 97, suggestions: 'Normalize categories' },
  ];

  const sampleRawRows = [
    { orderId: 'ORD-1001', date: '2024-03-01', customer: 'Acme Corp', region: 'North America', amount: '$14,500', category: 'Cloud Software' },
    { orderId: 'ORD-1002', date: '03/02/2024', customer: 'Globex inc', region: 'EMEA', amount: '$8,200', category: 'Data Analytics' },
    { orderId: 'ORD-1003', date: '2024-03-03', customer: 'Soylent Corp', region: 'APAC', amount: '$22,400', category: 'Automation Suite' },
    { orderId: 'ORD-1004', date: '2024-03-04', customer: 'Initech LLC', region: 'North America', amount: '$11,300', category: 'Cloud Software' },
    { orderId: 'ORD-1005', date: '03/05/2024', customer: 'Umbrella Corp', region: 'LATAM', amount: '$19,500', category: 'Security Suite' },
    { orderId: 'ORD-1001', date: '2024-03-01', customer: 'Acme Corp', region: 'North America', amount: '$14,500', category: 'Cloud Software' }, // Duplicate
    { orderId: 'ORD-1006', date: '2024-03-06', customer: 'Stark Ind', region: 'EMEA', amount: '$34,000', category: 'Enterprise AI' },
  ];

  const handleReanalyze = () => {
    setIsReanalyzing(true);
    setTimeout(() => {
      setIsReanalyzing(false);
    }, 700);
  };

  const filteredColumns = columnInsights.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 text-left">
      {/* Top Banner / Dataset Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border border-white/5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white tracking-tight">
                {filename}
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 font-medium border border-emerald-500/20">
                Active Source
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Uploaded on Mar 18, 2024 • {rows.toLocaleString()} rows • {cols} columns • 3.2 MB
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleReanalyze}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-medium text-zinc-200 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isReanalyzing ? 'animate-spin' : ''}`} />
            <span>Re-analyze</span>
          </button>
          <button
            onClick={() => onNavigate('builder')}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-lg shadow-amber-500/20 transition-all hover:scale-105"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Create AI Workflow</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-white/10 pb-2">
        {(['overview', 'preview', 'columns', 'suggestions'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-xl text-xs font-medium transition-all capitalize ${
              activeTab === tab
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab === 'columns' ? 'Column Analysis' : tab === 'preview' ? 'Data Preview' : tab}
          </button>
        ))}
      </div>

      {/* Overview Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* 4 Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel p-4 rounded-2xl border border-white/5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                <Rows3 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white tracking-tight">{rows.toLocaleString()}</div>
                <div className="text-xs text-zinc-400">Rows</div>
              </div>
            </div>

            <div className="glass-panel p-4 rounded-2xl border border-white/5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0">
                <Columns3 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white tracking-tight">{cols}</div>
                <div className="text-xs text-zinc-400">Columns</div>
              </div>
            </div>

            <div className="glass-panel p-4 rounded-2xl border border-white/5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
                <HardDrive className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white tracking-tight">3.2 MB</div>
                <div className="text-xs text-zinc-400">File Size</div>
              </div>
            </div>

            <div className="glass-panel p-4 rounded-2xl border border-white/5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                <BadgeCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white tracking-tight flex items-center gap-1.5">
                  95%
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold">High</span>
                </div>
                <div className="text-xs text-zinc-400">Data Quality</div>
              </div>
            </div>
          </div>

          {/* Column Insights Table */}
          <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Column Insights</h2>
                <p className="text-xs text-zinc-400">Data types, uniqueness distribution, and missingness metrics</p>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    placeholder="Search column..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-[#14151a] border border-white/10 rounded-lg pl-8 pr-3 py-1 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/50"
                  />
                </div>
                <button
                  onClick={() => setActiveTab('columns')}
                  className="text-xs text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1"
                >
                  <span>View full analysis</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-zinc-400 font-medium">
                    <th className="pb-3 px-3">Column</th>
                    <th className="pb-3 px-3">Data Type</th>
                    <th className="pb-3 px-3">Unique Values</th>
                    <th className="pb-3 px-3">Missing %</th>
                    <th className="pb-3 px-3">Quality</th>
                    <th className="pb-3 px-3">Suggestions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredColumns.map((col, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-3 font-semibold text-zinc-200">{col.name}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-md bg-white/5 text-zinc-300 font-mono text-[11px]">
                          {col.dataType}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-zinc-300 font-mono">{col.uniqueValues.toLocaleString()}</td>
                      <td className="py-3 px-3">
                        <span className={col.missingPct > 0 ? 'text-amber-400' : 'text-zinc-400'}>
                          {col.missingPct}%
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-emerald-400">{col.quality}%</span>
                          <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${col.quality}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${
                          col.suggestions === 'OK'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {col.suggestions}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Data Preview Tab */}
      {activeTab === 'preview' && (
        <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">First 7 Sample Rows (Raw Ingest)</h2>
            <span className="text-xs text-zinc-500">Read-only preview</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-white/10 text-zinc-400">
                  <th className="pb-3 px-3">Order ID</th>
                  <th className="pb-3 px-3">Order Date</th>
                  <th className="pb-3 px-3">Customer Name</th>
                  <th className="pb-3 px-3">Region</th>
                  <th className="pb-3 px-3">Sales Amount</th>
                  <th className="pb-3 px-3">Product Category</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sampleRawRows.map((r, i) => (
                  <tr key={i} className={`hover:bg-white/[0.02] ${i === 5 ? 'bg-red-500/10' : ''}`}>
                    <td className="py-2.5 px-3 text-amber-300">{r.orderId}</td>
                    <td className="py-2.5 px-3 text-zinc-300">{r.date}</td>
                    <td className="py-2.5 px-3 text-zinc-200">{r.customer}</td>
                    <td className="py-2.5 px-3 text-zinc-300">{r.region}</td>
                    <td className="py-2.5 px-3 text-emerald-300">{r.amount}</td>
                    <td className="py-2.5 px-3 text-zinc-400">{r.category}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-amber-400/80 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            Highlighted row #6 is an exact duplicate of row #1 (`ORD-1001`), requiring cleanup.
          </p>
        </div>
      )}

      {/* Column Analysis Tab */}
      {activeTab === 'columns' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {columnInsights.map((col, idx) => (
            <div key={idx} className="glass-panel p-4 rounded-xl border border-white/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">{col.name}</span>
                <span className="text-xs font-mono text-zinc-400 px-2 py-0.5 rounded bg-white/5">{col.dataType}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs text-zinc-400 pt-2 border-t border-white/5">
                <div>Uniques: <span className="font-semibold text-white">{col.uniqueValues}</span></div>
                <div>Missing: <span className="font-semibold text-amber-400">{col.missingPct}%</span></div>
                <div>Quality: <span className="font-semibold text-emerald-400">{col.quality}%</span></div>
              </div>
              <div className="pt-1">
                <span className="text-[11px] text-zinc-400">Recommended Action: </span>
                <span className="text-[11px] text-amber-300 font-semibold">{col.suggestions}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Suggestions Tab */}
      {activeTab === 'suggestions' && (
        <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-3">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            AI Profiler Automated Recommendations
          </h2>
          <ul className="space-y-2 text-xs text-zinc-300">
            <li className="flex items-start gap-2 p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Purge 234 duplicate invoice records identified on key column <code className="text-amber-300">Order ID</code>.</span>
            </li>
            <li className="flex items-start gap-2 p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Standardize mixed date formats in <code className="text-amber-300">Order Date</code> (MM/DD/YYYY and YYYY-MM-DD) to ISO-8601.</span>
            </li>
            <li className="flex items-start gap-2 p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Trim leading/trailing whitespace and normalize customer capitalization across <code className="text-amber-300">Customer Name</code>.</span>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};
