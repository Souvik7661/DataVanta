# DataPilot Database Backup & Recovery Procedures
**Scope:** PostgreSQL 16 Metadata & Object Storage Artifacts

---

## 1. Automated Backup Strategy

### PostgreSQL Metadata
- **Continuous WAL Archiving:** Point-in-Time Recovery (PITR) with 5-minute RPO enabled via AWS RDS / Cloud SQL WAL shipping to cold storage.
- **Daily Full Snapshot:** Automated database dump scheduled daily at 02:00 UTC.
  ```bash
  # Manual snapshot command
  pg_dump -h localhost -U datapilot -d datapilot_db -F c -b -v -f /backups/datapilot_$(date +%Y%m%d_%H%M%S).dump
  ```

### S3-Compatible Object Storage
- **Object Versioning:** Enabled across `datapilot-artifacts` and `datapilot-uploads` buckets.
- **Cross-Region Replication (CRR):** Real-time asynchronous replication to secondary disaster-recovery region.
- **Immutable WORM (Write Once, Read Many):** Object lock retention policies applied to raw customer input datasets for 90 days.

---

## 2. Restore Test Procedure

Quarterly restore drill executed against isolated staging sandbox:

```bash
# 1. Spin up clean PostgreSQL container
docker run -d --name pg-restore-test -e POSTGRES_PASSWORD=restore_test -p 5433:5432 postgres:16-alpine

# 2. Restore from binary dump
pg_restore -h localhost -p 5433 -U postgres -d postgres -v /backups/latest.dump

# 3. Verify tenant isolation integrity
psql -h localhost -p 5433 -U postgres -c "SELECT COUNT(*) FROM workspaces;"
psql -h localhost -p 5433 -U postgres -c "SELECT COUNT(*) FROM workflow_versions;"
```
