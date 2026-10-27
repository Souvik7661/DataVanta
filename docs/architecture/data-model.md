# DataPilot Data Model & Database Architecture

## 1. Overview
The DataPilot relational persistence layer is designed for **PostgreSQL 16+** using strict multi-tenancy, immutable auditability, and row-level tenant boundary isolation.

Binary payloads, raw uploads, intermediate step frames, and published deliverables are stored in S3-compatible Object Storage (MinIO in local development, AWS S3 / Cloudflare R2 in production) and referenced solely by deterministic content hashes (`sha256`), storage keys, and metadata records.

---

## 2. Entity-Relationship Model (Mermaid)

```mermaid
erDiagram
    WORKSPACES ||--o{ MEMBERSHIPS : has
    USERS ||--o{ MEMBERSHIPS : belongs_to
    WORKSPACES ||--o{ PROJECTS : contains
    PROJECTS ||--o{ FILES : stores
    FILES ||--o{ DATASETS : represents
    DATASETS ||--|| DATASET_PROFILES : profiles
    PROJECTS ||--o{ WORKFLOWS : organizes
    WORKFLOWS ||--o{ WORKFLOW_VERSIONS : versions
    WORKFLOW_VERSIONS ||--o{ WORKFLOW_APPROVALS : approves
    WORKFLOW_VERSIONS ||--o{ JOBS : executes
    JOBS ||--o{ JOB_STEPS : contains
    JOB_STEPS ||--o{ ARTIFACTS : produces
    JOBS ||--o{ VALIDATION_RESULTS : validates
    WORKSPACES ||--o{ AUDIT_EVENTS : logs
    WORKSPACES ||--o{ USAGE_RECORDS : tracks

    WORKSPACES {
        uuid id PK
        string slug UK
        string name
        string tier
        jsonb settings
        timestamp created_at
        timestamp updated_at
    }

    USERS {
        uuid id PK
        string email UK
        string full_name
        string password_hash
        boolean is_active
        timestamp created_at
    }

    MEMBERSHIPS {
        uuid id PK
        uuid workspace_id FK
        uuid user_id FK
        string role "owner | admin | editor | viewer"
        timestamp created_at
    }

    PROJECTS {
        uuid id PK
        uuid workspace_id FK
        string name
        string description
        timestamp created_at
    }

    FILES {
        uuid id PK
        uuid workspace_id FK
        uuid project_id FK
        string original_filename
        string storage_key
        string mime_type
        bigint file_size_bytes
        string sha256_hash
        string status
        timestamp created_at
    }

    DATASETS {
        uuid id PK
        uuid workspace_id FK
        uuid file_id FK
        string name
        integer row_count
        integer column_count
        jsonb schema_definition
        timestamp created_at
    }

    DATASET_PROFILES {
        uuid id PK
        uuid dataset_id FK
        float data_quality_score
        jsonb column_stats
        jsonb missingness_matrix
        jsonb anomalies
        timestamp profiled_at
    }

    WORKFLOWS {
        uuid id PK
        uuid workspace_id FK
        uuid project_id FK
        string title
        string description
        string current_version_tag
        timestamp created_at
    }

    WORKFLOW_VERSIONS {
        uuid id PK
        uuid workflow_id FK
        integer version_number
        string content_hash UK
        jsonb workflow_spec
        timestamp created_at
    }

    WORKFLOW_APPROVALS {
        uuid id PK
        uuid workflow_version_id FK
        uuid user_id FK
        string approved_content_hash
        string approval_note
        string execution_mode "cloud | local"
        timestamp approved_at
    }

    JOBS {
        uuid id PK
        uuid workspace_id FK
        uuid workflow_version_id FK
        uuid approval_id FK
        string status "queued | running | succeeded | failed | cancelled | needs_review"
        float progress_pct
        timestamp started_at
        timestamp finished_at
    }

    JOB_STEPS {
        uuid id PK
        uuid job_id FK
        string step_id
        string operation_name
        string status
        integer rows_processed
        float duration_seconds
        jsonb step_metrics
        text error_message
    }

    ARTIFACTS {
        uuid id PK
        uuid job_id FK
        uuid step_id FK
        string artifact_type "cleaned_dataset | summary_excel | pdf_report"
        string storage_key
        string sha256_hash
        bigint file_size_bytes
        timestamp created_at
    }

    VALIDATION_RESULTS {
        uuid id PK
        uuid job_id FK
        string rule_name
        string severity "info | warning | error | critical"
        boolean passed
        jsonb details
        timestamp checked_at
    }

    AUDIT_EVENTS {
        uuid id PK
        uuid workspace_id FK
        uuid actor_user_id FK
        string action
        string target_resource
        uuid resource_id
        jsonb payload_diff
        string ip_address
        timestamp occurred_at
    }

    USAGE_RECORDS {
        uuid id PK
        uuid workspace_id FK
        string metric_type "ai_tokens | compute_seconds | storage_bytes"
        bigint quantity
        timestamp recorded_at
    }
```

---

## 3. Strict Multi-Tenant Enforcement Rules
1. Every entity query MUST include `WHERE workspace_id = :current_workspace_id`.
2. Workspace resolution is validated server-side from signed session JWTs, never inferred from URL path parameters alone without verification against `MEMBERSHIPS`.
3. Object storage paths are scoped deterministically:
   `s3://datapilot-storage/{workspace_id}/{project_id}/{resource_id}/{sha256_hash}`
