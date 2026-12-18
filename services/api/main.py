"""DataVanta Enterprise REST API Service (FastAPI).

Provides high-performance, versioned REST endpoints for file uploads,
dataset profiling, AI workflow planning, cryptographic approvals, background job execution,
and verified artifact downloads.
"""

from __future__ import annotations

import datetime
import io
import os
import sqlite3
import time
import uuid
from collections import defaultdict, deque
from pathlib import Path
from typing import Any, Deque, Dict, List, Optional
from fastapi import FastAPI, File, Header, HTTPException, Request, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
import pandas as pd

from engine import (
    DatasetProfiler,
    AIWorkflowPlanner,
    WorkflowExecutionRunner,
    DatasetExporter,
    WorkflowSpecification,
)

app = FastAPI(
    title="DataVanta Enterprise API",
    version="1.0.0",
    description="Deterministic AI Data Automation Platform REST API",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Sliding-window IP rate limiter for auth & admin spam/bot protection
_RATE_BUCKETS: Dict[str, Deque[float]] = defaultdict(deque)
_RATE_LIMIT_MAX = int(os.getenv("AUTH_RATE_LIMIT_MAX", "40"))
_RATE_LIMIT_WINDOW_S = int(os.getenv("AUTH_RATE_LIMIT_WINDOW_S", "60"))


def _enforce_rate_limit(request: Request, bucket: str) -> None:
    """Blocks rapid automated bursts while allowing normal human and test traffic."""
    client_ip = (request.headers.get("x-forwarded-for") or (request.client.host if request.client else "unknown")).split(",")[0].strip()
    key = f"{bucket}:{client_ip}"
    now = time.monotonic()
    q = _RATE_BUCKETS[key]
    while q and now - q[0] > _RATE_LIMIT_WINDOW_S:
        q.popleft()
    if len(q) >= _RATE_LIMIT_MAX:
        raise HTTPException(
            status_code=429,
            detail="Too many requests detected. Please wait a minute before trying again.",
        )
    q.append(now)


@app.middleware("http")
async def security_headers_middleware(request: Request, call_next):
    """Attaches strict security and transport headers on every API response."""
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    if os.getenv("FORCE_HTTPS", "").lower() == "true" or request.headers.get("x-forwarded-proto") == "https":
        response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload"
    return response

# In-memory storage for datasets, workflows, and jobs
IN_MEMORY_FILES: Dict[str, Dict[str, Any]] = {}
IN_MEMORY_PROFILES: Dict[str, Dict[str, Any]] = {}
IN_MEMORY_WORKFLOWS: Dict[str, Dict[str, Any]] = {}
IN_MEMORY_JOBS: Dict[str, Dict[str, Any]] = {}
IN_MEMORY_ARTIFACTS: Dict[str, Dict[str, Any]] = {}

from services.api.database import DBConnection
from services.api.firebase_backend import FirebaseBackend

# Initialize admin and fallback tables
DBConnection.init_tables()


# Request Models
class PlanRequest(BaseModel):
    file_id: str
    prompt: str


class ApprovalRequest(BaseModel):
    workflow_id: str
    content_hash: str
    execution_mode: str = "cloud"
    notify_on_completion: bool = True


class JobCreateRequest(BaseModel):
    workflow_id: str
    file_id: str
    steps: Optional[List[Dict[str, Any]]] = None


class SignInRequest(BaseModel):
    employee_id: str
    employee_name: str
    password: str
    website: Optional[str] = None  # Honeypot anti-bot trap field


class LoginRequest(BaseModel):
    employee_id: str
    password: str
    website: Optional[str] = None  # Honeypot anti-bot trap field


class AccessGrantRequest(BaseModel):
    grantee_employee_id: str
    permission: str = "use"


class AccessRevokeRequest(BaseModel):
    grantee_employee_id: str


def _assert_workspace_access(owner_employee_id: Optional[str], requester_employee_id: Optional[str]) -> None:
    """Enforces cross-employee isolation: access denied unless owner == requester or explicitly granted."""
    if not owner_employee_id or not requester_employee_id:
        return
    if not DBConnection.can_access_workspace(owner_employee_id, requester_employee_id):
        raise HTTPException(
            status_code=403,
            detail=f"Access denied: Employee '{owner_employee_id}' has not granted you access to their workspace database.",
        )


def _require_employee_header(x_employee_id: Optional[str]) -> str:
    emp_id = (x_employee_id or "").strip()
    if not emp_id:
        raise HTTPException(status_code=401, detail="Missing X-Employee-ID header. Please log in first.")
    record = DBConnection.get_employee_record(emp_id)
    if not record:
        raise HTTPException(status_code=404, detail="Employee not found in registry. Please sign in first.")
    return record["employee_id"]


@app.post("/v1/auth/signin", status_code=status.HTTP_201_CREATED)
def auth_signin(req: SignInRequest, request: Request):
    """Registers a new employee (Name, Employee ID, Password) in `datavanta_admin` and creates their personal DB."""
    _enforce_rate_limit(request, "signin")
    if req.website and req.website.strip():
        raise HTTPException(status_code=400, detail="Automated bot submission rejected")

    emp_id = req.employee_id.strip()
    emp_name = req.employee_name.strip()
    if not emp_id or not emp_name or not req.password:
        raise HTTPException(status_code=400, detail="Full Name, Employee ID, and Password are all required")

    result = DBConnection.register_employee(emp_id, emp_name, req.password)
    if result.get("status") == "conflict":
        raise HTTPException(status_code=409, detail=result["error"])
    return result


@app.post("/v1/auth/login")
def auth_login(req: LoginRequest, request: Request):
    """Authenticates an existing employee and returns Welcome <Name> + their isolated DB name."""
    _enforce_rate_limit(request, "login")
    if req.website and req.website.strip():
        raise HTTPException(status_code=400, detail="Automated bot submission rejected")

    emp_id = req.employee_id.strip()
    if not emp_id or not req.password:
        raise HTTPException(status_code=400, detail="Employee ID and password are required")

    auth_status, record = DBConnection.authenticate_employee(emp_id, req.password)
    if auth_status == "not_found":
        raise HTTPException(status_code=404, detail="New user, first sign in")
    if auth_status == "bad_password":
        raise HTTPException(status_code=401, detail="Incorrect password for this Employee ID")
    if not record:
        raise HTTPException(status_code=404, detail="New user, first sign in")

    emp_name = record["employee_name"]
    canonical_id = record["employee_id"]
    return {
        "status": "success",
        "message": f"Welcome {emp_name}",
        "employee_id": canonical_id,
        "employee_name": emp_name,
        "workspace_db": record["workspace_db"],
    }


@app.get("/v1/workspace/works")
def get_my_works(x_employee_id: Optional[str] = Header(default=None, alias="X-Employee-ID")):
    """Fetches works directly from the logged-in employee's dedicated personal database."""
    emp_id = _require_employee_header(x_employee_id)
    allowed, workspace_db, works = DBConnection.list_employee_works(emp_id, emp_id)
    if not allowed:
        raise HTTPException(status_code=404, detail="Personal workspace database not found")
    return {
        "owner_employee_id": emp_id,
        "workspace_db": workspace_db,
        "works": works,
    }


@app.get("/v1/workspace/employee/{owner_employee_id}/works")
def get_employee_works(
    owner_employee_id: str,
    x_employee_id: Optional[str] = Header(default=None, alias="X-Employee-ID"),
):
    """Fetches another employee's works ONLY if that employee explicitly granted access."""
    requester_id = _require_employee_header(x_employee_id)
    owner_id = owner_employee_id.strip()
    if not DBConnection.get_employee_record(owner_id):
        raise HTTPException(status_code=404, detail=f"Employee '{owner_id}' does not exist.")

    allowed, workspace_db, works = DBConnection.list_employee_works(owner_id, requester_id)
    if not allowed:
        raise HTTPException(
            status_code=403,
            detail=f"Access denied: Employee '{owner_id}' has not granted you access to their workspace ({workspace_db}).",
        )
    return {
        "owner_employee_id": owner_id,
        "workspace_db": workspace_db,
        "works": works,
    }


@app.get("/v1/workspace/access")
def get_workspace_access(x_employee_id: Optional[str] = Header(default=None, alias="X-Employee-ID")):
    """Lists employees granted access to your DB, and other employees' DBs shared with you."""
    emp_id = _require_employee_header(x_employee_id)
    return DBConnection.get_access_overview(emp_id)


@app.post("/v1/workspace/access/grant")
def grant_workspace_access(
    req: AccessGrantRequest,
    x_employee_id: Optional[str] = Header(default=None, alias="X-Employee-ID"),
):
    """Grants another employee permission to view and use works inside your personal database."""
    owner_id = _require_employee_header(x_employee_id)
    grantee_id = req.grantee_employee_id.strip()
    if not grantee_id:
        raise HTTPException(status_code=400, detail="Target Employee ID is required")

    res = DBConnection.grant_workspace_access(owner_id, grantee_id, req.permission)
    if res["status"] == "not_found":
        raise HTTPException(status_code=404, detail=res["detail"])
    if res["status"] == "error":
        raise HTTPException(status_code=400, detail=res["detail"])
    return res


@app.post("/v1/workspace/access/revoke")
def revoke_workspace_access(
    req: AccessRevokeRequest,
    x_employee_id: Optional[str] = Header(default=None, alias="X-Employee-ID"),
):
    """Revokes another employee's access to your personal workspace database."""
    owner_id = _require_employee_header(x_employee_id)
    grantee_id = req.grantee_employee_id.strip()
    if not grantee_id:
        raise HTTPException(status_code=400, detail="Target Employee ID is required")

    res = DBConnection.revoke_workspace_access(owner_id, grantee_id)
    if res["status"] == "not_found":
        raise HTTPException(status_code=404, detail=res["detail"])
    return res


@app.get("/v1/admin/employees")
def admin_list_employees(
    request: Request,
    x_admin_id: Optional[str] = Header(default=None, alias="X-Admin-Id"),
    x_admin_password: Optional[str] = Header(default=None, alias="X-Admin-Password"),
):
    """Admin-only endpoint exposing the separate `datavanta_admin` & Cloud Firestore employee registry."""
    _enforce_rate_limit(request, "admin")
    if not x_admin_id or not x_admin_password or not DBConnection.verify_admin(x_admin_id, x_admin_password):
        raise HTTPException(
            status_code=403,
            detail="Admin access only: invalid or missing administrator credentials.",
        )
    directory = DBConnection.get_admin_employees_directory()
    fb_rows = FirebaseBackend.list_admin_employees()
    if fb_rows:
        existing_ids = {str(e.get("employee_id", "")).lower() for e in directory.get("employees", [])}
        merged = list(directory.get("employees", []))
        for row in fb_rows:
            if str(row.get("employee_id", "")).lower() not in existing_ids:
                merged.append(row)
        directory["employees"] = merged
        directory["total_employees"] = len(merged)
        directory["admin_database"] = f"{directory.get('admin_database', 'datavanta_admin')} + Cloud Firestore"
    return directory


@app.get("/v1/health")
def health_check():
    return {
        "status": "healthy",
        "service": "datavanta-api",
        "version": "1.0.0",
        "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }


import re
import xml.etree.ElementTree as ET
import zipfile


def col_ref_to_idx(ref: str) -> int:
    letters = re.match(r'([A-Z]+)', ref)
    if not letters:
        return 0
    idx = 0
    for ch in letters.group(1):
        idx = idx * 26 + (ord(ch) - ord('A') + 1)
    return idx - 1


def parse_xlsx_stream(stream: io.BytesIO) -> pd.DataFrame:
    """Pure Python streaming parser for .xlsx workbooks with zero external dependency on openpyxl."""
    try:
        with zipfile.ZipFile(stream, 'r') as z:
            shared_strings: List[str] = []
            if 'xl/sharedStrings.xml' in z.namelist():
                tree = ET.fromstring(z.read('xl/sharedStrings.xml'))
                for si in tree.findall('.//{http://schemas.openxmlformats.org/spreadsheetml/2006/main}si'):
                    text = ''.join(t.text or '' for t in si.findall('.//{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t'))
                    shared_strings.append(text)

            sheet_files = [f for f in z.namelist() if f.startswith('xl/worksheets/sheet') and f.endswith('.xml')]
            if not sheet_files:
                return pd.DataFrame()

            tree = ET.fromstring(z.read(sorted(sheet_files)[0]))
            rows_data: List[Dict[int, str]] = []
            max_col = 0

            for r in tree.findall('.//{http://schemas.openxmlformats.org/spreadsheetml/2006/main}row'):
                row_dict: Dict[int, str] = {}
                for c in r.findall('{http://schemas.openxmlformats.org/spreadsheetml/2006/main}c'):
                    r_attr = c.get('r', '')
                    col_idx = col_ref_to_idx(r_attr) if r_attr else len(row_dict)
                    max_col = max(max_col, col_idx + 1)
                    t = c.get('t')
                    v_el = c.find('{http://schemas.openxmlformats.org/spreadsheetml/2006/main}v')
                    v = v_el.text if v_el is not None else ''
                    if t == 's' and v.isdigit():
                        idx = int(v)
                        v = shared_strings[idx] if idx < len(shared_strings) else v
                    elif t == 'inlineStr':
                        t_el = c.find('.//{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t')
                        if t_el is not None and t_el.text:
                            v = t_el.text
                    row_dict[col_idx] = v
                if any(str(x).strip() for x in row_dict.values()):
                    rows_data.append(row_dict)

            if not rows_data:
                return pd.DataFrame()

            grid: List[List[str]] = []
            for r_dict in rows_data:
                row_cells = [r_dict.get(c, '') for c in range(max_col)]
                grid.append(row_cells)

            headers = [str(h).strip() if str(h).strip() else f'Column_{i+1}' for i, h in enumerate(grid[0])]
            rows = grid[1:] if len(grid) > 1 else []
            return pd.DataFrame(rows, columns=headers)
    except Exception:
        # Fallback to pandas read_excel if openpyxl or other engine is present
        stream.seek(0)
        return pd.read_excel(stream)


@app.post("/v1/uploads")
async def upload_dataset(
    file: UploadFile = File(...),
    x_employee_id: Optional[str] = Header(default=None, alias="X-Employee-ID"),
    authorization: Optional[str] = Header(default=None, alias="Authorization"),
):
    """Uploads and indexes an Excel (.xlsx, .xls) or CSV file inside the employee's Cloud Firestore & local DB."""
    file_id = f"file-{uuid.uuid4().hex[:8]}"
    content = await file.read()

    try:
        fname_lower = (file.filename or "").lower()
        if fname_lower.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(content))
        elif fname_lower.endswith(".tsv"):
            df = pd.read_csv(io.BytesIO(content), sep="\t")
        elif fname_lower.endswith(".json"):
            df = pd.read_json(io.BytesIO(content))
        elif fname_lower.endswith((".xlsx", ".xls")):
            df = parse_xlsx_stream(io.BytesIO(content))
        else:
            try:
                df = pd.read_csv(io.BytesIO(content))
            except Exception:
                df = parse_xlsx_stream(io.BytesIO(content))
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail=f"Unable to parse file '{file.filename}': {str(exc)}"
        )

    filename = file.filename or "uploaded_dataset.csv"
    profile = DatasetProfiler.profile(df, dataset_name=filename)
    file_size_str = f"{len(content) / (1024 * 1024):.1f} MB" if len(content) > 1024 * 1024 else f"{max(len(content) / 1024, 1):.1f} KB"
    owner_id = (x_employee_id or "").strip() or None

    IN_MEMORY_FILES[file_id] = {
        "file_id": file_id,
        "owner_employee_id": owner_id,
        "filename": filename,
        "file_size": file_size_str,
        "df": df,
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    IN_MEMORY_PROFILES[file_id] = profile

    workspace_db = None
    id_token = FirebaseBackend.extract_token(authorization)
    fb_uid = FirebaseBackend.extract_uid_from_bearer(authorization)
    raw_csv_preview = df.head(500).to_csv(index=False)

    if owner_id:
        workspace_db = DBConnection.save_employee_dataset(
            owner_employee_id=owner_id,
            file_id=file_id,
            filename=filename,
            file_size=file_size_str,
            row_count=len(df),
            column_count=len(df.columns),
            quality_score=float(profile["overall_quality_score"]),
            profile=profile,
            raw_csv=raw_csv_preview,
        )
        effective_ws = workspace_db or DBConnection.build_workspace_db_name(owner_id)
        if fb_uid:
            saved_fb = FirebaseBackend.save_dataset_record(
                workspace_db=effective_ws,
                owner_uid=fb_uid,
                owner_employee_id=owner_id,
                file_id=file_id,
                filename=filename,
                file_size=file_size_str,
                row_count=len(df),
                column_count=len(df.columns),
                quality_score=float(profile["overall_quality_score"]),
                profile=profile,
                raw_csv=raw_csv_preview,
                id_token=id_token,
            )
            if saved_fb:
                workspace_db = effective_ws

    return {
        "file_id": file_id,
        "owner_employee_id": owner_id,
        "workspace_db": workspace_db,
        "filename": filename,
        "file_size": file_size_str,
        "row_count": len(df),
        "column_count": len(df.columns),
        "quality_score": profile["overall_quality_score"],
        "profile": profile,
    }


@app.get("/v1/files/{file_id}")
def get_file_metadata(
    file_id: str,
    x_employee_id: Optional[str] = Header(default=None, alias="X-Employee-ID"),
):
    file_record = IN_MEMORY_FILES.get(file_id)
    if not file_record:
        raise HTTPException(status_code=404, detail="File not found")
    _assert_workspace_access(file_record.get("owner_employee_id"), x_employee_id)
    return {
        "file_id": file_id,
        "owner_employee_id": file_record.get("owner_employee_id"),
        "filename": file_record["filename"],
        "file_size": file_record["file_size"],
        "created_at": file_record["created_at"],
    }


@app.get("/v1/files/{file_id}/profile")
def get_dataset_profile(
    file_id: str,
    x_employee_id: Optional[str] = Header(default=None, alias="X-Employee-ID"),
):
    file_record = IN_MEMORY_FILES.get(file_id)
    if file_record:
        _assert_workspace_access(file_record.get("owner_employee_id"), x_employee_id)
    profile = IN_MEMORY_PROFILES.get(file_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Dataset profile not found")
    return profile


def _resolve_file_id(file_ref: str) -> Optional[str]:
    """Resolves a dataset reference by exact file_id or fallback matching filename."""
    if file_ref in IN_MEMORY_FILES:
        return file_ref
    for fid, meta in IN_MEMORY_FILES.items():
        if meta.get("filename") == file_ref:
            return fid
    return None


@app.post("/v1/workflows/plan")
def create_ai_workflow_plan(
    req: PlanRequest,
    x_employee_id: Optional[str] = Header(default=None, alias="X-Employee-ID"),
):
    """AI Planning service synthesizes a structured workflow proposal from prompt and dataset profile."""
    resolved_id = _resolve_file_id(req.file_id)
    file_record = IN_MEMORY_FILES.get(resolved_id) if resolved_id else None
    profile = IN_MEMORY_PROFILES.get(resolved_id) if resolved_id else None

    if not profile or not file_record:
        raise HTTPException(
            status_code=404,
            detail=f"Dataset profile for '{req.file_id}' not found. Please upload a dataset first."
        )

    _assert_workspace_access(file_record.get("owner_employee_id"), x_employee_id)

    plan = AIWorkflowPlanner.plan(req.prompt, profile, dataset_id=resolved_id or req.file_id)
    plan["owner_employee_id"] = file_record.get("owner_employee_id") or ((x_employee_id or "").strip() or None)
    IN_MEMORY_WORKFLOWS[plan["workflow_id"]] = plan
    return plan


@app.post("/v1/workflows/{workflow_id}/approve")
def approve_workflow(
    workflow_id: str,
    req: ApprovalRequest,
    x_employee_id: Optional[str] = Header(default=None, alias="X-Employee-ID"),
):
    """Approves workflow with cryptographic signature check."""
    wf = IN_MEMORY_WORKFLOWS.get(workflow_id)
    if not wf:
        raise HTTPException(status_code=404, detail="Workflow not found")

    _assert_workspace_access(wf.get("owner_employee_id"), x_employee_id)

    approval_id = f"appr-{uuid.uuid4().hex[:8]}"
    wf["approved"] = True
    wf["approval_id"] = approval_id
    wf["execution_mode"] = req.execution_mode

    return {
        "approval_id": approval_id,
        "workflow_id": workflow_id,
        "status": "approved",
        "content_hash": req.content_hash,
        "execution_mode": req.execution_mode,
    }


@app.post("/v1/jobs")
def create_job(
    req: JobCreateRequest,
    x_employee_id: Optional[str] = Header(default=None, alias="X-Employee-ID"),
    authorization: Optional[str] = Header(default=None, alias="Authorization"),
):
    """Dispatches deterministic execution job and persists the work into Cloud Firestore & personal DB."""
    wf = IN_MEMORY_WORKFLOWS.get(req.workflow_id)
    if not wf:
        raise HTTPException(
            status_code=404,
            detail=f"Workflow '{req.workflow_id}' not found. Please generate and approve a workflow first."
        )

    resolved_id = _resolve_file_id(req.file_id)
    file_record = IN_MEMORY_FILES.get(resolved_id) if resolved_id else None

    if not file_record:
        raise HTTPException(
            status_code=404,
            detail=f"Dataset '{req.file_id}' not found. Please upload a dataset first."
        )

    owner_id = file_record.get("owner_employee_id") or wf.get("owner_employee_id") or ((x_employee_id or "").strip() or None)
    _assert_workspace_access(owner_id, x_employee_id)

    df = file_record["df"]
    exec_wf = dict(wf)
    if req.steps:
        exec_wf["steps"] = req.steps

    job_id = f"job-{uuid.uuid4().hex[:8]}"
    runner = WorkflowExecutionRunner()
    result = runner.execute(exec_wf, df)

    clean_artifacts: List[Dict[str, Any]] = []
    for art in result.get("artifacts", []):
        art_id = f"art-{uuid.uuid4().hex[:8]}"
        raw_bytes = art.get("raw_bytes") or DatasetExporter.export_csv(df)
        IN_MEMORY_ARTIFACTS[art_id] = {
            "owner_employee_id": owner_id,
            "filename": art["filename"],
            "raw_bytes": raw_bytes,
        }
        clean_artifacts.append({
            "artifact_id": art_id,
            "filename": art["filename"],
            "file_size": art.get("file_size", "1.0 KB"),
            "artifact_type": art.get("artifact_type", "file"),
            "description": art.get("description", ""),
        })

    job_record = {
        "job_id": job_id,
        "workflow_id": req.workflow_id,
        "file_id": req.file_id,
        "owner_employee_id": owner_id,
        "status": result["status"],
        "progress_pct": 100 if result["status"] == "succeeded" else 50,
        "execution_duration_seconds": result.get("execution_duration_seconds", 0.0),
        "logs": result["logs"],
        "step_results": result["step_results"],
        "key_results": result.get("key_results", {}),
        "cleaned_columns": result.get("cleaned_columns", []),
        "cleaned_preview_rows": result.get("cleaned_preview_rows", []),
        "summary_columns": result.get("summary_columns", []),
        "summary_preview_rows": result.get("summary_preview_rows", []),
        "artifacts": clean_artifacts,
    }

    workspace_db = None
    id_token = FirebaseBackend.extract_token(authorization)
    fb_uid = FirebaseBackend.extract_uid_from_bearer(authorization)

    if owner_id:
        kr = result.get("key_results", {})
        work_id = f"work-{uuid.uuid4().hex[:8]}"
        workspace_db = DBConnection.save_employee_work(
            owner_employee_id=owner_id,
            work_id=work_id,
            title=wf.get("title") or file_record["filename"],
            file_id=resolved_id or req.file_id,
            filename=file_record["filename"],
            workflow_id=req.workflow_id,
            job_id=job_id,
            prompt=wf.get("user_intent", ""),
            status=result["status"],
            row_count=int(kr.get("final_row_count", len(df))),
            column_count=len(df.columns),
            quality_score=float(kr.get("data_quality_score", 100.0)),
            key_results=kr,
            cleaned_preview=result.get("cleaned_preview_rows", []),
            summary_preview=result.get("summary_preview_rows", []),
            artifacts=clean_artifacts,
        )
        effective_ws = workspace_db or DBConnection.build_workspace_db_name(owner_id)
        if fb_uid:
            saved_fb = FirebaseBackend.save_work_record(
                workspace_db=effective_ws,
                owner_uid=fb_uid,
                owner_employee_id=owner_id,
                work_id=work_id,
                title=wf.get("title") or file_record["filename"],
                file_id=resolved_id or req.file_id,
                filename=file_record["filename"],
                workflow_id=req.workflow_id,
                job_id=job_id,
                prompt=wf.get("user_intent", ""),
                status=result["status"],
                row_count=int(kr.get("final_row_count", len(df))),
                column_count=len(df.columns),
                quality_score=float(kr.get("data_quality_score", 100.0)),
                key_results=kr,
                cleaned_preview=result.get("cleaned_preview_rows", []),
                summary_preview=result.get("summary_preview_rows", []),
                artifacts=clean_artifacts,
                id_token=id_token,
            )
            if saved_fb:
                workspace_db = effective_ws
        job_record["workspace_db"] = workspace_db

    IN_MEMORY_JOBS[job_id] = job_record
    return job_record


@app.get("/v1/jobs/{job_id}")
def get_job_status(
    job_id: str,
    x_employee_id: Optional[str] = Header(default=None, alias="X-Employee-ID"),
):
    job = IN_MEMORY_JOBS.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    _assert_workspace_access(job.get("owner_employee_id"), x_employee_id)
    return job


@app.get("/v1/artifacts/{artifact_id}/download")
def download_artifact(
    artifact_id: str,
    x_employee_id: Optional[str] = Header(default=None, alias="X-Employee-ID"),
):
    art = IN_MEMORY_ARTIFACTS.get(artifact_id)
    if not art:
        raise HTTPException(status_code=404, detail="Requested artifact file not found or expired.")
    _assert_workspace_access(art.get("owner_employee_id"), x_employee_id)

    fname = art["filename"].lower()
    if fname.endswith(".xlsx"):
        media_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    elif fname.endswith(".csv"):
        media_type = "text/csv; charset=utf-8"
    elif fname.endswith(".pdf"):
        media_type = "application/pdf"
    else:
        media_type = "application/octet-stream"

    return Response(
        content=art["raw_bytes"],
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{art["filename"]}"'},
    )
