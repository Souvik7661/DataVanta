import React, { useId } from 'react';
import { Lock, ShieldCheck, User, UserCheck } from 'lucide-react';
import type { AuthMode } from '../../hooks/useAuthForm';

interface EmployeeAuthFieldsProps {
  mode: AuthMode;
  employeeName: string;
  setEmployeeName: (val: string) => void;
  employeeId: string;
  setEmployeeId: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  honeypot?: string;
  setHoneypot?: (val: string) => void;
  challengeLabel?: string;
  botAnswer?: string;
  setBotAnswer?: (val: string) => void;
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
  honeypot = '',
  setHoneypot,
  challengeLabel = '',
  botAnswer = '',
  setBotAnswer,
  clearError,
  autoFocus = false,
}) => {
  const uid = useId();
  const inputClasses =
    'w-full bg-[#131624] border border-slate-700 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-slate-400 font-medium focus:outline-none focus:border-red-500/80 focus:bg-[#161928] transition-all shadow-inner';

  return (
    <>
      {/* Hidden anti-spam honeypot field */}
      {setHoneypot && (
        <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden opacity-0">
          <label htmlFor={`${uid}-website`}>Company Website</label>
          <input
            id={`${uid}-website`}
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>
      )}

      {mode === 'signin' && (
        <div>
          <label htmlFor={`${uid}-name`} className="block text-xs font-bold text-slate-200 mb-1.5">
            Full Name
          </label>
          <div className="relative">
            <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              id={`${uid}-name`}
              type="text"
              value={employeeName}
              onChange={(e) => {
                setEmployeeName(e.target.value);
                clearError();
              }}
              placeholder="Enter your full name"
              minLength={2}
              required
              autoComplete="name"
              autoFocus={autoFocus}
              className={inputClasses}
            />
          </div>
        </div>
      )}

      <div>
        <label htmlFor={`${uid}-empid`} className="block text-xs font-bold text-slate-200 mb-1.5">
          Employee ID
        </label>
        <div className="relative">
          <UserCheck className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            id={`${uid}-empid`}
            type="text"
            value={employeeId}
            onChange={(e) => {
              setEmployeeId(e.target.value);
              clearError();
            }}
            placeholder="Enter Employee ID"
            minLength={3}
            required
            autoComplete="username"
            autoFocus={autoFocus && mode === 'login'}
            className={inputClasses}
          />
        </div>
      </div>

      <div>
        <label htmlFor={`${uid}-pw`} className="block text-xs font-bold text-slate-200 mb-1.5">
          Password
        </label>
        <div className="relative">
          <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            id={`${uid}-pw`}
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              clearError();
            }}
            placeholder={mode === 'signin' ? 'Minimum 6 characters' : 'Enter your password'}
            minLength={mode === 'signin' ? 6 : 1}
            required
            autoComplete={mode === 'signin' ? 'new-password' : 'current-password'}
            className={inputClasses}
          />
        </div>
      </div>

      {mode === 'signin' && setBotAnswer && challengeLabel && (
        <div>
          <label htmlFor={`${uid}-bot`} className="block text-xs font-bold text-slate-200 mb-1.5">
            Bot Protection Check: What is <span className="text-amber-300">{challengeLabel}</span>?
          </label>
          <div className="relative">
            <ShieldCheck className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400" aria-hidden="true" />
            <input
              id={`${uid}-bot`}
              type="text"
              inputMode="numeric"
              pattern="[0-9]+"
              value={botAnswer}
              onChange={(e) => {
                setBotAnswer(e.target.value);
                clearError();
              }}
              placeholder="Enter numeric answer"
              required
              className={inputClasses}
            />
          </div>
        </div>
      )}
    </>
  );
};
