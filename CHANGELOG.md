# DataVanta Changelog

All notable changes to the DataVanta AI Data Automation Platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-10-27

### Added
- **Complete 9-Screen Executive Interface:**
  1. *Landing / Hero:* Interactive 3D Holographic Wireframe Canvas, animated particle physics, brand navigation, and interactive demo modal.
  2. *Auth / Sign-in:* Workspace credential entry, Google/Microsoft/SSO authentication hooks, and one-click demo login.
  3. *Workspace Dashboard:* KPI cards (Total Projects, Datasets, Workflows Run, Success Rate), Time Saved animated SVG sparkline chart, Recent Activity timeline, and Quick Actions grid.
  4. *Upload Data:* Drag-and-drop ingestion for `.xlsx`, `.csv`, `.txt`, instant one-click enterprise sample datasets, and cloud connector options.
  5. *Dataset Profile:* Statistical dataset profiler, 4 metric cards, interactive Data Preview table, Column Insights table with missingness bars, and actionable suggestions.
  6. *AI Workflow Builder:* Natural language prompt bar, example prompt pills, streaming workflow synthesis, step parameter editor modal.
  7. *Workflow Review & Approve:* Step details inspection, Cloud vs Local execution selection, notifications toggles, and cryptographic SHA-256 hash validation.
  8. *Execution Progress:* Real-time animated progress bar (0% to 100%), step tracker with pulsing execution badges, live streaming terminal audit logs with millisecond timestamps, and cancel run capability.
  9. *Results & Download:* Real browser file generation and download for `Cleaned_Sales_Data.xlsx`, `Regional_Summary.xlsx`, and `Insights_Report.pdf`, key results stats cards, celebration confetti burst, and Data Quality Scorecard tab.
- **Floating Navigation Dock:** Persistent bottom switcher allowing immediate 1-click inspection of all 9 screens with an automated demo tour walkthrough mode.
- **FastAPI Control Plane (v1 REST API):** High-performance endpoints for health check, dataset upload, profiling, AI planning, cryptographic approvals, job dispatching, and artifact downloads.
- **Deterministic Data Processing Engine:** Pure Python library with zero dynamic code execution risk:
  - `inspect_dataset`: Cardinality, quality scoring, missingness calculation.
  - `trim_whitespace`: Trims non-printable and outer whitespace across string columns.
  - `normalize_categories`: Title case and custom category mappings.
  - `parse_date`: Heterogeneous date parsing into ISO-8601 (`YYYY-MM-DD`).
  - `remove_duplicates`: Key-based and full-row deduplication.
  - `aggregate`: Grouping and metric calculation.
  - `validate_data`: Rule-based assertion checker.
  - `export_dataset`: Styled Excel output with formula injection neutralization.
- **Security & DevSecOps Controls:**
  - Spreadsheet formula injection protection neutralizing `=`, `+`, `-`, and `@` triggers.
  - Multi-tenant architecture design with strict `workspace_id` isolation.
  - Immutable workflow versioning with SHA-256 cryptographic binding.
  - Threat model according to STRIDE and OWASP Top 10 for LLM.
- **Comprehensive Documentation Suite:**
  - Architecture overview, data model ERD, ADRs 0001 and 0002.
  - Threat model, data handling and privacy policy.
  - Deployment runbook, incident response guide, backup and disaster recovery.
  - OpenAPI 3.1 schema specification.
