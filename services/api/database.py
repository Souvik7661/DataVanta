"""Multi-Database Connection & Isolation Manager for DataVanta Enterprise.

Architecture:
1. Separate Admin-only Registry Database (`admin_db` in MySQL /
   `admin_db.db` in SQLite fallback):
   - Table `employees`: stores `employee_id`, `employee_name`, `password`,
     `workspace_db`, `role`, `created_at`.
   - View `total`: instant count (`SELECT * FROM total;`).
   - Accessible exclusively by the Admin.
2. Dedicated Per-Employee Workspace Databases (`emp_<id>` in MySQL /
   `employee_dbs/emp_<id>.db` in SQLite fallback):
   - Created automatically when an employee signs in (registers).
   - Tables `files`, `works`, and `access` isolated from all other employees.
   - Another employee cannot fetch/use an employee's works unless the owner
     explicitly grants access in their personal `access` table.
"""

from __future__ import annotations

import contextlib
import hashlib
import json
import os
import re
import sqlite3
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

try:
    import pymysql
    import pymysql.cursors
    HAS_PYMYSQL = True
except ImportError:
    HAS_PYMYSQL = False

# MySQL & Admin Configuration
MYSQL_HOST = os.getenv("DB_HOST", "127.0.0.1")
MYSQL_PORT = int(os.getenv("DB_PORT", "3306"))
MYSQL_USER = os.getenv("DB_USER", "root")
MYSQL_PASSWORD = os.getenv("DB_PASSWORD", "Souvik@743128")
ADMIN_DB = os.getenv("ADMIN_DB_NAME", "admin_db")

# Admin Credentials (for API / Admin Portal verification)
ADMIN_ID = os.getenv("DATAVANTA_ADMIN_ID", "ADMIN")
ADMIN_PASSWORD = os.getenv("DATAVANTA_ADMIN_PASSWORD", "Admin@123")

_DEFAULT_SQLITE_DIR = Path("/tmp/datavanta_db") if os.getenv("VERCEL") else Path(__file__).resolve().parent
_BASE_DIR = Path(os.getenv("SQLITE_DATA_DIR", str(_DEFAULT_SQLITE_DIR)))
ADMIN_SQLITE_PATH = _BASE_DIR / "admin_db.db"
LEGACY_ADMIN_SQLITE_PATH = _BASE_DIR / "datavanta_admin.db"
EMPLOYEE_DBS_DIR = _BASE_DIR / "employee_dbs"

_VALID_DB_RE = re.compile(r"^[a-z][a-z0-9_]{1,62}$")


def _validate_db_name(db_name: str) -> str:
    """Validates a database identifier before safe SQL interpolation."""
    if not _VALID_DB_RE.fullmatch(db_name):
        raise ValueError(f"Invalid database identifier: {db_name!r}")
    return db_name


class DBConnection:
    """Manages separate Admin registry and per-employee isolated databases."""

    @staticmethod
    def get_mysql_connection(database: Optional[str] = None):
        """Attempts to connect to MySQL server (optionally selecting a database)."""
        if not HAS_PYMYSQL:
            return None
        try:
            kwargs: Dict[str, Any] = {
                "host": MYSQL_HOST,
                "port": MYSQL_PORT,
                "user": MYSQL_USER,
                "password": MYSQL_PASSWORD,
                "cursorclass": pymysql.cursors.DictCursor,
                "connect_timeout": 2,
            }
            if database:
                kwargs["database"] = _validate_db_name(database)
            return pymysql.connect(**kwargs)
        except Exception:
            return None

    @staticmethod
    @contextlib.contextmanager
    def _get_sqlite_conn(path: Path):
        """Context manager that opens and cleanly closes a SQLite connection."""
        path.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(path)
        conn.row_factory = sqlite3.Row
        try:
            yield conn
            conn.commit()
        finally:
            conn.close()

    @classmethod
    def _get_admin_sqlite(cls):
        return cls._get_sqlite_conn(ADMIN_SQLITE_PATH)

    @classmethod
    def _get_employee_sqlite(cls, workspace_db: str):
        db_name = _validate_db_name(workspace_db)
        return cls._get_sqlite_conn(EMPLOYEE_DBS_DIR / f"{db_name}.db")

    @classmethod
    def init_tables(cls) -> None:
        """Initializes the Admin-only registry database on MySQL and SQLite."""
        EMPLOYEE_DBS_DIR.mkdir(parents=True, exist_ok=True)
        admin_db = _validate_db_name(ADMIN_DB)

        # 1. MySQL Admin DB setup
        mysql_conn = cls.get_mysql_connection()
        if mysql_conn:
            try:
                with mysql_conn.cursor() as cur:
                    cur.execute(f"CREATE DATABASE IF NOT EXISTS `{admin_db}`;")
                    cur.execute(f"USE `{admin_db}`;")
                    cur.execute(
                        """
                        CREATE TABLE IF NOT EXISTS employees (
                            employee_id VARCHAR(50) PRIMARY KEY,
                            employee_name VARCHAR(150) NOT NULL,
                            password VARCHAR(255) NOT NULL,
                            workspace_db VARCHAR(64) NOT NULL UNIQUE,
                            role VARCHAR(30) NOT NULL DEFAULT 'employee',
                            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                        );
                        """
                    )
                    cur.execute(
                        """
                        CREATE OR REPLACE VIEW total AS
                        SELECT COUNT(*) AS total_employees,
                               MAX(created_at) AS latest_registered_at
                        FROM employees;
                        """
                    )
                    mysql_conn.commit()
            finally:
                mysql_conn.close()

        # 2. SQLite Admin DB setup
        with cls._get_admin_sqlite() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS employees (
                    employee_id TEXT PRIMARY KEY,
                    employee_name TEXT NOT NULL,
                    password TEXT NOT NULL,
                    workspace_db TEXT NOT NULL UNIQUE,
                    role TEXT NOT NULL DEFAULT 'employee',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                """
            )
            conn.execute(
                """
                CREATE VIEW IF NOT EXISTS total AS
                SELECT COUNT(*) AS total_employees,
                       MAX(created_at) AS latest_registered_at
                FROM employees;
                """
            )
            conn.commit()

        cls._migrate_legacy_databases()

    @classmethod
    def _migrate_legacy_databases(cls) -> None:
        """One-time migration from legacy `datavanta_admin`/`emp_work_*` to `admin_db`/`emp_*`."""
        admin_db = _validate_db_name(ADMIN_DB)
        legacy_rows: List[Dict[str, Any]] = []

        # Collect from legacy SQLite `datavanta_admin.db`
        if LEGACY_ADMIN_SQLITE_PATH.exists():
            try:
                with cls._get_sqlite_conn(LEGACY_ADMIN_SQLITE_PATH) as lconn:
                    tbl = lconn.execute(
                        "SELECT name FROM sqlite_master WHERE type='table' AND name='employees';"
                    ).fetchone()
                    if tbl:
                        legacy_rows = [
                            dict(r)
                            for r in lconn.execute(
                                "SELECT employee_id, employee_name, password, workspace_db, role, created_at FROM employees;"
                            ).fetchall()
                        ]
            except Exception:
                legacy_rows = []

        # Collect from legacy MySQL `datavanta_admin`
        mysql_conn = cls.get_mysql_connection()
        if mysql_conn:
            try:
                with mysql_conn.cursor() as cur:
                    cur.execute("SHOW DATABASES LIKE 'datavanta_admin';")
                    if cur.fetchone():
                        cur.execute("USE `datavanta_admin`;")
                        cur.execute("SHOW TABLES LIKE 'employees';")
                        if cur.fetchone():
                            cur.execute(
                                "SELECT employee_id, employee_name, password, workspace_db, role, created_at FROM employees;"
                            )
                            mysql_rows = [
                                {**dict(r), "created_at": str(r.get("created_at") or "")}
                                for r in cur.fetchall()
                            ]
                            known_ids = {r["employee_id"].lower() for r in legacy_rows}
                            for r in mysql_rows:
                                if r["employee_id"].lower() not in known_ids:
                                    legacy_rows.append(r)
            except Exception:
                pass
            finally:
                mysql_conn.close()

        for row in legacy_rows:
            emp_id = row["employee_id"]
            old_ws = row["workspace_db"]
            new_ws = (
                f"emp_{old_ws[len('emp_work_'):]}"
                if old_ws.startswith("emp_work_")
                else old_ws
            )
            new_ws = _validate_db_name(new_ws)

            with cls._get_admin_sqlite() as aconn:
                exists = aconn.execute(
                    "SELECT 1 FROM employees WHERE LOWER(employee_id) = LOWER(?) LIMIT 1;",
                    (emp_id,),
                ).fetchone()
                if not exists:
                    aconn.execute(
                        """
                        INSERT INTO employees (employee_id, employee_name, password, workspace_db, role, created_at)
                        VALUES (?, ?, ?, ?, ?, ?);
                        """,
                        (
                            emp_id,
                            row["employee_name"],
                            row["password"],
                            new_ws,
                            row.get("role") or "employee",
                            row.get("created_at") or "",
                        ),
                    )
                    aconn.commit()

            mconn = cls.get_mysql_connection(admin_db)
            if mconn:
                try:
                    with mconn.cursor() as cur:
                        cur.execute(
                            "SELECT 1 FROM employees WHERE LOWER(employee_id) = LOWER(%s) LIMIT 1;",
                            (emp_id,),
                        )
                        if not cur.fetchone():
                            cur.execute(
                                """
                                INSERT INTO employees (employee_id, employee_name, password, workspace_db, role)
                                VALUES (%s, %s, %s, %s, %s);
                                """,
                                (
                                    emp_id,
                                    row["employee_name"],
                                    row["password"],
                                    new_ws,
                                    row.get("role") or "employee",
                                ),
                            )
                            mconn.commit()
                finally:
                    mconn.close()

            cls.provision_employee_database(new_ws)

            # Copy datasets/works/access_grants from legacy SQLite workspace file if present
            old_sqlite_ws = EMPLOYEE_DBS_DIR / f"{old_ws}.db"
            if old_ws != new_ws and old_sqlite_ws.exists():
                try:
                    with cls._get_sqlite_conn(old_sqlite_ws) as oconn, cls._get_employee_sqlite(new_ws) as nconn:
                        for old_tbl, new_tbl in (("datasets", "files"), ("works", "works"), ("access_grants", "access")):
                            has_tbl = oconn.execute(
                                "SELECT 1 FROM sqlite_master WHERE type='table' AND name=?;", (old_tbl,)
                            ).fetchone()
                            if not has_tbl:
                                continue
                            rows_to_copy = oconn.execute(f'SELECT * FROM "{old_tbl}";').fetchall()
                            for r in rows_to_copy:
                                cols = list(r.keys())
                                placeholders = ", ".join(["?"] * len(cols))
                                col_list = ", ".join(cols)
                                nconn.execute(
                                    f'INSERT OR IGNORE INTO "{new_tbl}" ({col_list}) VALUES ({placeholders});',
                                    tuple(r[c] for c in cols),
                                )
                        nconn.commit()
                except Exception:
                    pass

    @classmethod
    def build_workspace_db_name(cls, employee_id: str) -> str:
        """Deterministically builds a short, collision-free personal DB name for an employee."""
        slug = re.sub(r"[^a-zA-Z0-9]+", "_", employee_id.strip().lower()).strip("_")
        if not slug:
            slug = hashlib.sha256(employee_id.encode("utf-8")).hexdigest()[:10]
        candidate = f"emp_{slug[:52]}"

        # Ensure slug collision between distinct IDs (e.g., EMP-1 vs EMP_1) cannot occur
        existing_owner = cls._find_owner_by_db_name(candidate)
        if existing_owner and existing_owner != employee_id:
            suffix = hashlib.sha256(employee_id.encode("utf-8")).hexdigest()[:6]
            candidate = f"emp_{slug[:44]}_{suffix}"
        return _validate_db_name(candidate)

    @classmethod
    def _find_owner_by_db_name(cls, workspace_db: str) -> Optional[str]:
        """Checks if a workspace_db is already assigned in the Admin directory."""
        admin_db = _validate_db_name(ADMIN_DB)
        mysql_conn = cls.get_mysql_connection(admin_db)
        if mysql_conn:
            try:
                with mysql_conn.cursor() as cur:
                    cur.execute(
                        "SELECT employee_id FROM employees WHERE workspace_db = %s LIMIT 1;",
                        (workspace_db,),
                    )
                    row = cur.fetchone()
                    if row:
                        return row["employee_id"]
            finally:
                mysql_conn.close()

        with cls._get_admin_sqlite() as conn:
            row = conn.execute(
                "SELECT employee_id FROM employees WHERE workspace_db = ? LIMIT 1;",
                (workspace_db,),
            ).fetchone()
            return row["employee_id"] if row else None

    @classmethod
    def provision_employee_database(cls, workspace_db: str) -> None:
        """Creates the dedicated per-employee database and its isolated workspace tables."""
        db_name = _validate_db_name(workspace_db)

        # 1. MySQL Personal Database
        mysql_conn = cls.get_mysql_connection()
        if mysql_conn:
            try:
                with mysql_conn.cursor() as cur:
                    cur.execute(f"CREATE DATABASE IF NOT EXISTS `{db_name}`;")
                    cur.execute(f"USE `{db_name}`;")
                    cur.execute(
                        """
                        CREATE TABLE IF NOT EXISTS files (
                            file_id VARCHAR(64) PRIMARY KEY,
                            filename VARCHAR(255) NOT NULL,
                            file_size VARCHAR(32) NOT NULL,
                            row_count INT NOT NULL DEFAULT 0,
                            column_count INT NOT NULL DEFAULT 0,
                            quality_score DOUBLE NOT NULL DEFAULT 100.0,
                            profile_json LONGTEXT,
                            raw_csv LONGTEXT,
                            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                        );
                        """
                    )
                    cur.execute(
                        """
                        CREATE TABLE IF NOT EXISTS works (
                            work_id VARCHAR(64) PRIMARY KEY,
                            owner_employee_id VARCHAR(50) NOT NULL,
                            title VARCHAR(255) NOT NULL,
                            file_id VARCHAR(64) NOT NULL,
                            filename VARCHAR(255) NOT NULL,
                            workflow_id VARCHAR(64),
                            job_id VARCHAR(64),
                            prompt TEXT,
                            status VARCHAR(40) NOT NULL DEFAULT 'succeeded',
                            row_count INT NOT NULL DEFAULT 0,
                            column_count INT NOT NULL DEFAULT 0,
                            quality_score DOUBLE NOT NULL DEFAULT 100.0,
                            key_results_json LONGTEXT,
                            cleaned_preview_json LONGTEXT,
                            summary_preview_json LONGTEXT,
                            artifacts_json LONGTEXT,
                            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                        );
                        """
                    )
                    cur.execute(
                        """
                        CREATE TABLE IF NOT EXISTS access (
                            grantee_employee_id VARCHAR(50) PRIMARY KEY,
                            permission VARCHAR(32) NOT NULL DEFAULT 'use',
                            granted_by VARCHAR(50) NOT NULL,
                            is_active TINYINT(1) NOT NULL DEFAULT 1,
                            granted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                            revoked_at TIMESTAMP NULL DEFAULT NULL
                        );
                        """
                    )
                    mysql_conn.commit()
            finally:
                mysql_conn.close()

        # 2. SQLite Personal Database File (`employee_dbs/<workspace_db>.db`)
        with cls._get_employee_sqlite(db_name) as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS files (
                    file_id TEXT PRIMARY KEY,
                    filename TEXT NOT NULL,
                    file_size TEXT NOT NULL,
                    row_count INTEGER NOT NULL DEFAULT 0,
                    column_count INTEGER NOT NULL DEFAULT 0,
                    quality_score REAL NOT NULL DEFAULT 100.0,
                    profile_json TEXT,
                    raw_csv TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS works (
                    work_id TEXT PRIMARY KEY,
                    owner_employee_id TEXT NOT NULL,
                    title TEXT NOT NULL,
                    file_id TEXT NOT NULL,
                    filename TEXT NOT NULL,
                    workflow_id TEXT,
                    job_id TEXT,
                    prompt TEXT,
                    status TEXT NOT NULL DEFAULT 'succeeded',
                    row_count INTEGER NOT NULL DEFAULT 0,
                    column_count INTEGER NOT NULL DEFAULT 0,
                    quality_score REAL NOT NULL DEFAULT 100.0,
                    key_results_json TEXT,
                    cleaned_preview_json TEXT,
                    summary_preview_json TEXT,
                    artifacts_json TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS access (
                    grantee_employee_id TEXT PRIMARY KEY,
                    permission TEXT NOT NULL DEFAULT 'use',
                    granted_by TEXT NOT NULL,
                    is_active INTEGER NOT NULL DEFAULT 1,
                    granted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    revoked_at TIMESTAMP NULL DEFAULT NULL
                );
                """
            )
            conn.commit()

    @classmethod
    def get_employee_record(cls, employee_id: str) -> Optional[Dict[str, Any]]:
        """Fetches an employee row case-insensitively and keeps MySQL/SQLite in sync."""
        admin_db = _validate_db_name(ADMIN_DB)
        mysql_row: Optional[Dict[str, Any]] = None
        mysql_conn = cls.get_mysql_connection(admin_db)
        if mysql_conn:
            try:
                with mysql_conn.cursor() as cur:
                    cur.execute(
                        """
                        SELECT employee_id, employee_name, password, workspace_db, role, created_at
                        FROM employees WHERE LOWER(employee_id) = LOWER(%s) LIMIT 1;
                        """,
                        (employee_id,),
                    )
                    row = cur.fetchone()
                    if row:
                        mysql_row = {
                            **dict(row),
                            "created_at": str(row.get("created_at") or ""),
                        }
            except Exception as e:
                print(f"MySQL read error: {e}")
            finally:
                mysql_conn.close()

        if mysql_row:
            # Ensure local SQLite fallback stays mirrored
            with cls._get_admin_sqlite() as conn:
                conn.execute(
                    """
                    INSERT INTO employees (employee_id, employee_name, password, workspace_db, role)
                    VALUES (?, ?, ?, ?, ?)
                    ON CONFLICT(employee_id) DO UPDATE SET
                        employee_name = excluded.employee_name,
                        password = excluded.password,
                        workspace_db = excluded.workspace_db;
                    """,
                    (
                        mysql_row["employee_id"],
                        mysql_row["employee_name"],
                        mysql_row["password"],
                        mysql_row["workspace_db"],
                        mysql_row.get("role", "employee"),
                    ),
                )
            return mysql_row

        with cls._get_admin_sqlite() as conn:
            row = conn.execute(
                """
                SELECT employee_id, employee_name, password, workspace_db, role, created_at
                FROM employees WHERE LOWER(employee_id) = LOWER(?) LIMIT 1;
                """,
                (employee_id,),
            ).fetchone()
            sqlite_row = dict(row) if row else None

        if sqlite_row:
            # Mirror SQLite record into MySQL if MySQL just came back online
            mysql_conn = cls.get_mysql_connection(admin_db)
            if mysql_conn:
                try:
                    with mysql_conn.cursor() as cur:
                        cur.execute(
                            """
                            INSERT IGNORE INTO employees (employee_id, employee_name, password, workspace_db, role)
                            VALUES (%s, %s, %s, %s, %s);
                            """,
                            (
                                sqlite_row["employee_id"],
                                sqlite_row["employee_name"],
                                sqlite_row["password"],
                                sqlite_row["workspace_db"],
                                sqlite_row.get("role", "employee"),
                            ),
                        )
                        mysql_conn.commit()
                finally:
                    mysql_conn.close()
        return sqlite_row

    @classmethod
    def register_employee(
        cls, employee_id: str, employee_name: str, password: str
    ) -> Dict[str, Any]:
        """Registers a new employee in `admin_db` and creates their personal database."""
        cls.init_tables()
        emp_id = employee_id.strip()
        emp_name = employee_name.strip()

        existing = cls.get_employee_record(emp_id)
        if existing:
            return {
                "status": "conflict",
                "error": f"Employee ID '{emp_id}' is already registered. Please Log In instead.",
            }

        workspace_db = cls.build_workspace_db_name(emp_id)
        cls.provision_employee_database(workspace_db)

        saved_mysql = False
        admin_db = _validate_db_name(ADMIN_DB)
        mysql_conn = cls.get_mysql_connection(admin_db)
        if mysql_conn:
            try:
                with mysql_conn.cursor() as cur:
                    cur.execute(
                        """
                        INSERT INTO employees (employee_id, employee_name, password, workspace_db, role)
                        VALUES (%s, %s, %s, %s, 'employee');
                        """,
                        (emp_id, emp_name, password, workspace_db),
                    )
                    mysql_conn.commit()
                    saved_mysql = True
            except Exception as e:
                print(f"MySQL write error: {e}")
            finally:
                mysql_conn.close()

        with cls._get_admin_sqlite() as conn:
            conn.execute(
                """
                INSERT INTO employees (employee_id, employee_name, password, workspace_db, role)
                VALUES (?, ?, ?, ?, 'employee');
                """,
                (emp_id, emp_name, password, workspace_db),
            )
            conn.commit()

        return {
            "status": "success",
            "message": f"Welcome {emp_name}",
            "employee_id": emp_id,
            "employee_name": emp_name,
            "workspace_db": workspace_db,
            "engine": f"MySQL ({admin_db} + {workspace_db})" if saved_mysql else f"SQLite ({workspace_db})",
        }

    @classmethod
    def authenticate_employee(
        cls, employee_id: str, password: str
    ) -> Tuple[str, Optional[Dict[str, Any]]]:
        """Verifies employee credentials and ensures their personal database exists."""
        cls.init_tables()
        record = cls.get_employee_record(employee_id.strip())
        if not record:
            return ("not_found", None)
        if record["password"] != password:
            return ("bad_password", None)
        cls.provision_employee_database(record["workspace_db"])
        return ("ok", record)

    # Backward-compatible helpers
    @classmethod
    def save_employee(
        cls, employee_id: str, password: str, employee_name: Optional[str] = None
    ) -> Dict[str, Any]:
        return cls.register_employee(employee_id, employee_name or employee_id, password)

    @classmethod
    def find_employee(cls, employee_id: str) -> Optional[str]:
        rec = cls.get_employee_record(employee_id)
        return rec["password"] if rec else None

    @classmethod
    def verify_admin(cls, admin_id: str, admin_password: str) -> bool:
        """Verifies Admin-only access credentials."""
        if admin_id.strip() == ADMIN_ID and admin_password == ADMIN_PASSWORD:
            return True
        rec = cls.get_employee_record(admin_id.strip())
        return bool(rec and rec.get("role") == "admin" and rec.get("password") == admin_password)

    @classmethod
    def get_admin_employees_directory(cls) -> Dict[str, Any]:
        """Returns total employee count and full employee registry from `admin_db`."""
        cls.init_tables()
        admin_db = _validate_db_name(ADMIN_DB)
        rows: List[Dict[str, Any]] = []

        mysql_conn = cls.get_mysql_connection(admin_db)
        if mysql_conn:
            try:
                with mysql_conn.cursor() as cur:
                    cur.execute(
                        """
                        SELECT employee_id, employee_name, password, workspace_db, role, created_at
                        FROM employees ORDER BY created_at DESC;
                        """
                    )
                    rows = [
                        {**dict(r), "created_at": str(r.get("created_at") or "")}
                        for r in cur.fetchall()
                    ]
            finally:
                mysql_conn.close()

        if not rows:
            with cls._get_admin_sqlite() as conn:
                sqlite_rows = conn.execute(
                    """
                    SELECT employee_id, employee_name, password, workspace_db, role, created_at
                    FROM employees ORDER BY created_at DESC;
                    """
                ).fetchall()
                rows = [dict(r) for r in sqlite_rows]

        return {
            "admin_database": admin_db,
            "total_employees": len(rows),
            "employees": rows,
        }

    @classmethod
    def _resolve_workspace_db(cls, employee_id: str) -> Optional[str]:
        rec = cls.get_employee_record(employee_id.strip())
        if not rec:
            return None
        db_name = _validate_db_name(rec["workspace_db"])
        cls.provision_employee_database(db_name)
        return db_name

    @classmethod
    def save_employee_dataset(
        cls,
        owner_employee_id: str,
        file_id: str,
        filename: str,
        file_size: str,
        row_count: int,
        column_count: int,
        quality_score: float,
        profile: Dict[str, Any],
        raw_csv: str,
    ) -> Optional[str]:
        """Saves an uploaded dataset directly inside the employee's personal database."""
        workspace_db = cls._resolve_workspace_db(owner_employee_id)
        if not workspace_db:
            return None

        profile_json = json.dumps(profile, default=str)

        mysql_conn = cls.get_mysql_connection(workspace_db)
        if mysql_conn:
            try:
                with mysql_conn.cursor() as cur:
                    cur.execute(
                        """
                        INSERT INTO files (
                            file_id, filename, file_size, row_count, column_count,
                            quality_score, profile_json, raw_csv
                        )
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                        ON DUPLICATE KEY UPDATE
                            filename = VALUES(filename),
                            file_size = VALUES(file_size),
                            row_count = VALUES(row_count),
                            column_count = VALUES(column_count),
                            quality_score = VALUES(quality_score),
                            profile_json = VALUES(profile_json),
                            raw_csv = VALUES(raw_csv);
                        """,
                        (file_id, filename, file_size, row_count, column_count, quality_score, profile_json, raw_csv),
                    )
                    mysql_conn.commit()
            finally:
                mysql_conn.close()

        with cls._get_employee_sqlite(workspace_db) as conn:
            conn.execute(
                """
                INSERT INTO files (
                    file_id, filename, file_size, row_count, column_count,
                    quality_score, profile_json, raw_csv
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(file_id) DO UPDATE SET
                    filename = excluded.filename,
                    file_size = excluded.file_size,
                    row_count = excluded.row_count,
                    column_count = excluded.column_count,
                    quality_score = excluded.quality_score,
                    profile_json = excluded.profile_json,
                    raw_csv = excluded.raw_csv;
                """,
                (file_id, filename, file_size, row_count, column_count, quality_score, profile_json, raw_csv),
            )
            conn.commit()

        return workspace_db

    @classmethod
    def save_employee_work(
        cls,
        owner_employee_id: str,
        work_id: str,
        title: str,
        file_id: str,
        filename: str,
        workflow_id: str,
        job_id: str,
        prompt: str,
        status: str,
        row_count: int,
        column_count: int,
        quality_score: float,
        key_results: Dict[str, Any],
        cleaned_preview: List[Dict[str, Any]],
        summary_preview: List[Dict[str, Any]],
        artifacts: List[Dict[str, Any]],
    ) -> Optional[str]:
        """Saves a completed workflow/job output into the employee's own personal database."""
        workspace_db = cls._resolve_workspace_db(owner_employee_id)
        if not workspace_db:
            return None

        kr_json = json.dumps(key_results, default=str)
        clean_json = json.dumps(cleaned_preview, default=str)
        sum_json = json.dumps(summary_preview, default=str)
        art_json = json.dumps(artifacts, default=str)

        mysql_conn = cls.get_mysql_connection(workspace_db)
        if mysql_conn:
            try:
                with mysql_conn.cursor() as cur:
                    cur.execute(
                        """
                        INSERT INTO works (
                            work_id, owner_employee_id, title, file_id, filename, workflow_id,
                            job_id, prompt, status, row_count, column_count, quality_score,
                            key_results_json, cleaned_preview_json, summary_preview_json, artifacts_json
                        )
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                        ON DUPLICATE KEY UPDATE
                            status = VALUES(status),
                            key_results_json = VALUES(key_results_json),
                            cleaned_preview_json = VALUES(cleaned_preview_json),
                            summary_preview_json = VALUES(summary_preview_json),
                            artifacts_json = VALUES(artifacts_json);
                        """,
                        (
                            work_id, owner_employee_id, title, file_id, filename, workflow_id,
                            job_id, prompt, status, row_count, column_count, quality_score,
                            kr_json, clean_json, sum_json, art_json,
                        ),
                    )
                    mysql_conn.commit()
            finally:
                mysql_conn.close()

        with cls._get_employee_sqlite(workspace_db) as conn:
            conn.execute(
                """
                INSERT INTO works (
                    work_id, owner_employee_id, title, file_id, filename, workflow_id,
                    job_id, prompt, status, row_count, column_count, quality_score,
                    key_results_json, cleaned_preview_json, summary_preview_json, artifacts_json
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(work_id) DO UPDATE SET
                    status = excluded.status,
                    key_results_json = excluded.key_results_json,
                    cleaned_preview_json = excluded.cleaned_preview_json,
                    summary_preview_json = excluded.summary_preview_json,
                    artifacts_json = excluded.artifacts_json,
                    updated_at = CURRENT_TIMESTAMP;
                """,
                (
                    work_id, owner_employee_id, title, file_id, filename, workflow_id,
                    job_id, prompt, status, row_count, column_count, quality_score,
                    kr_json, clean_json, sum_json, art_json,
                ),
            )
            conn.commit()

        return workspace_db

    @classmethod
    def can_access_workspace(cls, owner_employee_id: str, requester_employee_id: str) -> bool:
        """Checks whether requester owns the database or holds an active access grant."""
        owner = owner_employee_id.strip()
        requester = requester_employee_id.strip()
        if not owner or not requester:
            return False
        if owner == requester:
            return True

        workspace_db = cls._resolve_workspace_db(owner)
        if not workspace_db:
            return False

        mysql_conn = cls.get_mysql_connection(workspace_db)
        if mysql_conn:
            try:
                with mysql_conn.cursor() as cur:
                    cur.execute(
                        """
                        SELECT is_active FROM access
                        WHERE grantee_employee_id = %s AND is_active = 1 LIMIT 1;
                        """,
                        (requester,),
                    )
                    if cur.fetchone():
                        return True
            finally:
                mysql_conn.close()

        with cls._get_employee_sqlite(workspace_db) as conn:
            row = conn.execute(
                """
                SELECT is_active FROM access
                WHERE grantee_employee_id = ? AND is_active = 1 LIMIT 1;
                """,
                (requester,),
            ).fetchone()
            return bool(row)

    @classmethod
    def grant_workspace_access(
        cls, owner_employee_id: str, grantee_employee_id: str, permission: str = "use"
    ) -> Dict[str, Any]:
        """Grants another employee permission to read/use this employee's personal database."""
        owner = owner_employee_id.strip()
        grantee = grantee_employee_id.strip()
        if owner == grantee:
            return {"status": "error", "detail": "You already have full access to your own database."}

        workspace_db = cls._resolve_workspace_db(owner)
        if not workspace_db:
            return {"status": "not_found", "detail": f"Owner employee '{owner}' not found."}

        if not cls.get_employee_record(grantee):
            return {"status": "not_found", "detail": f"Target employee '{grantee}' is not registered."}

        mysql_conn = cls.get_mysql_connection(workspace_db)
        if mysql_conn:
            try:
                with mysql_conn.cursor() as cur:
                    cur.execute(
                        """
                        INSERT INTO access (grantee_employee_id, permission, granted_by, is_active, revoked_at)
                        VALUES (%s, %s, %s, 1, NULL)
                        ON DUPLICATE KEY UPDATE
                            permission = VALUES(permission),
                            granted_by = VALUES(granted_by),
                            is_active = 1,
                            revoked_at = NULL,
                            granted_at = CURRENT_TIMESTAMP;
                        """,
                        (grantee, permission, owner),
                    )
                    mysql_conn.commit()
            finally:
                mysql_conn.close()

        with cls._get_employee_sqlite(workspace_db) as conn:
            conn.execute(
                """
                INSERT INTO access (grantee_employee_id, permission, granted_by, is_active, revoked_at)
                VALUES (?, ?, ?, 1, NULL)
                ON CONFLICT(grantee_employee_id) DO UPDATE SET
                    permission = excluded.permission,
                    granted_by = excluded.granted_by,
                    is_active = 1,
                    revoked_at = NULL,
                    granted_at = CURRENT_TIMESTAMP;
                """,
                (grantee, permission, owner),
            )
            conn.commit()

        return {
            "status": "success",
            "message": f"Granted '{permission}' access on {workspace_db} to {grantee}",
            "owner_employee_id": owner,
            "grantee_employee_id": grantee,
            "workspace_db": workspace_db,
            "permission": permission,
        }

    @classmethod
    def revoke_workspace_access(cls, owner_employee_id: str, grantee_employee_id: str) -> Dict[str, Any]:
        """Revokes another employee's access to this employee's personal database."""
        owner = owner_employee_id.strip()
        grantee = grantee_employee_id.strip()
        workspace_db = cls._resolve_workspace_db(owner)
        if not workspace_db:
            return {"status": "not_found", "detail": f"Owner employee '{owner}' not found."}

        mysql_conn = cls.get_mysql_connection(workspace_db)
        if mysql_conn:
            try:
                with mysql_conn.cursor() as cur:
                    cur.execute(
                        """
                        UPDATE access
                        SET is_active = 0, revoked_at = CURRENT_TIMESTAMP
                        WHERE grantee_employee_id = %s;
                        """,
                        (grantee,),
                    )
                    mysql_conn.commit()
            finally:
                mysql_conn.close()

        with cls._get_employee_sqlite(workspace_db) as conn:
            conn.execute(
                """
                UPDATE access
                SET is_active = 0, revoked_at = CURRENT_TIMESTAMP
                WHERE grantee_employee_id = ?;
                """,
                (grantee,),
            )
            conn.commit()

        return {
            "status": "success",
            "message": f"Revoked access on {workspace_db} from {grantee}",
            "owner_employee_id": owner,
            "grantee_employee_id": grantee,
            "workspace_db": workspace_db,
        }

    @classmethod
    def list_employee_works(
        cls, owner_employee_id: str, requester_employee_id: str
    ) -> Tuple[bool, Optional[str], List[Dict[str, Any]]]:
        """Fetches works from `owner_employee_id`'s dedicated database if authorized."""
        owner = owner_employee_id.strip()
        requester = requester_employee_id.strip()
        workspace_db = cls._resolve_workspace_db(owner)
        if not workspace_db:
            return (False, None, [])

        if not cls.can_access_workspace(owner, requester):
            return (False, workspace_db, [])

        rows: List[Dict[str, Any]] = []
        mysql_conn = cls.get_mysql_connection(workspace_db)
        if mysql_conn:
            try:
                with mysql_conn.cursor() as cur:
                    cur.execute("SELECT * FROM works ORDER BY created_at DESC;")
                    rows = [dict(r) for r in cur.fetchall()]
            finally:
                mysql_conn.close()

        if not rows:
            with cls._get_employee_sqlite(workspace_db) as conn:
                rows = [
                    dict(r)
                    for r in conn.execute("SELECT * FROM works ORDER BY created_at DESC;").fetchall()
                ]

        works: List[Dict[str, Any]] = []
        for r in rows:
            works.append(
                {
                    "work_id": r["work_id"],
                    "owner_employee_id": r["owner_employee_id"],
                    "workspace_db": workspace_db,
                    "title": r["title"],
                    "file_id": r["file_id"],
                    "filename": r["filename"],
                    "workflow_id": r.get("workflow_id"),
                    "job_id": r.get("job_id"),
                    "prompt": r.get("prompt") or "",
                    "status": r.get("status") or "succeeded",
                    "row_count": r.get("row_count") or 0,
                    "column_count": r.get("column_count") or 0,
                    "quality_score": r.get("quality_score") or 100.0,
                    "key_results": json.loads(r.get("key_results_json") or "{}"),
                    "cleaned_preview_rows": json.loads(r.get("cleaned_preview_json") or "[]"),
                    "summary_preview_rows": json.loads(r.get("summary_preview_json") or "[]"),
                    "artifacts": json.loads(r.get("artifacts_json") or "[]"),
                    "created_at": str(r.get("created_at") or ""),
                }
            )
        return (True, workspace_db, works)

    @classmethod
    def get_access_overview(cls, employee_id: str) -> Dict[str, Any]:
        """Lists active outgoing grants (granted_to) and incoming grants (shared_with_me)."""
        emp_id = employee_id.strip()
        workspace_db = cls._resolve_workspace_db(emp_id)
        if not workspace_db:
            return {"workspace_db": None, "granted_to": [], "shared_with_me": []}

        granted_to: List[Dict[str, Any]] = []
        with cls._get_employee_sqlite(workspace_db) as conn:
            rows = conn.execute(
                """
                SELECT grantee_employee_id, permission, granted_by, is_active, granted_at
                FROM access WHERE is_active = 1 ORDER BY granted_at DESC;
                """
            ).fetchall()
            granted_to = [dict(r) for r in rows]

        # Check all registered employees' personal DBs for active grants to `emp_id`
        shared_with_me: List[Dict[str, Any]] = []
        with cls._get_admin_sqlite() as admin_conn:
            owners = admin_conn.execute(
                "SELECT employee_id, employee_name, workspace_db FROM employees WHERE employee_id != ?;",
                (emp_id,),
            ).fetchall()

        for owner in owners:
            owner_db = owner["workspace_db"]
            if not _VALID_DB_RE.fullmatch(owner_db):
                continue
            db_path = EMPLOYEE_DBS_DIR / f"{owner_db}.db"
            if not db_path.exists():
                continue
            with cls._get_employee_sqlite(owner_db) as owner_conn:
                grant = owner_conn.execute(
                    """
                    SELECT permission, granted_at FROM access
                    WHERE grantee_employee_id = ? AND is_active = 1 LIMIT 1;
                    """,
                    (emp_id,),
                ).fetchone()
                if grant:
                    shared_with_me.append(
                        {
                            "owner_employee_id": owner["employee_id"],
                            "owner_name": owner["employee_name"],
                            "workspace_db": owner_db,
                            "permission": grant["permission"],
                            "granted_at": str(grant["granted_at"]),
                        }
                    )

        return {
            "workspace_db": workspace_db,
            "granted_to": granted_to,
            "shared_with_me": shared_with_me,
        }
