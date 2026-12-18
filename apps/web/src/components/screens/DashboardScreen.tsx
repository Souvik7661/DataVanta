import React, { lazy, Suspense } from 'react';
import type { ScreenView, ColumnInsight, JobExecutionResult } from '../../types';
import {
  Plus,
  HelpCircle,
  Calendar,
  Users,
  Hourglass,
  ArrowUpRight,
  Sparkles,
  FileSpreadsheet,
  CheckCircle2,
  Cpu,
  DownloadCloud,
  UploadCloud,
} from 'lucide-react';
import { NeoButton } from '../NeoButton';
import { DataVantaLogo } from '../DataVantaLogo';
import { UserAvatarBadge } from '../ui/UserAvatarBadge';

const WorkspaceVaultSection = lazy(() =>
  import('../workspace/WorkspaceVaultSection').then((m) => ({ default: m.WorkspaceVaultSection }))
);

interface DashboardScreenProps {
  onNavigate: (screen: ScreenView) => void;
  datasetCount?: number;
  workflowsRunCount?: number;
  lastActiveFile?: string | null;
  employeeId?: string | null;
  employeeName?: string | null;
  workspaceDb?: string | null;
  currentRows?: number;
  currentCols?: number;
  columnInsights?: ColumnInsight[];
  lastJobResult?: JobExecutionResult | null;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  onNavigate,
  datasetCount = 0,
  workflowsRunCount = 0,
  lastActiveFile = null,
  employeeId = null,
  employeeName = null,
  workspaceDb = null,
  currentRows = 0,
  currentCols = 0,
  columnInsights = [],
  lastJobResult = null,
}) => {
  // Compute real column type breakdown from uploaded file
  const typeCounts = columnInsights.reduce<Record<string, number>>((acc, col) => {
    const t = col.dataType || 'Text';
    acc[t] = (acc[t] || 0) + 1;
    return acc;
  }, {});
  const totalColsCount = Math.max(columnInsights.length, 1);

  const typeColors: Record<string, string> = {
    Text: '#EF4444',
    Number: '#F59E0B',
    Date: '#06B6D4',
    Boolean: '#10B981',
  };

  const kr = lastJobResult?.keyResults || {};

  return (
    <div className="w-full max-w-6xl mx-auto rounded-[32px] bg-[#0A0C14] p-4 sm:p-7 text-slate-100 shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-slate-800/80 font-sans transition-all">
      {/* Top Header Bar */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 pb-3 border-b border-slate-800/60">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#131624] border border-slate-700/80 text-white shadow-sm">
            <DataVantaLogo size={26} />
            <span className="text-xs font-bold tracking-wider uppercase text-slate-200">
              DataVanta Studio
            </span>
          </div>
          <NeoButton
            variant="primary"
            onClick={() => onNavigate('upload')}
            title="Upload New Dataset"
            className="w-8 h-8 p-0"
          >
            <Plus className="w-4 h-4" />
          </NeoButton>
          {lastActiveFile && (
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-semibold shadow-sm">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              {lastActiveFile}
            </span>
          )}
        </div>

        {/* Logged-in User Profile */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-full bg-[#131624] border border-slate-700/80 shadow-sm">
            <UserAvatarBadge employeeId={employeeId} employeeName={employeeName} />
          </div>
        </div>
      </header>

      {/* Section Title & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Workspace Overview
            </h1>
            <HelpCircle className="w-4 h-4 text-red-400" />
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Upload real spreadsheets, automate cleansing & standardization, and read or export verified deliverables.
          </p>
        </div>

        <NeoButton variant="primary" onClick={() => onNavigate('upload')} className="px-5 py-2 text-xs self-start sm:self-auto">
          <UploadCloud className="w-3.5 h-3.5" />
          <span>Upload Spreadsheet</span>
        </NeoButton>
      </div>

      {/* Main Grid: Active Pipeline Status (Left) + 4 Real KPI Cards (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5 items-stretch">
        {/* Left: Workspace Pipeline & Real Schema Card */}
        <div className="lg:col-span-7 bg-[#0E1019] rounded-3xl p-6 border border-red-500/30 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <span className="text-xs font-semibold text-slate-400 tracking-wide">
                Active Dataset & Processing Telemetry
              </span>
              <div className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-0.5">
                {datasetCount > 0 ? `${currentRows.toLocaleString()} Rows` : 'Ready for Ingest'}
              </div>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2.5 py-0.5 rounded-full shadow-sm">
                <ArrowUpRight className="w-3 h-3" /> {workflowsRunCount} Pipelines Run
              </span>
            </div>
          </div>

          {datasetCount === 0 ? (
            <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-red-950/60 border border-red-500/40 flex items-center justify-center text-red-400">
                <Sparkles className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">No Spreadsheets Uploaded Yet</p>
                <p className="text-xs text-slate-400 max-w-sm mt-1">
                  Upload any messy `.xlsx`, `.xls`, `.csv`, `.tsv`, or `.json` file to inspect columns, remove duplicates, fix dates, and read clean results.
                </p>
              </div>
              <NeoButton variant="primary" onClick={() => onNavigate('upload')} className="px-5 py-2 text-xs">
                <span>Upload First File</span>
              </NeoButton>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#131624] border border-slate-800">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Columns</div>
                  <div className="text-xl font-black text-white mt-0.5">{currentCols}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#131624] border border-slate-800">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Clean Rows</div>
                  <div className="text-xl font-black text-emerald-400 mt-0.5">
                    {(kr.final_row_count ?? currentRows).toLocaleString()}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#131624] border border-slate-800">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Duplicates Purged</div>
                  <div className="text-xl font-black text-red-400 mt-0.5">
                    {(kr.duplicate_rows_removed ?? 0).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Real Column Quality Bars */}
              <div className="space-y-2 pt-2">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Schema Completeness (Top Columns)
                </div>
                {columnInsights.slice(0, 4).map((col, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-200 truncate max-w-[200px]">
                        {col.name} <span className="text-[10px] text-slate-500">({col.dataType})</span>
                      </span>
                      <span className="font-bold text-amber-400">{col.quality}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#131624] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-red-500 to-amber-400 rounded-full"
                        style={{ width: `${col.quality}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right 4 KPI Cards Grid */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-3xl p-5 text-white shadow-[0_0_25px_rgba(239,68,68,0.25)] relative overflow-hidden flex flex-col justify-between min-h-[145px] bg-gradient-to-br from-[#8B1A1A] via-[#5C1425] to-[#78350F] border border-red-500/50">
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                <FileSpreadsheet className="w-4 h-4 text-amber-300" />
              </div>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white border border-white/20">
                {datasetCount > 0 ? 'Loaded' : 'Idle'}
              </span>
            </div>
            <div>
              <div className="text-lg font-black tracking-tight text-white mt-2 truncate">
                {lastActiveFile || 'No Active File'}
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs font-semibold text-white/90">Current Target File</span>
              </div>
            </div>
          </div>

          <div className="bg-[#0E1019] rounded-3xl p-5 border border-slate-800/80 shadow-sm flex flex-col justify-between min-h-[145px]">
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-amber-950/60 border border-amber-500/40 text-amber-400 flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-400">
                Session
              </span>
            </div>
            <div>
              <div className="text-3xl font-black tracking-tight text-white mt-2">{datasetCount}</div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs font-semibold text-slate-400">Files Uploaded</span>
              </div>
            </div>
          </div>

          <div className="bg-[#0E1019] rounded-3xl p-5 border border-slate-800/80 shadow-sm flex flex-col justify-between min-h-[145px]">
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-red-950/60 border border-red-500/40 text-red-400 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-400">
                Deterministic
              </span>
            </div>
            <div>
              <div className="text-3xl font-black tracking-tight text-white mt-2">{workflowsRunCount}</div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs font-semibold text-slate-400">Executed Pipelines</span>
              </div>
            </div>
          </div>

          <div className="bg-[#0E1019] rounded-3xl p-5 border border-slate-800/80 shadow-sm flex flex-col justify-between min-h-[145px]">
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-300 flex items-center justify-center">
                <Hourglass className="w-4 h-4" />
              </div>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-400">
                100% Guarded
              </span>
            </div>
            <div>
              <div className="text-2xl font-black tracking-tight text-white mt-2">
                {kr.data_quality_score !== undefined ? `${kr.data_quality_score}%` : 'Ready'}
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs font-semibold text-slate-400">Data Quality Score</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Schema Breakdown & 4-Step Automation Workflow */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left: Real Column Type Distribution */}
        <div className="bg-[#0E1019] rounded-3xl p-6 border border-slate-800/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white">Uploaded Schema Composition</h2>
            <span className="text-[11px] font-bold text-slate-400">{columnInsights.length} Columns</span>
          </div>

          {columnInsights.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Upload a dataset to view detected column types (Text, Number, Date, Boolean).
            </div>
          ) : (
            <div className="space-y-3">
              {Object.entries(typeCounts).map(([typeName, count]) => {
                const pct = Math.round((count / totalColsCount) * 100);
                const color = typeColors[typeName] || '#64748B';
                return (
                  <div key={typeName} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                        <span className="font-bold text-slate-200">{typeName} Columns</span>
                      </div>
                      <span className="font-mono text-slate-300">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#131624] rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Employee Time-Saving Automation Steps */}
        <div className="bg-[#0E1019] rounded-3xl p-6 border border-slate-800/80 shadow-sm flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">End-to-End Automation Pipeline</h2>
            <span className="text-[11px] font-bold text-emerald-400">Active Engine</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('upload')}
              className="p-3.5 rounded-2xl bg-[#131624] border border-slate-800 hover:border-red-500/40 text-left transition-all cursor-pointer"
            >
              <UploadCloud className="w-4 h-4 text-red-400 mb-1.5" />
              <div className="text-xs font-bold text-white">1. Upload File</div>
              <div className="text-[10px] text-slate-400">Excel, CSV, TSV, JSON</div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="p-3.5 rounded-2xl bg-[#131624] border border-slate-800 hover:border-amber-500/40 text-left transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-amber-400 mb-1.5" />
              <div className="text-xs font-bold text-white">2. Inspect Quality</div>
              <div className="text-[10px] text-slate-400">Duplicates & Null Audit</div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('builder')}
              className="p-3.5 rounded-2xl bg-[#131624] border border-slate-800 hover:border-cyan-500/40 text-left transition-all cursor-pointer"
            >
              <Cpu className="w-4 h-4 text-cyan-400 mb-1.5" />
              <div className="text-xs font-bold text-white">3. Build Pipeline</div>
              <div className="text-[10px] text-slate-400">AI DAG Transformation</div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('results')}
              className="p-3.5 rounded-2xl bg-[#131624] border border-slate-800 hover:border-emerald-500/40 text-left transition-all cursor-pointer"
            >
              <DownloadCloud className="w-4 h-4 text-emerald-400 mb-1.5" />
              <div className="text-xs font-bold text-white">4. Read & Export</div>
              <div className="text-[10px] text-slate-400">Clean Table + XLSX + PDF</div>
            </button>
          </div>
        </div>
      </div>

      <Suspense fallback={null}>
        <WorkspaceVaultSection employeeId={employeeId} workspaceDb={workspaceDb} />
      </Suspense>
    </div>
  );
};
