export type ScreenView =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'upload'
  | 'profile'
  | 'builder'
  | 'approve'
  | 'execution'
  | 'results';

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

export interface WorkflowExecutionState {
  workflowId: string;
  title: string;
  startedAt: string;
  progressPct: number;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  activeStepIndex: number;
  logs: string[];
  executionMode: 'cloud' | 'local';
}

export interface ArtifactFile {
  id: string;
  filename: string;
  fileSize: string;
  rowsCount?: number;
  description: string;
  downloadUrl?: string;
  type: 'xlsx' | 'pdf' | 'csv';
}
