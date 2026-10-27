# DataPilot Incident Response & Disaster Recovery Runbook
**Version:** 1.0.0  
**Target SLAs:** 99.9% Uptime, RTO < 30 Minutes, RPO < 5 Minutes  
**Classification:** Enterprise Operations Runbook

---

## 1. Severity Levels & Escalation Matrix

| Severity | Definition | Notification Time | Target RTO | Incident Commander |
|---|---|---|---|---|
| **SEV-1 (Critical)** | Core execution engine failure, cross-tenant isolation breach, or platform-wide outage. | Immediate (< 5 min) | < 30 min | Principal Architect / On-Call Lead |
| **SEV-2 (Major)** | AI Planning provider failure (fallback heuristic active), background job delays > 10 min. | < 15 min | < 2 hours | Senior Staff Engineer |
| **SEV-3 (Minor)** | Non-blocking UI glitch, reporting export delays on single workspace. | < 1 hour | < 8 hours | Duty Engineer |

---

## 2. Emergency Operational Runbooks

### Runbook 1: AI Provider Outage / Degraded Planner
1. **Symptom:** `POST /v1/workflows/plan` latency > 15s or HTTP 502/503 from external LLM API.
2. **Immediate Action:** The system automatically fails over to the local deterministic rule synthesizer (`engine/ai/planner.py:AIWorkflowPlanner.plan`).
3. **Manual Override:**
   ```bash
   # Set environment variable to force local heuristic planner
   export FORCE_LOCAL_PLANNER=true
   ```
4. **Verification:** Inspect telemetry logs: `Engine: Fallback Local Heuristic Planner engaged`.

### Runbook 2: Worker Queue Backpressure / Memory Exhaustion
1. **Symptom:** Redis queue length > 500 jobs, worker memory exceeding 85% threshold.
2. **Mitigation:**
   - Auto-scale worker pool containers.
   - Enforce row limit admission control (cap single-worker jobs at 1,000,000 rows).
   - Terminate hanging jobs exceeding the 10-minute timeout ceiling:
     `POST /v1/jobs/{job_id}/cancel`

### Runbook 3: Suspected Cross-Tenant Data Access or Security Incident
1. **Immediate Containment:** Revoke compromised workspace tokens immediately.
2. **Audit Extraction:**
   ```sql
   SELECT * FROM audit_events 
   WHERE workspace_id = :target_workspace_id 
     AND occurred_at > NOW() - INTERVAL '24 HOURS'
   ORDER BY occurred_at DESC;
   ```
3. **Storage Review:** Verify all presigned S3 URLs generated within incident window. Expire presigned URLs by rotating S3 bucket read credentials if needed.
