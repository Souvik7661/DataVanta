# DataVanta Multi-Database SQL Reference & Testing Queries

DataVanta isolates each employee inside their own personal database while storing employee credentials in a separate **Admin-only** registry database.

- **MySQL Server (`localhost:3306`):** Used automatically when the API server runs with MySQL reachable.
- **SQLite Fallback (`services/api/datapilot_admin.db` & `services/api/employee_dbs/*.db`):** Used automatically when MySQL is offline or unreachable in a local sandbox.

---

## 1. Admin-Only Registry Database (`datapilot_admin`)

Only the Admin can query the total count and credentials table.

### MySQL Queries (`mysql -u root -p`)

```sql
-- 1. List all databases (you will see `datapilot_admin` + each employee's `emp_work_<id>` DB)
SHOW DATABASES;

-- 2. Select the Admin-only database
USE datapilot_admin;

-- 3. View total number of registered employees
SELECT COUNT(*) AS total_employees FROM employees;
-- Or using the built-in summary view:
SELECT * FROM total_employees_summary;

-- 4. View all employees with Name, Employee ID, Password, and their personal database name
SELECT employee_id, employee_name, password, workspace_db, role, created_at
FROM employees
ORDER BY created_at DESC;
```

### Enforce Admin-Only Privileges in MySQL (Optional Hardening)

```sql
-- Restrict regular employee MySQL accounts so they CANNOT read datapilot_admin:
CREATE USER IF NOT EXISTS 'datapilot_emp'@'localhost' IDENTIFIED BY 'EmployeeAccess@123';
REVOKE ALL PRIVILEGES ON datapilot_admin.* FROM 'datapilot_emp'@'localhost';

-- Grant full Admin-only access to datapilot_admin:
CREATE USER IF NOT EXISTS 'datapilot_admin_user'@'localhost' IDENTIFIED BY 'Admin@123';
GRANT ALL PRIVILEGES ON datapilot_admin.* TO 'datapilot_admin_user'@'localhost';
FLUSH PRIVILEGES;
```

### SQLite Equivalent (`sqlite3 services/api/datapilot_admin.db`)

```sql
SELECT COUNT(*) AS total_employees FROM employees;
SELECT employee_id, employee_name, password, workspace_db, created_at FROM employees;
```

---

## 2. Per-Employee Dedicated Database (`emp_work_<employee_id>`)

When an employee registers (e.g., Employee ID `EMP101`, Name `XYZ`), DataVanta creates their isolated database `emp_work_emp101`.

### MySQL Queries for a Particular Employee

```sql
-- Select that employee's personal database (e.g., EMP101 -> emp_work_emp101)
USE emp_work_emp101;

-- View tables inside that employee's database
SHOW TABLES;

-- View uploaded datasets owned by this employee
SELECT file_id, filename, file_size, row_count, column_count, quality_score, created_at
FROM datasets
ORDER BY created_at DESC;

-- View all works / pipeline outputs created by this employee
SELECT work_id, title, filename, status, row_count, column_count, quality_score, created_at
FROM works
ORDER BY created_at DESC;
```

### SQLite Equivalent (`sqlite3 services/api/employee_dbs/emp_work_emp101.db`)

```sql
.tables
SELECT file_id, filename, row_count, quality_score, created_at FROM datasets;
SELECT work_id, title, filename, status, row_count, quality_score, created_at FROM works;
```

---

## 3. Cross-Employee Access Grants & Revocation

Employee B (`EMP102`) cannot fetch Employee A (`EMP101`)'s works unless Employee A has an active grant for `EMP102` in `emp_work_emp101.access_grants`.

### Grant Access (SQL)

```sql
USE emp_work_emp101;

INSERT INTO access_grants (grantee_employee_id, permission, granted_by, is_active, revoked_at)
VALUES ('EMP102', 'use', 'EMP101', 1, NULL)
ON DUPLICATE KEY UPDATE is_active = 1, revoked_at = NULL, granted_at = CURRENT_TIMESTAMP;
```

### Check Who Has Access / Verify Grant

```sql
-- View active grants inside EMP101's database
SELECT grantee_employee_id, permission, granted_by, is_active, granted_at
FROM emp_work_emp101.access_grants
WHERE is_active = 1;

-- Gate query: returns rows ONLY if EMP102 was explicitly granted active access by EMP101
SELECT w.work_id, w.title, w.filename, w.status, w.quality_score
FROM emp_work_emp101.works AS w
INNER JOIN emp_work_emp101.access_grants AS g
  ON g.grantee_employee_id = 'EMP102' AND g.is_active = 1;
```

### Revoke Access (SQL)

```sql
USE emp_work_emp101;

UPDATE access_grants
SET is_active = 0, revoked_at = CURRENT_TIMESTAMP
WHERE grantee_employee_id = 'EMP102';
```

---

## 4. Testing Sign-In, Login ("Welcome XYZ"), & Access via API (`curl`)

```bash
# 1. Sign In (New User) - automatically creates emp_work_emp101 & stores Name/ID/Password in datapilot_admin
curl -X POST http://localhost:8000/v1/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"employee_id":"EMP101","employee_name":"XYZ","password":"mypassword"}'

# 2. Login (Existing User) - returns {"message":"Welcome XYZ", ...}
curl -X POST http://localhost:8000/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"employee_id":"EMP101","password":"mypassword"}'

# 3. Fetch EMP101's own works from their dedicated DB
curl http://localhost:8000/v1/workspace/works \
  -H "X-Employee-ID: EMP101"

# 4. Try accessing EMP101's works as EMP102 BEFORE grant -> returns 403 Forbidden
curl http://localhost:8000/v1/workspace/employee/EMP101/works \
  -H "X-Employee-ID: EMP102"

# 5. EMP101 grants access to EMP102
curl -X POST http://localhost:8000/v1/workspace/access/grant \
  -H "Content-Type: application/json" \
  -H "X-Employee-ID: EMP101" \
  -d '{"grantee_employee_id":"EMP102","permission":"use"}'

# 6. Fetch EMP101's works as EMP102 AFTER grant -> returns 200 OK
curl http://localhost:8000/v1/workspace/employee/EMP101/works \
  -H "X-Employee-ID: EMP102"

# 7. Admin-Only Employee Directory query (blocked without admin credentials)
curl http://localhost:8000/v1/admin/employees \
  -H "X-Admin-Id: ADMIN" \
  -H "X-Admin-Password: Admin@123"
```
