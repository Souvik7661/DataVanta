import { useState } from 'react';
import { apiClient } from '../api/client';
import type { EmployeeSession } from '../types';

export type AuthMode = 'login' | 'signin';

interface UseAuthFormOptions {
  initialMode?: AuthMode;
  onSuccess?: (session: EmployeeSession, mode: AuthMode) => void;
}

export function useAuthForm({ initialMode = 'login', onSuccess }: UseAuthFormOptions) {
  const [employeeName, setEmployeeName] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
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

    const empId = employeeId.trim();
    const empName = employeeName.trim();

    if (mode === 'signin' && (!empName || !empId || !password.trim())) {
      setErrorMsg('Please enter Full Name, Employee ID, and Password');
      return;
    }
    if (mode === 'login' && (!empId || !password.trim())) {
      setErrorMsg('Please enter both Employee ID and Password');
      return;
    }

    setLoading(true);
    const result =
      mode === 'signin'
        ? await apiClient.signInEmployee(empId, empName, password)
        : await apiClient.loginEmployee(empId, password);
    setLoading(false);

    if (result.success) {
      const resolvedName = result.employee_name || empName || empId;
      const resolvedDb = result.workspace_db || `emp_work_${empId.toLowerCase()}`;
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
    mode,
    switchMode,
    errorMsg,
    successMsg,
    loading,
    clearError,
    handleSubmit,
  };
}
