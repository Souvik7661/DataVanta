# DataPilot System Architecture Overview
**Document Version:** 1.0.0  
**Status:** Approved Architecture Baseline  
**Classification:** Technical Architecture Specification  
**Tagline:** *"From messy data to trusted business results."*

---

## 1. Executive Summary & Product Vision

DataPilot is a commercial-grade, multi-tenant AI Data Automation Platform engineered for analysts, data teams, and growing enterprises. The system's foundational thesis is **separation of concerns between AI planning and deterministic data execution**:

- **AI is the Planning Assistant:** Natural language interpretation, schema inference, risk and ambiguity detection, workflow graph synthesis. AI **never** executes untrusted runtime code directly on customer data.
- **Deterministic Engine is the Source of Truth:** A strictly typed, versioned, audited execution pipeline operating over immutable input references. Every step produces cryptographically verifiable checksums, row count deltas, and validation reports.

```
+--------------------------------------------------------------------------------------------------+
|                                        DATAPILOT ARCHITECTURE                                    |
+--------------------------------------------------------------------------------------------------+
|                                                                                                  |
|   +-----------------------+         HTTPS / WSS          +-----------------------------------+   |
|   |   React 19 / TS UI    | <--------------------------> |    FastAPI Control Plane (v1)     |   |
|   |   Tailwind + Motion   |                              |    - Auth & Workspace Isolation   |   |
|   |   (Apps / Web)        |                              |    - Dataset Metadata & Profiling |   |
|   +-----------------------+                              |    - Rate Limiting & Audit Trail  |   |
|                                                          +-----------------------------------+   |
|                                                                     |              |             |
|                                                                     v              v             |
|                                        +--------------------------------+  +-----------------+   |
|                                        |  AI Planning Engine (Provider) |  | PostgreSQL 16   |   |
|                                        |  - Structured Plan Synthesis   |  | Multi-tenant DB |   |
|                                        |  - Risk & Ambiguity Analysis   |  +-----------------+   |
|                                        |  - Strict Pydantic Validation  |                        |
|                                        +--------------------------------+                        |
|                                                                     |                            |
|                                                                     v                            |
|                                        +--------------------------------+                        |
|                                        | Immutable Approval Sign-off    |                        |
|                                        | (Content Hash & User Token)    |                        |
|                                        +--------------------------------+                        |
|                                                                     |                            |
|                                                                     v                            |
|                                        +--------------------------------+                        |
|                                        | Redis / Async Background Queue |                        |
|                                        +--------------------------------+                        |
|                                                                     |                            |
|                                                                     v                            |
|                                        +----------------------------------------------------+    |
|                                        | Worker Execution Pool (Isolated Data Plane)        |    |
|                                        |  - Deterministic Transformation Registry           |    |
|                                        |  - Profiling, Cleaning, Deduplication, Aggregation |    |
|                                        |  - Quality Assertion Rules & Step-Level Checksums  |    |
|                                        +----------------------------------------------------+    |
|                                                                     |                            |
|                                                                     v                            |
|                                        +----------------------------------------------------+    |
|                                        | Encrypted Object Storage (Artifacts & Datasets)    |    |
|                                        | - Input Files (Read-Only)                          |    |
|                                        | - Validated Output Files (.xlsx, .csv, reports)   |    |
|                                        +----------------------------------------------------+    |
+--------------------------------------------------------------------------------------------------+
```

---

## 2. Core Architectural Principles

1. **Security by Design & Tenant Isolation:**
   - Every workspace is an isolated security boundary.
   - All tenant queries are explicitly scoped by `workspace_id`.
   - Role-Based Access Control (RBAC): `Owner`, `Admin`, `Editor`, `Viewer`.
   - Short-lived signed URLs for storage access; no raw binaries stored in relational tables.

2. **Immutable Input & Reproducible Execution:**
   - Raw uploaded files are stored immutably with SHA-256 integrity hashes.
   - Operations take explicit datasets as input and write new step artifacts.
   - Workflows are versioned; approval binds cryptographically to `workflow_version_id` and the plan's SHA-256 digest.

3. **Deterministic Transformation Registry:**
   - No arbitrary Python/Bash/SQL code execution.
   - Only registered, strictly typed transformation handlers (`inspect_dataset`, `trim_whitespace`, `normalize_categories`, `detect_missing_values`, `parse_date`, `normalize_types`, `detect_duplicates`, `remove_duplicates`, `aggregate`, `validate_data`, `export_dataset`).

4. **Zero-Trust AI Output:**
   - LLM output is untrusted input.
   - Must validate against the `WorkflowSpecification` Pydantic model.
   - If planning fails schema validation or exceeds safety thresholds, the engine rejects it and requests clarification.

---

## 3. Component Breakdown

| Component | Responsibility | Technologies |
|---|---|---|
| **apps/web** | Interactive UI with 9 screens, dark obsidian luxury styling, animated charts, execution monitor | React, TypeScript, Vite, Tailwind CSS, Lucide |
| **services/api** | RESTful Control Plane, authentication, workspace management, validation, storage proxy | FastAPI, Pydantic v2, SQLAlchemy, Uvicorn |
| **services/worker** | Background job execution, step sequencing, lease management, heartbeats | Python asyncio / Redis Queue / Celery |
| **engine/profiling** | Statistical dataset analysis, missingness, cardinality, data quality scoring | Pandas, NumPy, OpenPyXL |
| **engine/transformations** | Pure deterministic transformation functions | Pandas, PyArrow, OpenPyXL |
| **engine/validation** | Business rule assertions, output quality checks, threshold verification | Pydantic, Custom Rule Evaluators |
| **packages/workflow-spec** | Canonical workflow JSON schema, step contracts, operation definitions | JSON Schema, Pydantic |
| **packages/contracts** | Shared request/response DTOs for frontend/backend symmetry | TypeScript interfaces, Pydantic schemas |
