import { useState } from 'react';
import { apiClient } from '../api/client';
import type { EmployeeSession } from '../types';
import { trackEvent } from '../utils/analytics';

export type AuthMode = 'login' | 'signin';

interface UseAuthFormOptions {
  initialMode?: AuthMode;
  onSuccess?: (session: EmployeeSession, mode: AuthMode) => void;
}

function makeChallenge(): { a: number; b: number } {
  return {
    a: 2 + Math.floor(Math.random() * 7),
    b: 1 + Math.floor(Math.random() * 6),
  };
}

export function useAuthForm({ initialMode = 'login', onSuccess }: UseAuthFormOptions) {
  const [employeeName, setEmployeeName] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [challenge] = useState(makeChallenge);
  const [botAnswer, setBotAnswer] = useState('');
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const clearError = () => setErrorMsg(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (honeypot.trim()) {
      setErrorMsg('Automated bot submission rejected.');
      return;
    }

    const empId = employeeId.trim();
    const empName = employeeName.trim();

    if (mode === 'signin') {
      if (empName.length < 2) {
        setErrorMsg('Please enter a valid full name (at least 2 characters).');
        return;
      }
      if (!/^[a-zA-Z0-9_-]{3,40}$/.test(empId)) {
        setErrorMsg('Employee ID must be 3–40 characters using letters, numbers, "-" or "_".');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters long.');
        return;
      }
      if (Number(botAnswer.trim()) !== challenge.a + challenge.b) {
        setErrorMsg(`Human verification failed: please enter the sum of ${challenge.a} + ${challenge.b}.`);
        return;
      }
    } else if (!empId || !password.trim()) {
      setErrorMsg('Please enter both Employee ID and Password.');
      return;
    }

    setLoading(true);
    const result =
      mode === 'signin'
        ? await apiClient.signInEmployee(empId, empName, password, honeypot)
        : await apiClient.loginEmployee(empId, password, honeypot);
    setLoading(false);

    if (result.success) {
      const resolvedName = result.employee_name || empName || empId;
      const resolvedDb = result.workspace_db || `emp_work_${empId.toLowerCase()}`;
      trackEvent(mode === 'signin' ? 'auth_signin' : 'auth_login', 'auth');
      setSuccessMsg(
        mode === 'signin'
          ? `Welcome ${resolvedName}! Personal database '${resolvedDb}' created.`
          : `Welcome ${resolvedName}`
      );
      onSuccess?.(
        {
          employeeId: empId,
          employeeName: resolvedName,
          workspaceDb: resolvedDb,
        },
        mode
      );
    } else {
      setErrorMsg(
        result.error || (mode === 'signin' ? 'Failed to save credentials.' : 'New user, first sign in')
      );
    }
  };

  return {
    employeeName,
    setEmployeeName,
    employeeId,
    setEmployeeId,
    password,
    setPassword,
    honeypot,
    setHoneypot,
    challengeLabel: `${challenge.a} + ${challenge.b}`,
    botAnswer,
    setBotAnswer,
    mode,
    switchMode,
    errorMsg,
    successMsg,
    loading,
    clearError,
    handleSubmit,
  };
}
