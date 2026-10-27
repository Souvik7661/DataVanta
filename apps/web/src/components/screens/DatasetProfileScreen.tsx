import React, { useState } from 'react';
import type { ScreenView, ColumnInsight } from '../../types';
import {
  FileSpreadsheet,
  RefreshCw,
  Search,
  Sparkles,
  Rows3,
  Columns3,
  HardDrive,
  BadgeCheck,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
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
    { orderId: 'ORD-1001', date: '2024-03-01', customer: 'Acme Corp', region: 'North America', amount: '$14,500', category: 'Cloud Software' },
  ];
  const handleReanalyze = () => {
    setIsReanalyzing(true);
    setTimeout(() => setIsReanalyzing(false), 500);
  };
  const filteredColumns = columnInsights.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
            <p className="text-[11px] text-zinc-400">Uploaded on Mar 18, 2024 • {rows.toLocaleString()} rows • {cols} columns • 3.2 MB</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleReanalyze} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-medium text-zinc-200">
            <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isReanalyzing ? 'animate-spin' : ''}`} />
            <span>Re-analyze</span>
          </button>
          <button onClick={() => onNavigate('builder')} className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold btn-gold shadow-md">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Workflow</span>
          </button>
        </div>
      </div>
      <div className="flex items-center gap-1 border-b border-white/10 pb-1.5">
        {(['overview', 'preview', 'columns', 'suggestions'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all capitalize ${
              activeTab === tab ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-zinc-400 hover:text-white'
            }`}
          >
            {tab === 'columns' ? 'Column Analysis' : tab === 'preview' ? 'Data Preview' : tab}
          </button>
        ))}
      </div>
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="glass-panel p-3.5 rounded-xl border border-white/5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0"><Rows3 className="w-4 h-4" /></div>
              <div><div className="text-xl font-bold text-white tracking-tight">{rows.toLocaleString()}</div><div className="text-[11px] text-zinc-400">Rows</div></div>
            </div>
            <div className="glass-panel p-3.5 rounded-xl border border-white/5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0"><Columns3 className="w-4 h-4" /></div>
              <div><div className="text-xl font-bold text-white tracking-tight">{cols}</div><div className="text-[11px] text-zinc-400">Columns</div></div>
            </div>
            <div className="glass-panel p-3.5 rounded-xl border border-white/5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0"><HardDrive className="w-4 h-4" /></div>
              <div><div className="text-xl font-bold text-white tracking-tight">3.2 MB</div><div className="text-[11px] text-zinc-400">File Size</div></div>
            </div>
            <div className="glass-panel p-3.5 rounded-xl border border-white/5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0"><BadgeCheck className="w-4 h-4" /></div>
              <div><div className="text-xl font-bold text-emerald-400 tracking-tight">95%</div><div className="text-[11px] text-zinc-400">Data Quality</div></div>
            </div>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xs font-bold text-white uppercase tracking-wider">Column Insights</h2>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3 h-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    placeholder="Search column..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-[#131418] border border-white/10 rounded-lg pl-7 pr-2.5 py-1 text-[11px] text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/50"
                  />
                </div>
                <button onClick={() => setActiveTab('columns')} className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1">
                  <span>View full analysis</span><ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-zinc-400 text-[11px]">
                    <th className="pb-2 px-2.5">Column</th>
                    <th className="pb-2 px-2.5">Data Type</th>
                    <th className="pb-2 px-2.5">Unique Values</th>
                    <th className="pb-2 px-2.5">Missing %</th>
                    <th className="pb-2 px-2.5">Quality</th>
                    <th className="pb-2 px-2.5">Suggestions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredColumns.map((col, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.02]">
                      <td className="py-2.5 px-2.5 font-semibold text-zinc-200">{col.name}</td>
                      <td className="py-2.5 px-2.5 text-zinc-400 font-mono text-[11px]">{col.dataType}</td>
                      <td className="py-2.5 px-2.5 text-zinc-300 font-mono text-[11px]">{col.uniqueValues.toLocaleString()}</td>
                      <td className="py-2.5 px-2.5 font-mono text-[11px] text-zinc-400">{col.missingPct}%</td>
                      <td className="py-2.5 px-2.5">
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold text-[10px]">{col.quality}%</span>
                      </td>
                      <td className="py-2.5 px-2.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${col.suggestions === 'OK' ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'}`}>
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
      {activeTab === 'preview' && (
        <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-3">
          <div className="flex items-center justify-between"><h2 className="text-xs font-bold text-white uppercase tracking-wider">Raw Ingest Preview</h2><span className="text-[11px] text-zinc-500">6 sample rows</span></div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-white/10 text-zinc-400 text-[11px]"><th className="pb-2 px-2">Order ID</th><th className="pb-2 px-2">Order Date</th><th className="pb-2 px-2">Customer</th><th className="pb-2 px-2">Region</th><th className="pb-2 px-2">Sales Amount</th><th className="pb-2 px-2">Category</th></tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-[11px]">
                {sampleRawRows.map((r, i) => (
                  <tr key={i} className={`hover:bg-white/[0.02] ${i === 5 ? 'bg-red-950/20' : ''}`}>
                    <td className="py-2 px-2 text-amber-300">{r.orderId}</td>
                    <td className="py-2 px-2 text-zinc-300">{r.date}</td>
                    <td className="py-2 px-2 text-zinc-200">{r.customer}</td>
                    <td className="py-2 px-2 text-zinc-300">{r.region}</td>
                    <td className="py-2 px-2 text-emerald-300">{r.amount}</td>
                    <td className="py-2 px-2 text-zinc-400">{r.category}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-amber-400/80 flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" /> Row #6 is duplicate of ORD-1001.</p>
        </div>
      )}
      {activeTab === 'columns' && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {columnInsights.map((col, idx) => (
            <div key={idx} className="glass-panel p-3 rounded-xl border border-white/5 space-y-1.5">
              <div className="flex items-center justify-between"><span className="text-xs font-bold text-white">{col.name}</span><span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-zinc-300">{col.dataType}</span></div>
              <div className="text-[11px] text-zinc-400">Uniques: <strong className="text-white">{col.uniqueValues}</strong> • Quality: <strong className="text-emerald-400">{col.quality}%</strong></div>
              <div className="text-[10px] text-amber-300 font-medium">Suggestion: {col.suggestions}</div>
            </div>
          ))}
        </div>
      )}
      {activeTab === 'suggestions' && (
        <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-2">
          <h2 className="text-xs font-bold text-white flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-amber-400" /> Automated Fixes Suggested:</h2>
          <ul className="space-y-1.5 text-xs text-zinc-300">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Remove 234 duplicate invoice rows on Order ID.</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Parse and standardize mixed date formats to ISO-8601.</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Trim whitespace and capitalize customer names.</li>
          </ul>
        </div>
      )}
    </div>
  );
};
