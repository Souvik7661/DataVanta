import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Shield, Users, X, Database, Eye, EyeOff } from 'lucide-react';
import { apiClient } from '../../api/client';
import type { AdminDirectoryResponse } from '../../types';
import { NeoButton } from '../NeoButton';
import { AlertBanner } from '../ui/AlertBanner';

interface AdminRegistryModalProps {
  open: boolean;
  onClose: () => void;
}

export const AdminRegistryModal: React.FC<AdminRegistryModalProps> = ({ open, onClose }) => {
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [directory, setDirectory] = useState<AdminDirectoryResponse | null>(null);
  const [showPasswords, setShowPasswords] = useState(false);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await apiClient.getAdminEmployees(adminId, adminPassword);
      setDirectory(res);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Admin access denied.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setDirectory(null);
    setAdminPassword('');
    setErrorMsg(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            className="bg-[#0E1019] rounded-[28px] p-6 sm:p-7 max-w-3xl w-full border border-amber-500/40 shadow-[0_0_45px_rgba(245,158,11,0.2)] relative text-left max-h-[88vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={handleClose}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-amber-950/60 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white tracking-tight">
                  Admin-Only Employee Database
                </h3>
                <p className="text-xs text-slate-400">
                  Separate registry database (<code>datavanta_admin.employees</code>) restricted exclusively to Admins.
                </p>
              </div>
            </div>

            {errorMsg && <AlertBanner variant="error" message={errorMsg} className="mb-4" />}

            {!directory ? (
              <form onSubmit={handleUnlock} className="space-y-4 mt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Admin ID</label>
                    <input
                      type="text"
                      value={adminId}
                      onChange={(e) => setAdminId(e.target.value)}
                      placeholder="ADMIN"
                      required
                      className="w-full bg-[#141724] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Admin Password</label>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="password"
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        placeholder="Enter admin password"
                        required
                        className="w-full bg-[#141724] border border-slate-700 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>
                <NeoButton variant="primary" type="submit" disabled={loading} className="px-5 py-2.5 text-xs">
                  <Shield className="w-3.5 h-3.5" />
                  <span>{loading ? 'Verifying...' : 'Unlock Admin Employee Registry'}</span>
                </NeoButton>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#131624] border border-slate-800">
                  <div className="flex items-center gap-4 text-xs">
                    <span className="flex items-center gap-1.5 text-amber-300 font-bold">
                      <Users className="w-4 h-4" />
                      Total Employees: {directory.total_employees}
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-400">
                      <Database className="w-3.5 h-3.5 text-emerald-400" />
                      Database: <code>{directory.admin_database}</code>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPasswords((v) => !v)}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
                  >
                    {showPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showPasswords ? 'Hide Passwords' : 'Show Passwords'}</span>
                  </button>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#131624] text-slate-400 uppercase text-[10px]">
                      <tr>
                        <th className="px-4 py-2.5">Name</th>
                        <th className="px-4 py-2.5">Employee ID</th>
                        <th className="px-4 py-2.5">Password</th>
                        <th className="px-4 py-2.5">Personal DB</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {directory.employees.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                            No employees registered yet.
                          </td>
                        </tr>
                      ) : (
                        directory.employees.map((emp) => (
                          <tr key={emp.employee_id} className="hover:bg-slate-900/40">
                            <td className="px-4 py-2.5 font-bold text-white">{emp.employee_name}</td>
                            <td className="px-4 py-2.5 font-mono text-amber-300">{emp.employee_id}</td>
                            <td className="px-4 py-2.5 font-mono text-slate-300">
                              {showPasswords ? emp.password : '••••••••'}
                            </td>
                            <td className="px-4 py-2.5 font-mono text-emerald-400">{emp.workspace_db}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
