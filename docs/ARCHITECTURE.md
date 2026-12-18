# DataVanta Enterprise Architecture Specification

**System Tagline:** *"From messy data to trusted business results."*  
**Architecture Pattern:** Modular Monolith with Isolated Deterministic Worker Pool  
**Security Model:** Zero Untrusted Code Execution with Cryptographic Sign-off  

---

## 1. Architectural Philosophy: AI Planning vs. Deterministic Execution

The core architectural thesis of DataVanta is the strict separation between **AI planning** and **deterministic data execution**:

1. **AI is the Planning Assistant:**
   - Interprets natural language user instructions.
   - Infers column types, anomaly patterns, and data quality risks.
   - Synthesizes structured, reviewable DAG workflow proposals.
   - **Crucial Rule:** The AI **never** generates or executes arbitrary code (`eval`, `exec`, or shell scripts) directly on customer data.

2. **Deterministic Engine is the Source of Truth:**
   - Executes strictly typed, pure transformation functions over tabular datasets.
   - Operates in isolated memory with guaranteed idempotency and auditability.
   - Protects spreadsheets against formula injection attacks (`=`, `+`, `-`, `@`).
   - Computes SHA-256 cryptographic hashes for end-to-end human verification before any job runs.

```
+-----------------------------------------------------------------------------------------+
|                                  DATAVANTA ARCHITECTURE                                 |
+-----------------------------------------------------------------------------------------+
|                                                                                         |
|   +-----------------------+        HTTP / REST          +---------------------------+   |
|   |  React 19 / TS UI     | <-------------------------> |  FastAPI Control Plane    |   |
|   |  (apps/web)           |                             |  (services/api)           |   |
|   +-----------------------+                             +---------------------------+   |
|                                                                    |                    |
|                                                                    v                    |
|                                                 +-----------------------------------+   |
|                                                 | AI Planning Engine                |   |
|                                                 | (engine/planner.py)               |   |
|                                                 | - Translates intent to DAG steps  |   |
|                                                 | - Identifies risks & assumptions  |   |
|                                                 +-----------------------------------+   |
|                                                                    |                    |
|                                                                    v                    |
|                                                 +-----------------------------------+   |
|                                                 | Cryptographic Approval Gate       |   |
|                                                 | SHA-256 Content-Hash Sign-Off     |   |
|                                                 +-----------------------------------+   |
|                                                                    |                    |
|                                                                    v                    |
|                                                 +-----------------------------------+   |
|                                                 | Deterministic Execution Runner    |   |
|                                                 | (engine/runner.py)                |   |
|                                                 | - Profiler (engine/profiler.py)   |   |
|                                                 | - Transformations (pure Python)   |   |
|                                                 | - Exporter & Formula Sanitizer    |   |
|                                                 +-----------------------------------+   |
|                                                                    |                    |
|                                                                    v                    |
|                                                 +-----------------------------------+   |
|                                                 | Verified Production Deliverables  |   |
|                                                 | (.xlsx, .csv, executive report)   |   |
|                                                 +-----------------------------------+   |
+-----------------------------------------------------------------------------------------+
```

---

## 2. Core Repository Layout

```
├── apps/
│   └── web/                   # Modern React 19 + TypeScript + Vite web application
│       ├── src/
│       │   ├── api/           # Unified API client with automatic offline demo fallback
│       │   ├── components/    # 9 product screen views, 3D hologram hero, and UI controls
│       │   └── types/         # Strongly typed TypeScript interfaces
│       ├── package.json
│       └── vite.config.ts
├── engine/                    # Deterministic, zero-eval Python data automation engine
│   ├── __init__.py            # Clean unified exports
│   ├── exporter.py            # Sanitized Excel/CSV export with formula injection guard
│   ├── planner.py             # Natural language intent to structured DAG plan
│   ├── profiler.py            # Deep statistical profiling & data quality scoring
│   ├── runner.py              # Sequential step runner with telemetry & metrics
│   ├── schema.py              # Canonical Pydantic v2 workflow schema & SHA-256 hasher
│   └── transformations.py     # Pure tabular transformations (whitespace, dates, dedup, etc.)
├── services/
│   └── api/
│       └── main.py            # High-performance FastAPI control plane REST service
├── tests/
│   ├── unit/                  # Deterministic engine unit tests (unittest & pytest compatible)
│   └── integration/           # End-to-end FastAPI endpoint integration tests
├── docs/                      # Enterprise documentation suite (Architecture, Security, Operations)
├── Dockerfile                 # Multi-stage production container configuration
├── docker-compose.yml         # Containerized local development & demo stack
├── Makefile                   # Developer and deployment automation shortcuts
└── requirements.txt           # Minimal Python dependencies
```

---

## 3. Data Model & Database Schema

For multi-tenant persistence in PostgreSQL, the system defines 7 relational tables:

1. **`workspaces`**: Tenant isolation boundaries with tier, quota, and storage settings.
2. **`users`**: Member identities with email, role (`Owner`, `Admin`, `Editor`, `Viewer`), and workspace membership.
3. **`datasets`**: Ingested raw files, metadata (rows, columns, format), S3 storage keys, and data quality scores.
4. **`dataset_profiles`**: Deep statistical profiling JSON (column types, null ratios, cardinality, anomalies).
5. **`workflows`**: AI-generated structured DAG plans with `workflow_spec` JSON and SHA-256 digest.
6. **`approvals`**: Cryptographic sign-off records binding user ID, approval timestamp, and workflow content hash.
7. **`jobs` & `job_steps`**: Asynchronous execution telemetry, live logs, step durations, and generated artifact references.

---

## 4. API Endpoints Reference

| Method | Route | Description |
|---|---|---|
| `GET` | `/v1/health` | Service health status and timestamp |
| `POST` | `/v1/uploads` | Uploads and profiles Excel (`.xlsx`) or CSV datasets |
| `GET` | `/v1/files/{file_id}` | Retrieves file metadata and indexing status |
| `GET` | `/v1/files/{file_id}/profile` | Returns column statistics, anomalies, and quality score |
| `POST` | `/v1/workflows/plan` | Generates structured workflow DAG proposal from natural language prompt |
| `POST` | `/v1/workflows/{id}/approve` | Cryptographically signs workflow definition with SHA-256 check |
| `POST` | `/v1/jobs` | Enqueues background deterministic execution job |
| `GET` | `/v1/jobs/{job_id}` | Polls real-time job execution progress, logs, and metrics |
| `GET` | `/v1/artifacts/{id}/download` | Downloads sanitized Excel workbook, CSV, or audit certificate |

