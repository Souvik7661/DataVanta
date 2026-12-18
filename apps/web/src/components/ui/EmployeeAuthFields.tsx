import React from 'react';
import { Lock, User, UserCheck } from 'lucide-react';
import type { AuthMode } from '../../hooks/useAuthForm';

interface EmployeeAuthFieldsProps {
  mode: AuthMode;
  employeeName: string;
  setEmployeeName: (val: string) => void;
  employeeId: string;
  setEmployeeId: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  clearError: () => void;
  autoFocus?: boolean;
}

export const EmployeeAuthFields: React.FC<EmployeeAuthFieldsProps> = ({
  mode,
  employeeName,
  setEmployeeName,
  employeeId,
  setEmployeeId,
  password,
  setPassword,
  clearError,
  autoFocus = false,
}) => {
  const inputClasses =
    'w-full bg-[#131624] border border-slate-700 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-slate-500 font-medium focus:outline-none focus:border-red-500/80 focus:bg-[#161928] transition-all shadow-inner';

  return (
    <>
      {mode === 'signin' && (
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5">Full Name</label>
          <div className="relative">
            <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={employeeName}
              onChange={(e) => {
                setEmployeeName(e.target.value);
                clearError();
              }}
              placeholder="Enter your Name (e.g. XYZ)"
              required
              autoFocus={autoFocus}
              className={inputClasses}
            />
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs font-bold text-slate-300 mb-1.5">Employee ID</label>
        <div className="relative">
          <UserCheck className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={employeeId}
            onChange={(e) => {
              setEmployeeId(e.target.value);
              clearError();
            }}
            placeholder="Enter Employee ID"
            required
            autoFocus={autoFocus && mode === 'login'}
            className={inputClasses}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-300 mb-1.5">Password</label>
        <div className="relative">
          <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              clearError();
            }}
            placeholder="Enter password"
            required
            className={inputClasses}
          />
        </div>
      </div>
    </>
  );
};
