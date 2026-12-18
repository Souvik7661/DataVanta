# DataPilot | Enterprise AI Data Automation Platform

> *"From messy data to trusted business results."*

DataPilot is a commercial-grade, multi-tenant AI Data Automation Platform designed for enterprise analysts, finance teams, and operations departments. It bridges natural language AI planning with a **deterministic, cryptographically approved, and auditable execution engine**—eliminating untrusted code execution on corporate data.

---

## Key Enterprise Capabilities

1. **Deterministic Data Engine (Zero Untrusted Code Execution):**
   - Pure, idempotent tabular transformations (deduplication, date parsing to ISO-8601, whitespace trimming, category normalization, and group aggregations).
   - Built-in spreadsheet formula injection defense (`=`, `+`, `-`, `@`) protecting downstream Excel and Google Sheets consumers.
2. **AI Workflow Planner:**
   - Translates natural language business intent into reviewable, strictly typed Directed Acyclic Graphs (DAGs) conforming to Pydantic v2 schemas.
   - Automatically surfaces data quality risks, assumptions, and quality scores.
3. **Cryptographic Approval Gate (SHA-256 Content-Hash Binding):**
   - Every proposed workflow is hashed deterministically (`SHA-256(canonical_json(spec))`).
   - If any step or parameter is modified post-approval, the execution worker rejects the run.
4. **Deep Statistical Ingestion & Profiling:**
   - Drag-and-drop Excel (`.xlsx`, `.xls`) and CSV ingestion with instant type inference, null ratio calculations, cardinality analysis, and anomaly alerts.
5. **Real-time Observability & Audit Trail:**
   - Live streaming execution terminal with step progress, duration tracking, and telemetry.
6. **Executive Deliverable Generation:**
   - Cleaned production datasets (`.xlsx`, `.csv`) and executive compliance reports (`.pdf`).
7. **9-Screen Interactive Experience:**
   - Obsidian & warm amber luxury design system with an interactive 3D Holographic Wireframe Canvas, animated metrics, and screen navigation dock.

---

## System Architecture

```
├── apps/web/                  # React 19 + TypeScript + Vite interactive web interface
│   ├── src/api/               # Resilient API client with offline demo capability
│   ├── src/components/        # 9 product screen views, 3D hologram hero, and UI controls
│   └── src/types/             # Strongly typed TypeScript interfaces
├── engine/                    # Deterministic, zero-eval Python data automation engine
│   ├── exporter.py            # Sanitized Excel/CSV export with formula injection guard
│   ├── planner.py             # Natural language intent to structured DAG plan
│   ├── profiler.py            # Deep statistical profiling & data quality scoring
│   ├── runner.py              # Sequential step runner with telemetry & metrics
│   ├── schema.py              # Canonical Pydantic v2 workflow schema & SHA-256 hasher
│   └── transformations.py     # Pure tabular transformations (whitespace, dates, dedup, etc.)
├── services/api/              # High-performance FastAPI control plane REST service
├── tests/                     # Unit and integration test suites (sub-50ms execution)
├── docs/                      # Enterprise documentation suite:
│   ├── ARCHITECTURE.md        # Technical architecture, DAG engine, data model & schema
│   ├── SECURITY.md            # STRIDE threat model, OWASP Top 10 for LLMs, compliance
│   └── OPERATIONS.md          # Production deployment guide, Docker Compose, runbooks
├── docker-compose.yml         # Containerized local development & demo stack
├── Makefile                   # Automation shortcuts (install, test, run, build)
└── requirements.txt           # Minimal Python dependencies
```

---

## Quickstart & Demo

### Prerequisites
- Node.js 18+
- Python 3.10+

### Run Locally

```bash
# 1. Run all unit and API integration tests (30ms execution)
make test

# 2. Start FastAPI Control Plane backend (port 8000)
make run-api

# 3. Start React web application (port 4000)
make run-web
```

Access the applications:
- **Interactive UI & Screen Dock:** [http://localhost:4000](http://localhost:4000)
- **FastAPI OpenAPI Swagger Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)

---

## Enterprise Documentation

- [System Architecture Specification](docs/ARCHITECTURE.md)
- [Enterprise Security & Compliance Specification](docs/SECURITY.md)
- [Operations & Production Runbook](docs/OPERATIONS.md)

---

## License

Commercial Enterprise License — DataPilot Technologies.
