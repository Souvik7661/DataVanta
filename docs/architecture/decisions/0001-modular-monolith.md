# ADR 0001: Modular Monolith with Isolated Background Workers
**Status:** Accepted  
**Date:** 2026-10-27  
**Decision Maker:** Principal Software Architect & Technical Product Lead

## Context
DataPilot must support data ingestion, statistical profiling, AI-assisted workflow synthesis, strict human-in-the-loop approvals, and deterministic data transformation pipelines over large spreadsheets and datasets. Starting with a distributed microservices architecture (Kubernetes, distributed orchestrator, gRPC mesh) introduces excessive operational complexity, high latency, operational failure modes, and slower velocity prior to product-market validation.

## Decision
We architect DataPilot as a **Modular Monolith with Isolated Background Workers**:
1. **Control Plane (`services/api`)**: FastAPI application managing authentication, tenancy, file ingestion, dataset metadata, AI planning, and job dispatching.
2. **Data Plane (`services/worker` & `engine/`)**: Isolated asynchronous worker processes consuming from a persistent Redis/PostgreSQL queue. Workers run strictly bounded transformations without blocking API latency.
3. **Core Engine (`engine/`)**: Independent Python library completely decoupled from HTTP frameworks and database models. The engine can execute in the worker pool, in unit test harnesses, or in future desktop/edge runtimes (Tauri).

## Consequences
- Single cohesive codebase with strict module boundaries.
- Simplified local development via Docker Compose or native runtimes.
- Clear extraction path: if data plane compute demands independent auto-scaling, workers can be packaged into separate container pools without rewriting domain logic.
