# DataPilot Deployment & Operations Guide

## 1. Local Development Quickstart

```bash
# 1. Clone repository & enter workspace
cd Automation

# 2. Setup dependencies & virtualenv
make install

# 3. Run test suite
make test

# 4. Start backend API service (Port 8000)
make run-api

# 5. In a separate terminal, start frontend (Port 3000)
make run-web
```

Navigate your browser to `http://localhost:3000` to interact with all 9 screens and animated features.

---

## 2. Docker Compose Deployment

Run the complete multi-tenant infrastructure including PostgreSQL 16, Redis 7, MinIO, FastAPI, and Vite:

```bash
docker compose up --build -d
```

- **Frontend Application:** `http://localhost:3000`
- **FastAPI Control Plane & Swagger Docs:** `http://localhost:8000/docs`
- **MinIO Object Console:** `http://localhost:9001` (User: `datapilot_minio`, Pass: `datapilot_minio_secret`)

---

## 3. Production Hardening Checklist
- Replace default `JWT_SECRET` with high-entropy 256-bit key.
- Enable TLS termination with strict HTTPS redirect and HSTS headers.
- Configure PostgreSQL connection pooling (PgBouncer).
- Configure S3 lifecycle policies for intermediate transformation artifacts (default 30-day retention).
