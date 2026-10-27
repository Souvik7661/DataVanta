# DataPilot | AI Data Automation Platform
> *"From messy data to trusted business results."*

DataPilot is a commercial-grade, multi-tenant AI Data Automation Platform designed for data analysts, operations teams, and growing enterprises. It combines **AI-assisted workflow planning** with a **deterministic, cryptographically approved, and auditable execution engine**.

---

## Key Platform Capabilities

1. **Enterprise Identity & Multi-Tenancy:** Secure authentication, isolated workspaces, role-based authorization (`Owner`, `Admin`, `Editor`, `Viewer`).
2. **Dataset Ingestion & Profiling:** Drag-and-drop Excel (`.xlsx`, `.xls`) and CSV ingestion, automated column type inference, uniqueness and missingness calculation, and anomaly detection.
3. **AI Planning Engine (Zero Untrusted Code Execution):** Natural language intent translation into structured, schema-validated DAGs with step explanations, risk identification, and validation rules.
4. **Cryptographic Approval Gate:** Immutable SHA-256 content-hash binding ensures no workflow modification can execute without explicit human sign-off.
5. **Deterministic Data Engine:** Pure, auditable transformations (deduplication, date parsing to ISO-8601, whitespace trimming, category normalization, and regional aggregations) with built-in spreadsheet formula injection guards.
6. **Live Execution Observability:** Real-time progress monitoring, step-level status tracking, and live streaming audit log terminal.
7. **Validated Artifact Delivery:** Instant generation and download of cleaned production datasets (`.xlsx`, `.csv`) and executive reports (`.pdf`).
8. **Interactive 9-Screen Animated UI:** Obsidian & warm amber luxury design system with an interactive 3D Holographic Wireframe Canvas, animated metrics, and seamless screen navigation dock.

---

## 9 Product Screens (Reference Design Alignment)

| Screen # | Screen Name | Description |
|---|---|---|
| **1** | **Landing / Hero** | 3D Holographic wireframe laptop canvas, ambient particles, feature badges, and instant demo tour. |
| **2** | **Auth / Sign-in** | Workspace sign-in, Google/Microsoft/SSO authentication, and one-click demo login. |
| **3** | **Workspace Dashboard** | Top KPI cards (Projects, Datasets, Workflows, Success Rate), Time Saved SVG chart, Recent Activity feed, and Quick Actions. |
| **4** | **Upload Data** | Drag & drop dropzone, instant one-click enterprise samples (`Sales_March.xlsx`), and format cards. |
| **5** | **Dataset Profile** | Overview, Data Preview table with pagination/search, Column Analysis, and automated suggestions. |
| **6** | **AI Workflow Builder** | Natural language prompt bar, example pills, streaming AI plan generator, and step parameter editor. |
| **7** | **Review & Approve** | Step details drawer, Cloud vs Local execution selection, and cryptographic SHA-256 signing. |
| **8** | **Execution Progress** | Animated progress bar (0% to 100%), step tracker, live streaming audit logs terminal, and cancel run. |
| **9** | **Results & Download** | Verified file downloads (`Cleaned_Sales_Data.xlsx`, `Regional_Summary.xlsx`, `Insights_Report.pdf`), key operational stats, and celebration confetti. |

---

## Quickstart

### Prerequisites
- Node.js 18+ (tested on v25)
- Python 3.10+ (tested on v3.14)
- Docker & Docker Compose (optional for full containerized stack)

### Local Development

```bash
# 1. Setup Python backend virtualenv & dependencies
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# 2. Run deterministic unit test suite
PYTHONPATH=. pytest tests/unit/test_engine.py -v

# 3. Start FastAPI backend (port 8000)
PYTHONPATH=. python -m uvicorn services.api.main:app --port 8000 --reload

# 4. In a separate terminal, install & run React frontend (port 3000)
cd apps/web
npm install
npm run dev
```

Open your browser to:  
👉 **http://localhost:3000** (Web Application & Screen Dock)  
👉 **http://localhost:8000/docs** (Interactive FastAPI Swagger Documentation)

---

## Architecture & Documentation

- [System Architecture Overview](docs/architecture/system-overview.md)
- [Data Model & Database Schema](docs/architecture/data-model.md)
- [ADR 0001: Modular Monolith with Isolated Workers](docs/architecture/decisions/0001-modular-monolith.md)
- [ADR 0002: Deterministic Engine vs AI Planning](docs/architecture/decisions/0002-deterministic-engine.md)
- [Threat Model & Security Specification](docs/security/threat-model.md)
- [Enterprise Data Handling & Privacy](docs/security/data-handling.md)
- [MVP Scope & Product Backlog](docs/product/mvp-scope.md)
- [Testing Strategy](docs/testing/strategy.md)
- [Deployment & Runbooks](docs/operations/deployment.md)

---

## License
Commercial Enterprise License — DataPilot Technologies.
