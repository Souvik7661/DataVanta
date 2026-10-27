# DataPilot MVP Scope & Product Backlog

## 1. Product Scope Definition
DataPilot empowers data analysts and operations teams to automate repetitive dataset cleaning, normalization, deduplication, and regional reporting with AI-assisted planning and deterministic verification.

### In Scope (Commercial Vertical Slice v1.0)
1. **Multi-Tenant Identity & Workspaces:** Secure sign-in, workspace switcher, roles (`owner`, `admin`, `editor`, `viewer`).
2. **Dataset Ingestion & Storage:** Upload of `.xlsx` and `.csv` files up to 50MB, metadata indexing, SHA-256 integrity verification.
3. **Statistical Dataset Profiler:** Automatic computation of row count, column types, unique values, missingness percentages, quality score, and anomaly detection.
4. **AI Planning Engine:** Natural language prompt interpretation, multi-step structured workflow synthesis, ambiguity identification, risk warnings, and confidence scoring.
5. **Human-in-the-Loop Approval:** Interactive workflow inspection, parameter customization, execution target selection, and cryptographic content-hash signing.
6. **Deterministic Execution Engine:**
   - `inspect_dataset`
   - `trim_whitespace`
   - `normalize_categories`
   - `detect_missing_values`
   - `parse_date`
   - `normalize_types`
   - `detect_duplicates`
   - `remove_duplicates`
   - `aggregate`
   - `validate_data`
   - `export_dataset`
7. **Execution Monitor & Observability:** Live progress bar, step status indicators, live streaming log terminal with millisecond timestamps, real-time memory and row counters.
8. **Results & Export:** Multi-tab results console (Output Files, Summary, Data Quality Report), verified downloads of cleaned datasets (`.xlsx`, `.csv`) and executive reports (`.pdf`), key operational metrics (duplicate rows removed, data quality score, time saved calculation).
9. **Execution History & Audit Trail:** Immutable job runs and step logs.

### Out of Scope for MVP (Phase 2+)
- Unrestricted arbitrary Python execution (explicitly banned for security).
- Live SQL writeback connectors (read-only queries scheduled for v1.2).
- Native desktop installer (Tauri 2 target scheduled for Phase 3).
- Full billing integration (Stripe customer portal scheduled for Phase 8).

---

## 2. Implementation Backlog & Prioritization

| ID | Module | Feature Description | Priority | Dependencies | Status |
|---|---|---|---|---|---|
| **BL-101** | Architecture | Define system design, data models, threat models, and contracts | P0 | None | Completed |
| **BL-102** | Workflow Spec | Canonical Pydantic schemas and JSON Schema specifications | P0 | BL-101 | In Progress |
| **BL-103** | Engine | Deterministic transformation registry, profiler, and exporter | P0 | BL-102 | In Progress |
| **BL-104** | API Services | FastAPI endpoints for files, profiling, planning, jobs, and reports | P0 | BL-103 | In Progress |
| **BL-105** | Web App UI | 9 interconnected screens matching exact enterprise obsidian luxury design | P0 | BL-104 | In Progress |
| **BL-106** | Animations | 3D wireframe canvas holographic glow, progress bars, live logs, confetti | P0 | BL-105 | In Progress |
| **BL-107** | Test Suite | Unit tests for transformations, security test suite, E2E vertical slice | P1 | BL-103, BL-104 | Queued |
| **BL-108** | DevOps | Docker Compose, Makefile, and deployment guide | P1 | BL-101 | Queued |
