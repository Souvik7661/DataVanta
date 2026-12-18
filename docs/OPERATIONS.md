# DataVanta Enterprise Operations & Deployment Runbook

**Audience:** Site Reliability Engineers (SRE), DevOps Engineers, Platform Administrators  
**Platform Version:** 1.0.0  

---

## 1. Quickstart Deployment (Local & Demo)

### Prerequisites
- Python 3.10+ (tested on 3.10, 3.11, 3.12, 3.13, 3.14)
- Node.js 18+ (tested on Node 20 & 25)
- Docker & Docker Compose (optional for containerized deployment)

### Running Locally

```bash
# 1. Install dependencies
pip install -r requirements.txt
cd apps/web && npm install && cd ../..

# 2. Run unit and integration tests (under 50ms)
PYTHONPATH=. python3 -m unittest discover tests

# 3. Start FastAPI Control Plane backend (port 8000)
PYTHONPATH=. python3 -m uvicorn services.api.main:app --host 0.0.0.0 --port 8000 --reload

# 4. In a separate terminal, launch React Web Application (port 4000)
cd apps/web
npm run dev
```

Open:
- Application UI: **http://localhost:4000**
- Interactive Swagger API Documentation: **http://localhost:8000/docs**

---

## 2. Docker & Containerized Stack

Launch the entire stack with a single command:

```bash
docker-compose up --build -d
```

### Services Breakdown:
- **`web`**: React 19 production build served via Nginx (port 4000).
- **`api`**: FastAPI control plane service (port 8000).
- **`postgres`**: Relational metadata, audit logs, and workflow definitions (port 5432).
- **`redis`**: Asynchronous job queue and worker coordination (port 6379).
- **`minio`**: S3-compatible enterprise object storage for artifacts and datasets (port 9000).

---

## 3. Automated Test Strategy

The test suite validates both deterministic business logic and REST API contracts:

- **Deterministic Engine Tests (`tests/unit/test_engine.py`):**
  - Profiling missingness and duplicate detection accuracy.
  - Idempotency and purity of deduplication, whitespace trimming, and category normalization.
  - Formula injection defense verification for malicious spreadsheet cells.
  - Pydantic schema validation and deterministic SHA-256 canonical hashing.
  - End-to-end pipeline execution with step metrics.
- **API Integration Tests (`tests/integration/test_api.py`):**
  - Health check ping `/v1/health`.
  - Dataset metadata retrieval and column profiling `/v1/files/{id}/profile`.
  - AI workflow plan generation `/v1/workflows/plan`.
  - Cryptographic sign-off approval `/v1/workflows/{id}/approve`.
  - Background execution job dispatch `/v1/jobs`.

Run all tests via:
```bash
make test
# OR
PYTHONPATH=. python3 -m unittest discover tests
```

---

## 4. Backup, Recovery & Incident Response

### Backup Procedures
- **Metadata Database (PostgreSQL):** Daily automated pg_dump snapshot retained with 30-day point-in-time recovery (PITR).
- **Artifact Object Storage (S3 / MinIO):** Bucket versioning enabled with 90-day lifecycle transitions.

### Health Check Monitoring
- Ping endpoint `/v1/health` every 15 seconds.
- Alert triggers on:
  - HTTP status != 200 for 3 consecutive intervals.
  - Job execution latency exceeding 60 seconds for datasets under 100,000 rows.
  - Host memory utilization exceeding 85%.

