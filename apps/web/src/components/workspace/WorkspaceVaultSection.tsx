import React, { useEffect, useState, useCallback } from 'react';
import {
  Database,
  KeyRound,
  Lock,
  RefreshCw,
  Shield,
  ShieldCheck,
  UserPlus,
  UserX,
  FolderSearch,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import type { EmployeeWorkItem, WorkspaceAccessOverview } from '../../types';
import { NeoButton } from '../NeoButton';
import { AlertBanner } from '../ui/AlertBanner';
import { AdminRegistryModal } from './AdminRegistryModal';

interface WorkspaceVaultSectionProps {
  employeeId?: string | null;
  workspaceDb?: string | null;
}

export const WorkspaceVaultSection: React.FC<WorkspaceVaultSectionProps> = ({
  employeeId = null,
  workspaceDb = null,
}) => {
  const [myWorks, setMyWorks] = useState<EmployeeWorkItem[]>([]);
  const [resolvedDb, setResolvedDb] = useState<string | null>(workspaceDb);
  const [accessOverview, setAccessOverview] = useState<WorkspaceAccessOverview | null>(null);
  const [granteeInput, setGranteeInput] = useState('');
  const [targetOwnerInput, setTargetOwnerInput] = useState('');
  const [sharedWorks, setSharedWorks] = useState<EmployeeWorkItem[] | null>(null);
  const [sharedOwnerLabel, setSharedOwnerLabel] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);

  const loadPersonalVault = useCallback(async () => {
    if (!employeeId) return;
    try {
      const [worksRes, accessRes] = await Promise.all([
        apiClient.getMyWorks(),
        apiClient.getWorkspaceAccess(),
      ]);
      setResolvedDb(worksRes.workspace_db || workspaceDb);
      setMyWorks(worksRes.works || []);
      setAccessOverview(accessRes);
    } catch {
      // Keep quiet on offline fallback
    } finally {
      setLoading(false);
    }
  }, [employeeId, workspaceDb]);

  useEffect(() => {
    let cancelled = false;
    if (!employeeId) return;
    Promise.all([apiClient.getMyWorks(), apiClient.getWorkspaceAccess()])
      .then(([worksRes, accessRes]) => {
        if (cancelled) return;
        setResolvedDb(worksRes.workspace_db || workspaceDb);
        setMyWorks(worksRes.works || []);
        setAccessOverview(accessRes);
      })
      .catch(() => {
        // Keep quiet on offline fallback
      });
    return () => {
      cancelled = true;
    };
  }, [employeeId, workspaceDb]);

  const handleGrant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!granteeInput.trim()) return;
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await apiClient.grantWorkspaceAccess(granteeInput.trim());
      setStatusMsg(res.message || `Access granted to ${granteeInput.trim()}`);
      setGranteeInput('');
      await loadPersonalVault();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to grant access.');
    }
  };

  const handleRevoke = async (granteeId: string) => {
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await apiClient.revokeWorkspaceAccess(granteeId);
      setStatusMsg(res.message || `Access revoked from ${granteeId}`);
      await loadPersonalVault();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to revoke access.');
    }
  };

  const handleFetchColleagueWorks = async (ownerIdOverride?: string) => {
    const targetOwner = (ownerIdOverride ?? targetOwnerInput).trim();
    if (!targetOwner) return;
    setErrorMsg(null);
    setStatusMsg(null);
    setSharedWorks(null);
    setSharedOwnerLabel(targetOwner);
    try {
      const res = await apiClient.getEmployeeWorks(targetOwner);
      setSharedWorks(res.works || []);
      setStatusMsg(`Fetched ${res.works.length} work(s) from ${targetOwner}'s database (${res.workspace_db}).`);
    } catch (err: any) {
      setErrorMsg(err?.message || `Access denied to ${targetOwner}'s database.`);
    }
  };

  if (!employeeId) return null;

  return (
    <div className="mt-5 space-y-5">
      {statusMsg && <AlertBanner variant="success" message={statusMsg} />}
      {errorMsg && <AlertBanner variant="error" message={errorMsg} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Employee's Own Dedicated Database */}
        <div className="lg:col-span-7 bg-[#0E1019] rounded-3xl p-6 border border-emerald-500/30 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-400" />
                <h2 className="text-base font-bold text-white">My Isolated Workspace Database</h2>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Database: <code className="text-emerald-300 font-bold">{resolvedDb || 'emp_work_...'}</code> • Zero clash with other employees
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadPersonalVault}
                className="px-3 py-1.5 rounded-full bg-[#131624] border border-slate-700 text-[11px] font-bold text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAdminModal(true)}
                className="px-3 py-1.5 rounded-full bg-amber-950/50 border border-amber-500/40 text-[11px] font-bold text-amber-300 hover:bg-amber-900/40 flex items-center gap-1 cursor-pointer"
              >
                <Shield className="w-3 h-3" />
                <span>Admin Registry</span>
              </button>
            </div>
          </div>

          {myWorks.length === 0 ? (
            <div className="p-5 rounded-2xl bg-[#131624]/80 border border-slate-800 text-xs text-slate-400 text-center">
              No pipeline runs saved in <code className="text-emerald-300">{resolvedDb}</code> yet. Run a workflow after uploading a file and it will save here automatically.
            </div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {myWorks.map((work) => (
                <div
                  key={work.work_id}
                  className="p-3 rounded-2xl bg-[#131624] border border-slate-800 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-white truncate">{work.title || work.filename}</div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {work.filename} • {work.row_count} rows × {work.column_count} cols • Quality {work.quality_score}%
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-[10px] font-bold text-emerald-300 shrink-0">
                    {work.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Cross-Employee Access Grants & Shared Works Fetch */}
        <div className="lg:col-span-5 bg-[#0E1019] rounded-3xl p-6 border border-slate-800/80 space-y-4">
          <div>
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-amber-400" />
              <h2 className="text-base font-bold text-white">Workspace Access Control</h2>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Other employees cannot access your works unless you explicitly grant access.
            </p>
          </div>

          <form onSubmit={handleGrant} className="flex gap-2">
            <input
              type="text"
              value={granteeInput}
              onChange={(e) => setGranteeInput(e.target.value)}
              placeholder="Grant access to Employee ID..."
              className="flex-1 bg-[#131624] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
            <NeoButton variant="primary" type="submit" className="px-3.5 py-2 text-xs shrink-0">
              <UserPlus className="w-3.5 h-3.5" />
              <span>Grant</span>
            </NeoButton>
          </form>

          {accessOverview && accessOverview.granted_to.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Granted by You
              </div>
              <div className="flex flex-wrap gap-1.5">
                {accessOverview.granted_to.map((g) => (
                  <span
                    key={g.grantee_employee_id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-[11px] font-bold text-emerald-300"
                  >
                    <ShieldCheck className="w-3 h-3" />
                    <span>{g.grantee_employee_id}</span>
                    <button
                      type="button"
                      onClick={() => handleRevoke(g.grantee_employee_id)}
                      title="Revoke access"
                      className="text-red-400 hover:text-red-300 cursor-pointer"
                    >
                      <UserX className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-slate-800 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Lock className="w-3 h-3 text-amber-400" />
              <span>Access Another Employee&apos;s Works</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={targetOwnerInput}
                onChange={(e) => setTargetOwnerInput(e.target.value)}
                placeholder="Owner Employee ID..."
                className="flex-1 bg-[#131624] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
              <NeoButton
                variant="secondary"
                type="button"
                onClick={() => handleFetchColleagueWorks()}
                className="px-3.5 py-2 text-xs shrink-0"
              >
                <FolderSearch className="w-3.5 h-3.5" />
                <span>Fetch</span>
              </NeoButton>
            </div>

            {accessOverview && accessOverview.shared_with_me.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {accessOverview.shared_with_me.map((s) => (
                  <button
                    key={s.owner_employee_id}
                    type="button"
                    onClick={() => {
                      setTargetOwnerInput(s.owner_employee_id);
                      handleFetchColleagueWorks(s.owner_employee_id);
                    }}
                    className="px-2.5 py-1 rounded-full bg-amber-950/50 border border-amber-500/40 text-[10px] font-bold text-amber-300 hover:bg-amber-900/40 cursor-pointer"
                  >
                    Shared by {s.owner_name} ({s.owner_employee_id})
                  </button>
                ))}
              </div>
            )}

            {sharedWorks && (
              <div className="mt-2 p-3 rounded-2xl bg-[#131624] border border-amber-500/30 space-y-1.5 max-h-36 overflow-y-auto">
                <div className="text-[10px] font-bold text-amber-300">
                  Works from {sharedOwnerLabel} ({sharedWorks.length})
                </div>
                {sharedWorks.length === 0 ? (
                  <div className="text-[11px] text-slate-400">Workspace granted, no works saved yet.</div>
                ) : (
                  sharedWorks.map((w) => (
                    <div key={w.work_id} className="text-[11px] text-slate-200 flex justify-between">
                      <span className="truncate font-semibold">{w.title || w.filename}</span>
                      <span className="text-slate-400 shrink-0 ml-2">{w.row_count} rows</span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <AdminRegistryModal open={showAdminModal} onClose={() => setShowAdminModal(false)} />
    </div>
  );
};
