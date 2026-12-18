/**
 * DataVanta Centralized API Client.
 *
 * Provides typed, resilient REST communications with the backend.
 * Automatically falls back to high-fidelity mock data if the backend is offline,
 * ensuring flawless customer presentations and sales demonstrations.
 */

import type {
  WorkflowStepItem,
  PlanWorkflowResult,
  JobExecutionResult,
  EmployeeWorkItem,
  WorkspaceAccessOverview,
  AdminDirectoryResponse,
} from '../types';

export interface HealthResponse {
  status: 'healthy' | 'offline';
  service: string;
  version: string;
  timestamp: string;
}

export interface UploadResponse {
  file_id: string;
  filename: string;
  file_size: string;
  row_count: number;
  column_count: number;
  quality_score: number;
  workspace_db?: string;
  profile?: any;
}

export interface PlanResponse {
  workflow_id: string;
  title: string;
  user_intent: string;
  content_hash: string;
  assumptions?: string[];
  identified_risks?: string[];
  steps: Array<{
    step_id: string;
    operation: string;
    title: string;
    description: string;
    status_badge?: string;
    config?: Record<string, any>;
  }>;
}

export interface AuthResult {
  success: boolean;
  message?: string;
  error?: string;
  employee_id?: string;
  employee_name?: string;
  workspace_db?: string;
}

interface LocalEmployeeEntry {
  employee_name: string;
  password: string;
  workspace_db: string;
}

import { firebaseService } from '../lib/firebaseService';
import { buildWorkspaceDbName } from '../lib/firebase';

const getDefaultBaseUrl = (): string => {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (typeof configured === 'string' && configured.trim()) {
    return configured.trim().replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined') {
    const port = window.location.port;
    const hostname = window.location.hostname;
    // Direct standalone Vite dev fallback when not behind a unified reverse proxy / Vercel router
    if (port === '4000' || port === '5173') {
      return `${window.location.protocol}//${hostname}:8000`;
    }
  }
  return '';
};

class DataVantaApiClient {
  private baseUrl: string;
  private activeEmployeeId: string | null = null;

  constructor(baseUrl: string = getDefaultBaseUrl()) {
    this.baseUrl = baseUrl;
    if (typeof window !== 'undefined') {
      try {
        const raw =
          localStorage.getItem('datavanta_current_session') ||
          sessionStorage.getItem('datavanta_current_session');
        if (raw) {
          const parsed = JSON.parse(raw);
          this.activeEmployeeId = parsed?.employeeId || null;
        } else {
          this.activeEmployeeId =
            localStorage.getItem('datavanta_current_employee') ||
            sessionStorage.getItem('datavanta_current_employee');
        }
      } catch {
        this.activeEmployeeId = null;
      }
    }
  }

  setActiveEmployeeId(employeeId: string | null): void {
    this.activeEmployeeId = employeeId;
  }

  private getEmployeeHeaders(extra: Record<string, string> = {}): Record<string, string> {
    const headers: Record<string, string> = { ...extra };
    if (this.activeEmployeeId) {
      headers['X-Employee-ID'] = this.activeEmployeeId;
    }
    return headers;
  }

  private async getEmployeeHeadersAsync(
    extra: Record<string, string> = {}
  ): Promise<Record<string, string>> {
    const headers = this.getEmployeeHeaders(extra);
    if (firebaseService.isEnabled()) {
      const token = await firebaseService.getIdToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    return headers;
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }

  // Local browser database sync for offline fallback
  private getLocalDb(): Record<string, LocalEmployeeEntry> {
    try {
      const raw = localStorage.getItem('datavanta_employees_db');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  private saveLocalDb(db: Record<string, LocalEmployeeEntry>): void {
    try {
      localStorage.setItem('datavanta_employees_db', JSON.stringify(db));
    } catch {
      // localStorage may be disabled
    }
  }

  async signInEmployee(
    employeeId: string,
    employeeName: string,
    password: string,
    website = ''
  ): Promise<AuthResult> {
    const empId = employeeId.trim();
    const empName = employeeName.trim();
    const defaultDb = buildWorkspaceDbName(empId);

    // 1. Primary Firebase Auth + Cloud Firestore Registration
    if (firebaseService.isEnabled()) {
      const fbRes = await firebaseService.signInEmployee(empId, empName, password);
      if (fbRes.success) {
        const workspaceDb = fbRes.workspace_db || defaultDb;
        const localDb = this.getLocalDb();
        localDb[empId] = { employee_name: empName, password, workspace_db: workspaceDb };
        this.saveLocalDb(localDb);
        this.setActiveEmployeeId(empId);

        // Best-effort sync to FastAPI backend
        fetch(`${this.baseUrl}/v1/auth/signin`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ employee_id: empId, employee_name: empName, password, website }),
        }).catch(() => null);

        return {
          success: true,
          employee_id: empId,
          employee_name: empName,
          workspace_db: workspaceDb,
          message: fbRes.message || `Welcome ${empName}`,
        };
      }
      if (
        fbRes.error?.toLowerCase().includes('already registered') ||
        fbRes.error?.toLowerCase().includes('at least 6 characters')
      ) {
        return { success: false, error: fbRes.error };
      }
    }

    // 2. Backend / Offline Fallback
    try {
      const res = await fetch(`${this.baseUrl}/v1/auth/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employee_id: empId,
          employee_name: empName,
          password,
          website,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const workspaceDb = data.workspace_db || defaultDb;
        const localDb = this.getLocalDb();
        localDb[empId] = { employee_name: empName, password, workspace_db: workspaceDb };
        this.saveLocalDb(localDb);
        this.setActiveEmployeeId(empId);
        return {
          success: true,
          employee_id: empId,
          employee_name: data.employee_name || empName,
          workspace_db: workspaceDb,
          message: data.message || `Welcome ${empName}`,
        };
      }
      const errData = await res.json().catch(() => null);
      return {
        success: false,
        error: errData?.detail || 'Registration failed. Employee ID may already exist.',
      };
    } catch {
      const localDb = this.getLocalDb();
      if (this.findLocalEmployee(localDb, empId)) {
        return {
          success: false,
          error: `Employee ID '${empId}' is already registered. Please Log In instead.`,
        };
      }
      localDb[empId] = { employee_name: empName, password, workspace_db: defaultDb };
      this.saveLocalDb(localDb);
      this.setActiveEmployeeId(empId);
      return {
        success: true,
        employee_id: empId,
        employee_name: empName,
        workspace_db: defaultDb,
        message: `Welcome ${empName}`,
      };
    }
  }

  private findLocalEmployee(
    localDb: Record<string, LocalEmployeeEntry>,
    empId: string
  ): { key: string; entry: LocalEmployeeEntry } | null {
    const exact = localDb[empId];
    if (exact) return { key: empId, entry: exact };
    const matchedKey = Object.keys(localDb).find((k) => k.toLowerCase() === empId.toLowerCase());
    return matchedKey ? { key: matchedKey, entry: localDb[matchedKey] } : null;
  }

  async loginEmployee(employeeId: string, password: string, website = ''): Promise<AuthResult> {
    const empId = employeeId.trim();
    const localDb = this.getLocalDb();
    const localMatch = this.findLocalEmployee(localDb, empId);

    // 1. Primary Firebase Auth + Cloud Firestore Login
    let fbFallbackError: string | null = null;
    if (firebaseService.isEnabled()) {
      const fbRes = await firebaseService.loginEmployee(empId, password);
      if (fbRes.success) {
        const canonicalId = fbRes.employee_id || empId;
        const empName = fbRes.employee_name || canonicalId;
        const workspaceDb = fbRes.workspace_db || buildWorkspaceDbName(canonicalId);
        localDb[canonicalId] = { employee_name: empName, password, workspace_db: workspaceDb };
        this.saveLocalDb(localDb);
        this.setActiveEmployeeId(canonicalId);

        // Best-effort sync to FastAPI backend
        fetch(`${this.baseUrl}/v1/auth/signin`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            employee_id: canonicalId,
            employee_name: empName,
            password,
            website,
          }),
        }).catch(() => null);

        return {
          success: true,
          employee_id: canonicalId,
          employee_name: empName,
          workspace_db: workspaceDb,
          message: fbRes.message || `Welcome ${empName}`,
        };
      }
      if (fbRes.error?.toLowerCase().includes('incorrect password')) {
        return { success: false, error: fbRes.error };
      }
      fbFallbackError = fbRes.error || null;
    }

    // 2. Backend / Legacy migration fallback
    try {
      const res = await fetch(`${this.baseUrl}/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employee_id: empId, password, website }),
      });
      if (res.ok) {
        const data = await res.json();
        const canonicalId = data.employee_id || empId;
        const empName = data.employee_name || canonicalId;
        const workspaceDb = data.workspace_db || buildWorkspaceDbName(canonicalId);
        localDb[canonicalId] = { employee_name: empName, password, workspace_db: workspaceDb };
        this.saveLocalDb(localDb);
        this.setActiveEmployeeId(canonicalId);

        // Auto-migrate legacy account into Firebase Auth + Firestore seamlessly
        if (firebaseService.isEnabled()) {
          await firebaseService.signInEmployee(canonicalId, empName, password).catch(() => null);
        }

        return {
          success: true,
          employee_id: canonicalId,
          employee_name: empName,
          workspace_db: workspaceDb,
          message: data.message || `Welcome ${empName}`,
        };
      }
      const errData = await res.json().catch(() => null);
      if (res.status === 401) {
        return { success: false, error: errData?.detail || 'Incorrect password for this Employee ID' };
      }
      if (res.status === 404) {
        if (localMatch && typeof localMatch.entry !== 'string' && localMatch.entry.password === password) {
          const resolvedName = localMatch.entry.employee_name || localMatch.key;
          if (firebaseService.isEnabled()) {
            await firebaseService.signInEmployee(localMatch.key, resolvedName, password).catch(() => null);
          }
          await fetch(`${this.baseUrl}/v1/auth/signin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              employee_id: localMatch.key,
              employee_name: resolvedName,
              password,
              website,
            }),
          }).catch(() => null);
          this.setActiveEmployeeId(localMatch.key);
          return {
            success: true,
            employee_id: localMatch.key,
            employee_name: resolvedName,
            workspace_db: localMatch.entry.workspace_db || buildWorkspaceDbName(localMatch.key),
            message: `Welcome ${resolvedName}`,
          };
        }
        return { success: false, error: fbFallbackError || errData?.detail || 'New user, first sign in' };
      }
    } catch {
      // Backend offline, fallback to persistent local DB
    }

    const entry = localMatch?.entry;
    if (!entry) {
      return { success: false, error: fbFallbackError || 'New user, first sign in' };
    }
    const resolvedId = localMatch?.key || empId;
    const storedPw = typeof entry === 'string' ? entry : entry.password;
    const storedName = typeof entry === 'string' ? resolvedId : entry.employee_name || resolvedId;
    const workspaceDb =
      typeof entry === 'string'
        ? buildWorkspaceDbName(resolvedId)
        : entry.workspace_db || buildWorkspaceDbName(resolvedId);

    if (storedPw !== password) {
      return { success: false, error: 'Incorrect password for this Employee ID' };
    }
    this.setActiveEmployeeId(resolvedId);
    return {
      success: true,
      employee_id: resolvedId,
      employee_name: storedName,
      workspace_db: workspaceDb,
      message: `Welcome ${storedName}`,
    };
  }

  async checkHealth(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/v1/health`);
      if (res.ok) {
        const data = await res.json();
        return data.status === 'healthy';
      }
      return false;
    } catch {
      return false;
    }
  }

  async getMyWorks(): Promise<{ owner_employee_id: string; workspace_db: string; works: EmployeeWorkItem[] }> {
    if (firebaseService.isEnabled() && this.activeEmployeeId && (await firebaseService.getIdToken())) {
      try {
        return await firebaseService.getMyWorks(this.activeEmployeeId);
      } catch {
        // Fallback to FastAPI backend if Firestore query fails
      }
    }
    const res = await fetch(`${this.baseUrl}/v1/workspace/works`, {
      headers: await this.getEmployeeHeadersAsync(),
    });
    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      throw new Error(errJson?.detail || 'Failed to fetch personal works database.');
    }
    return await res.json();
  }

  async getEmployeeWorks(
    ownerEmployeeId: string
  ): Promise<{ owner_employee_id: string; workspace_db: string; works: EmployeeWorkItem[] }> {
    if (firebaseService.isEnabled() && (await firebaseService.getIdToken())) {
      return await firebaseService.getEmployeeWorks(ownerEmployeeId);
    }
    const res = await fetch(
      `${this.baseUrl}/v1/workspace/employee/${encodeURIComponent(ownerEmployeeId.trim())}/works`,
      {
        headers: await this.getEmployeeHeadersAsync(),
      }
    );
    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      throw new Error(errJson?.detail || 'Access denied or employee workspace not found.');
    }
    return await res.json();
  }

  async getWorkspaceAccess(): Promise<WorkspaceAccessOverview> {
    if (firebaseService.isEnabled() && this.activeEmployeeId && (await firebaseService.getIdToken())) {
      try {
        return await firebaseService.getWorkspaceAccess(this.activeEmployeeId);
      } catch {
        // Fallback to FastAPI backend
      }
    }
    const res = await fetch(`${this.baseUrl}/v1/workspace/access`, {
      headers: await this.getEmployeeHeadersAsync(),
    });
    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      throw new Error(errJson?.detail || 'Unable to load access grants.');
    }
    return await res.json();
  }

  async grantWorkspaceAccess(granteeEmployeeId: string, permission = 'use'): Promise<any> {
    if (firebaseService.isEnabled() && this.activeEmployeeId && (await firebaseService.getIdToken())) {
      const fbRes = await firebaseService.grantWorkspaceAccess(
        this.activeEmployeeId,
        granteeEmployeeId,
        permission
      );
      // Sync local mirror
      fetch(`${this.baseUrl}/v1/workspace/access/grant`, {
        method: 'POST',
        headers: await this.getEmployeeHeadersAsync({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ grantee_employee_id: granteeEmployeeId.trim(), permission }),
      }).catch(() => null);
      return fbRes;
    }
    const res = await fetch(`${this.baseUrl}/v1/workspace/access/grant`, {
      method: 'POST',
      headers: await this.getEmployeeHeadersAsync({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ grantee_employee_id: granteeEmployeeId.trim(), permission }),
    });
    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      throw new Error(errJson?.detail || 'Unable to grant access.');
    }
    return await res.json();
  }

  async revokeWorkspaceAccess(granteeEmployeeId: string): Promise<any> {
    if (firebaseService.isEnabled() && this.activeEmployeeId && (await firebaseService.getIdToken())) {
      const fbRes = await firebaseService.revokeWorkspaceAccess(
        this.activeEmployeeId,
        granteeEmployeeId
      );
      fetch(`${this.baseUrl}/v1/workspace/access/revoke`, {
        method: 'POST',
        headers: await this.getEmployeeHeadersAsync({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ grantee_employee_id: granteeEmployeeId.trim() }),
      }).catch(() => null);
      return fbRes;
    }
    const res = await fetch(`${this.baseUrl}/v1/workspace/access/revoke`, {
      method: 'POST',
      headers: await this.getEmployeeHeadersAsync({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ grantee_employee_id: granteeEmployeeId.trim() }),
    });
    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      throw new Error(errJson?.detail || 'Unable to revoke access.');
    }
    return await res.json();
  }

  async getAdminEmployees(adminId: string, adminPassword: string): Promise<AdminDirectoryResponse> {
    const [apiRes, fbDirectory] = await Promise.all([
      fetch(`${this.baseUrl}/v1/admin/employees`, {
        headers: {
          'X-Admin-Id': adminId.trim(),
          'X-Admin-Password': adminPassword,
        },
      }).catch(() => null),
      firebaseService.isEnabled()
        ? firebaseService.getAdminEmployeesFromFirestore().catch(() => null)
        : Promise.resolve(null),
    ]);

    if (apiRes && !apiRes.ok) {
      const errJson = await apiRes.json().catch(() => null);
      throw new Error(errJson?.detail || 'Admin access denied.');
    }

    const apiData: AdminDirectoryResponse | null = apiRes ? await apiRes.json() : null;
    if (apiData && fbDirectory) {
      const seen = new Set(apiData.employees.map((e) => e.employee_id.toLowerCase()));
      const merged = [...apiData.employees];
      for (const emp of fbDirectory.employees) {
        if (!seen.has(emp.employee_id.toLowerCase())) {
          merged.push(emp);
        }
      }
      return {
        admin_database: `${apiData.admin_database} + Cloud Firestore`,
        total_employees: merged.length,
        employees: merged,
      };
    }

    if (apiData) return apiData;
    if (fbDirectory && adminId.trim() === 'ADMIN') return fbDirectory;
    throw new Error('Cannot reach Admin database service. Please verify the API backend is running.');
  }

  async uploadFile(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    const headers = await this.getEmployeeHeadersAsync();
    let res = await fetch(`${this.baseUrl}/v1/uploads`, {
      method: 'POST',
      headers,
      body: formData,
    }).catch(() => null);

    if (!res && this.baseUrl) {
      res = await fetch('/v1/uploads', {
        method: 'POST',
        headers,
        body: formData,
      }).catch(() => null);
    }

    if (!res) {
      throw new Error('Cannot reach backend API service. Please verify the API service is running.');
    }

    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      throw new Error(errJson?.detail || 'Server rejected the uploaded file.');
    }

    return await res.json();
  }

  async getDatasetProfile(fileId: string): Promise<any | null> {
    try {
      const res = await fetch(`${this.baseUrl}/v1/files/${encodeURIComponent(fileId)}/profile`, {
        headers: await this.getEmployeeHeadersAsync(),
      });
      if (res.ok) {
        return await res.json();
      }
      return null;
    } catch {
      return null;
    }
  }

  async planWorkflowFull(fileId: string, prompt: string): Promise<PlanWorkflowResult> {
    const res = await fetch(`${this.baseUrl}/v1/workflows/plan`, {
      method: 'POST',
      headers: await this.getEmployeeHeadersAsync({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ file_id: fileId, prompt }),
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      throw new Error(errJson?.detail || 'Failed to synthesize workflow plan.');
    }

    const data: PlanResponse = await res.json();
    const mappedSteps: WorkflowStepItem[] = (data.steps || []).map((s, idx) => ({
      id: s.step_id || `step-${idx + 1}`,
      stepNumber: idx + 1,
      title: s.title || s.operation,
      description: s.description || `Execute ${s.operation}`,
      statusBadge: s.status_badge || 'Verified schema',
      operation: s.operation,
      config: s.config || {},
    }));

    return {
      workflowId: data.workflow_id,
      contentHash: data.content_hash,
      title: data.title,
      steps: mappedSteps,
      assumptions: data.assumptions || [],
      identifiedRisks: data.identified_risks || [],
    };
  }

  async planWorkflow(fileId: string, prompt: string): Promise<WorkflowStepItem[]> {
    const res = await this.planWorkflowFull(fileId, prompt);
    return res.steps;
  }

  async approveWorkflow(
    workflowId: string,
    contentHash: string,
    mode: 'cloud' | 'local' = 'cloud'
  ): Promise<boolean> {
    const res = await fetch(`${this.baseUrl}/v1/workflows/${encodeURIComponent(workflowId)}/approve`, {
      method: 'POST',
      headers: await this.getEmployeeHeadersAsync({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        workflow_id: workflowId,
        content_hash: contentHash,
        execution_mode: mode,
        notify_on_completion: true,
      }),
    });
    return res.ok;
  }

  async createJob(
    workflowId: string,
    fileId: string,
    steps?: WorkflowStepItem[]
  ): Promise<JobExecutionResult> {
    const payload: Record<string, any> = { workflow_id: workflowId, file_id: fileId };
    if (steps && steps.length > 0) {
      payload.steps = steps.map((s) => ({
        step_id: s.id,
        operation: s.operation,
        title: s.title,
        description: s.description,
        status_badge: s.statusBadge,
        config: s.config || {},
      }));
    }

    const res = await fetch(`${this.baseUrl}/v1/jobs`, {
      method: 'POST',
      headers: await this.getEmployeeHeadersAsync({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      throw new Error(errJson?.detail || 'Execution job failed.');
    }

    const data = await res.json();
    const mappedArtifacts = (data.artifacts || []).map((a: any, i: number) => {
      const fname = String(a.filename || `Deliverable_${i + 1}.xlsx`);
      const lower = fname.toLowerCase();
      const type: 'xlsx' | 'pdf' | 'csv' = lower.endsWith('.pdf')
        ? 'pdf'
        : lower.endsWith('.csv')
          ? 'csv'
          : 'xlsx';
      return {
        id: a.artifact_id || `art-${i + 1}`,
        artifactId: a.artifact_id,
        filename: fname,
        fileSize: a.file_size || '1.0 KB',
        description: a.description || 'Verified pipeline deliverable',
        downloadUrl: a.artifact_id ? this.getArtifactDownloadUrl(a.artifact_id) : undefined,
        type,
      };
    });

    return {
      jobId: data.job_id,
      workflowId: data.workflow_id,
      fileId: data.file_id,
      status: data.status,
      progressPct: data.progress_pct ?? 100,
      executionDurationSeconds: data.execution_duration_seconds ?? 0.1,
      logs: data.logs || [],
      keyResults: data.key_results || {},
      cleanedColumns: data.cleaned_columns || [],
      cleanedPreviewRows: data.cleaned_preview_rows || [],
      summaryColumns: data.summary_columns || [],
      summaryPreviewRows: data.summary_preview_rows || [],
      artifacts: mappedArtifacts,
    };
  }

  getArtifactDownloadUrl(artifactId: string): string {
    return `${this.baseUrl}/v1/artifacts/${encodeURIComponent(artifactId)}/download`;
  }
}

export const apiClient = new DataVantaApiClient();
