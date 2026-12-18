export type ThemeMode = 'dark' | 'light';

export type ScreenView =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'upload'
  | 'profile'
  | 'builder'
  | 'approve'
  | 'execution'
  | 'results'
  | 'privacy'
  | 'terms'
  | 'notfound';

export interface ColumnInsight {
  name: string;
  dataType: string;
  uniqueValues: number;
  missingPct: number;
  quality: number;
  suggestions: string;
  sampleValues?: (string | number)[];
}

export interface DatasetMetadata {
  fileId: string;
  filename: string;
  uploadDate: string;
  rows: number;
  columns: number;
  fileSize: string;
  qualityScore: number;
  duplicateCount?: number;
  anomalies?: string[];
  columnInsights: ColumnInsight[];
}

export interface WorkflowStepItem {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  statusBadge: string;
  config: Record<string, any>;
  operation: string;
}

export interface PlanWorkflowResult {
  workflowId: string;
  contentHash: string;
  title: string;
  steps: WorkflowStepItem[];
  assumptions: string[];
  identifiedRisks: string[];
}

export interface ArtifactFile {
  id: string;
  artifactId?: string;
  filename: string;
  fileSize: string;
  rowsCount?: number;
  description: string;
  downloadUrl?: string;
  type: 'xlsx' | 'pdf' | 'csv';
}

export interface JobExecutionResult {
  jobId: string;
  workflowId: string;
  fileId: string;
  status: string;
  progressPct: number;
  executionDurationSeconds: number;
  logs: string[];
  keyResults: {
    initial_row_count?: number;
    final_row_count?: number;
    duplicate_rows_removed?: number;
    cells_cleaned?: number;
    data_quality_score?: number;
    transformations_applied?: number;
  };
  cleanedColumns: string[];
  cleanedPreviewRows: Record<string, any>[];
  summaryColumns: string[];
  summaryPreviewRows: Record<string, any>[];
  artifacts: ArtifactFile[];
}

export interface EmployeeSession {
  employeeId: string;
  employeeName: string;
  workspaceDb: string;
}

export interface EmployeeWorkItem {
  work_id: string;
  owner_employee_id: string;
  workspace_db: string;
  title: string;
  file_id: string;
  filename: string;
  workflow_id?: string | null;
  job_id?: string | null;
  prompt: string;
  status: string;
  row_count: number;
  column_count: number;
  quality_score: number;
  key_results: Record<string, any>;
  cleaned_preview_rows: Record<string, any>[];
  summary_preview_rows: Record<string, any>[];
  artifacts: any[];
  created_at: string;
}

export interface AccessGrantItem {
  grantee_employee_id: string;
  permission: string;
  granted_by: string;
  is_active: number;
  granted_at: string;
}

export interface SharedWorkspaceItem {
  owner_employee_id: string;
  owner_name: string;
  workspace_db: string;
  permission: string;
  granted_at: string;
}

export interface WorkspaceAccessOverview {
  workspace_db: string | null;
  granted_to: AccessGrantItem[];
  shared_with_me: SharedWorkspaceItem[];
}

export interface AdminEmployeeRecord {
  employee_id: string;
  employee_name: string;
  password: string;
  workspace_db: string;
  role: string;
  created_at: string;
}

export interface AdminDirectoryResponse {
  admin_database: string;
  total_employees: number;
  employees: AdminEmployeeRecord[];
}
