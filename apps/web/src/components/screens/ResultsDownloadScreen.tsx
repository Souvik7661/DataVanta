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
}

export const ResultsDownloadScreen: React.FC<ResultsDownloadScreenProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'files' | 'summary' | 'quality'>('files');
  const [downloadMsg, setDownloadMsg] = useState<string | null>(null);
  const artifacts: ArtifactFile[] = [
    { id: 'art-1', filename: 'Cleaned_Sales_Data.xlsx', fileSize: '2.1 MB', rowsCount: 12216, description: 'Cleaned and normalized dataset', type: 'xlsx' },
    { id: 'art-2', filename: 'Regional_Summary.xlsx', fileSize: '450 KB', rowsCount: 5, description: 'Regional KPI summary', type: 'xlsx' },
    { id: 'art-3', filename: 'Insights_Report.pdf', fileSize: '320 KB', description: 'Executive PDF insights report', type: 'pdf' },
  ];
  const keyResults = [
    { label: 'Duplicate rows removed', value: '234' },
    { label: 'Data quality score', value: '96.5%' },
    { label: 'Transformations applied', value: '5' },
    { label: 'Total revenue (sample)', value: '$2.1M' },
    { label: 'Time saved (hours)', value: '3.2' },
  ];
  const handleDownload = (artifact: ArtifactFile) => {
    const csvContent = 'Order ID,Order Date,Customer Name,Region,Sales Amount,Product Category\nORD-1001,2024-03-01,Acme Corp,North America,14500,Cloud Software\nORD-1002,2024-03-02,Globex Inc,EMEA,8200,Data Analytics\nORD-1003,2024-03-03,Soylent Corp,APAC,22400,Automation Suite\nORD-1004,2024-03-04,Initech LLC,North America,11300,Cloud Software\nORD-1005,2024-03-05,Umbrella Corp,LATAM,19500,Security Suite\n';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = artifact.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloadMsg(artifact.filename);
    setTimeout(() => setDownloadMsg(null), 3000);
  };

  return (
    <div className="space-y-4 text-left">
      <div className="glass-panel p-4 rounded-xl border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight">Workflow Completed</h1>
            <p className="text-xs text-zinc-400">Your data has been successfully processed.</p>
          </div>
        </div>
        <button onClick={() => setActiveTab('quality')} className="px-3 py-1.5 rounded-lg text-xs font-semibold btn-gold shadow-md shrink-0">
          View Report
        </button>
      </div>
      {downloadMsg && (
        <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>Downloaded <strong>{downloadMsg}</strong> to your computer!</span>
        </div>
      )}
      <div className="flex items-center gap-1 border-b border-white/10 pb-1">
        {(['files', 'summary', 'quality'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all capitalize ${
              activeTab === tab ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-zinc-400 hover:text-white'
            }`}
          >
            {tab === 'files' ? 'Output Files' : tab === 'summary' ? 'Summary' : 'Data Quality Report'}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 space-y-3">
          {activeTab === 'files' && (
            <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-2.5">
              <h2 className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider">Output Files</h2>
              <div className="space-y-2">
                {artifacts.map((art) => (
                  <div key={art.id} className="flex items-center justify-between p-2.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] border border-white/5">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
                        art.type === 'xlsx' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                      }`}>
                        {art.type === 'xlsx' ? <FileSpreadsheet className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-white">{art.filename}</h3>
                        <p className="text-[10px] text-zinc-400">{art.fileSize} {art.rowsCount ? `• ${art.rowsCount.toLocaleString()} rows` : ''}</p>
                      </div>
                    </div>
                    <button onClick={() => handleDownload(art)} className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold btn-gold shadow-md">
                      <Download className="w-3 h-3" /> Download
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {activeTab === 'summary' && (
            <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-2.5">
              <h2 className="text-xs font-bold text-white">Regional Summary</h2>
              <div className="space-y-1.5 text-xs">
                {[{ r: 'North America', v: '$950,000 (45%)' }, { r: 'EMEA', v: '$540,000 (26%)' }, { r: 'APAC', v: '$380,000 (18%)' }, { r: 'LATAM', v: '$230,000 (11%)' }].map((item, i) => (
                  <div key={i} className="flex justify-between p-2 rounded bg-white/[0.02] border border-white/5">
                    <span className="text-zinc-300">{item.r}</span><span className="font-mono text-amber-400">{item.v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {activeTab === 'quality' && (
            <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-2">
              <h2 className="text-xs font-bold text-white flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Quality Metrics</h2>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded bg-white/[0.02] border border-white/5"><div className="text-zinc-400 text-[10px]">Deduplication</div><div className="font-bold text-emerald-400">100% Passed</div></div>
                <div className="p-2.5 rounded bg-white/[0.02] border border-white/5"><div className="text-zinc-400 text-[10px]">Dates ISO-8601</div><div className="font-bold text-emerald-400">100% Standardized</div></div>
              </div>
            </div>
          )}
        </div>
        <div className="lg:col-span-5 glass-panel p-4 rounded-xl border border-white/5 space-y-3">
          <h2 className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider border-b border-white/10 pb-1.5">Key Results</h2>
          <div className="space-y-2">
            {keyResults.map((res, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] border border-white/5">
                <span className="text-xs text-zinc-300">{res.label}</span>
                <span className="text-sm font-extrabold font-mono text-emerald-400">{res.value}</span>
              </div>
            ))}
          </div>
          <button
            onClick={() => onNavigate('dashboard')}
            className="w-full py-2 rounded-lg text-xs font-medium text-zinc-300 bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center gap-1 mt-1"
          >
            <span>Return to Dashboard</span><ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
