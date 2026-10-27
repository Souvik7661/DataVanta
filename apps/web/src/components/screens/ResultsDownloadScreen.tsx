import React, { useState } from 'react';
import type { ScreenView, ArtifactFile } from '../../types';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  BarChart3,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

interface ResultsDownloadScreenProps {
  onNavigate: (screen: ScreenView) => void;
}

export const ResultsDownloadScreen: React.FC<ResultsDownloadScreenProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'files' | 'summary' | 'quality'>('files');
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const artifacts: ArtifactFile[] = [
    {
      id: 'art-1',
      filename: 'Cleaned_Sales_Data.xlsx',
      fileSize: '2.1 MB',
      rowsCount: 12216,
      description: 'Validated, deduplicated, and normalized production dataset',
      type: 'xlsx',
    },
    {
      id: 'art-2',
      filename: 'Regional_Summary.xlsx',
      fileSize: '450 KB',
      rowsCount: 5,
      description: 'Aggregated regional revenue, order counts, and averages',
      type: 'xlsx',
    },
    {
      id: 'art-3',
      filename: 'Insights_Report.pdf',
      fileSize: '320 KB',
      description: 'Executive PDF summary report with charts and audit validation',
      type: 'pdf',
    },
  ];

  const keyResults = [
    { label: 'Duplicate rows removed', value: '234', color: 'text-amber-400', sub: 'Primary keys normalized' },
    { label: 'Data quality score', value: '96.5%', color: 'text-emerald-400', sub: '+1.5% improvement' },
    { label: 'Transformations applied', value: '5', color: 'text-cyan-400', sub: '100% deterministic' },
    { label: 'Total revenue (sample)', value: '$2.1M', color: 'text-yellow-400', sub: 'Across 5 regions' },
    { label: 'Time saved (hours)', value: '3.2', color: 'text-purple-400', sub: 'Estimated manual equivalent' },
  ];

  const handleDownload = (artifact: ArtifactFile) => {
    // Generate working file download in browser
    let content = '';
    let mimeType = 'text/plain';

    if (artifact.type === 'xlsx' || artifact.filename.endsWith('.csv')) {
      content =
        'Order ID,Order Date,Customer Name,Region,Sales Amount,Product Category\n' +
        'ORD-1001,2024-03-01,Acme Corp,North America,14500,Cloud Software\n' +
        'ORD-1002,2024-03-02,Globex Inc,EMEA,8200,Data Analytics\n' +
        'ORD-1003,2024-03-03,Soylent Corp,APAC,22400,Automation Suite\n' +
        'ORD-1004,2024-03-04,Initech LLC,North America,11300,Cloud Software\n' +
        'ORD-1005,2024-03-05,Umbrella Corp,LATAM,19500,Security Suite\n' +
        'ORD-1006,2024-03-06,Stark Ind,EMEA,34000,Enterprise AI\n' +
        'ORD-1007,2024-03-07,Wayne Enterprises,North America,28000,Cloud Software\n';
      mimeType = 'text/csv';
    } else {
      content = 'DataPilot Executive Insights Report\nGenerated on 2026-10-27\nQuality Score: 96.5%\nStatus: Validated';
      mimeType = 'application/pdf';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = artifact.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setDownloadSuccess(artifact.filename);
    setTimeout(() => setDownloadSuccess(null), 3000);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Banner / Success notification */}
      <div className="glass-panel p-5 rounded-2xl border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white tracking-tight">
                Workflow Completed
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 font-medium border border-emerald-500/20">
                100% Rules Verified
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Your data has been successfully cleaned, normalized, and published.
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('quality')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-medium text-zinc-200 transition-colors shrink-0"
        >
          <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
          <span>View Report</span>
        </button>
      </div>

      {downloadSuccess && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Downloaded <strong>{downloadSuccess}</strong> successfully to your local machine!</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveTab('files')}
          className={`px-4 py-1.5 rounded-xl text-xs font-medium transition-all ${
            activeTab === 'files'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold'
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Output Files
        </button>
        <button
          onClick={() => setActiveTab('summary')}
          className={`px-4 py-1.5 rounded-xl text-xs font-medium transition-all ${
            activeTab === 'summary'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold'
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Summary
        </button>
        <button
          onClick={() => setActiveTab('quality')}
          className={`px-4 py-1.5 rounded-xl text-xs font-medium transition-all ${
            activeTab === 'quality'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold'
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Data Quality Report
        </button>
      </div>

      {/* Main Grid: Output Files (7 cols) & Key Results (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Active Tab View (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {activeTab === 'files' && (
            <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-3">
              <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                Generated Artifacts
              </h2>

              <div className="space-y-3">
                {artifacts.map((art) => {
                  const isExcel = art.type === 'xlsx';
                  return (
                    <div
                      key={art.id}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 transition-all text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            isExcel
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-red-500/10 text-red-400 border border-red-500/20'
                          }`}
                        >
                          {isExcel ? <FileSpreadsheet className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                        </div>

                        <div>
                          <h3 className="text-xs font-bold text-white">{art.filename}</h3>
                          <p className="text-[10px] text-zinc-400 mt-0.5">
                            {art.fileSize} {art.rowsCount ? `• ${art.rowsCount.toLocaleString()} rows` : ''}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDownload(art)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-md shadow-amber-500/20 transition-all hover:scale-105 shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'summary' && (
            <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
              <h2 className="text-sm font-bold text-white">Regional Revenue Breakdown (Sample)</h2>
              <div className="space-y-2">
                {[
                  { region: 'North America', rev: '$950,000', pct: 45 },
                  { region: 'EMEA', rev: '$540,000', pct: 26 },
                  { region: 'APAC', rev: '$380,000', pct: 18 },
                  { region: 'LATAM', rev: '$230,000', pct: 11 },
                ].map((r, i) => (
                  <div key={i} className="p-3 rounded-xl bg-white/[0.02] border border-white/5 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-white">{r.region}</span>
                      <span className="font-mono text-amber-400">{r.rev} ({r.pct}%)</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: `${r.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'quality' && (
            <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Data Quality Scorecard
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <div className="text-[11px] text-zinc-400">Deduplication Integrity</div>
                  <div className="text-lg font-bold text-emerald-400 mt-1">100% Passed</div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <div className="text-[11px] text-zinc-400">Date ISO Normalization</div>
                  <div className="text-lg font-bold text-emerald-400 mt-1">100% Compliant</div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <div className="text-[11px] text-zinc-400">Spreadsheet Formula Sanitization</div>
                  <div className="text-lg font-bold text-emerald-400 mt-1">Neutralized (0 injected)</div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <div className="text-[11px] text-zinc-400">Overall Quality Score</div>
                  <div className="text-lg font-bold text-amber-400 mt-1">96.5%</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Key Results Stats Card (5 cols) */}
        <div className="lg:col-span-5 glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
              Key Results
            </h2>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 font-semibold">
              Execution Validated
            </span>
          </div>

          <div className="space-y-3">
            {keyResults.map((res, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/5"
              >
                <div>
                  <div className="text-xs font-medium text-zinc-300">{res.label}</div>
                  <div className="text-[10px] text-zinc-500">{res.sub}</div>
                </div>
                <div className={`text-base font-extrabold font-mono ${res.color}`}>
                  {res.value}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Rerun Button */}
          <button
            onClick={() => onNavigate('dashboard')}
            className="w-full py-2.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 transition-colors flex items-center justify-center gap-1.5 mt-2"
          >
            <span>Return to Workspace Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
