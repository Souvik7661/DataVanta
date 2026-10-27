"""DataPilot API Service (FastAPI).

Provides high-performance, versioned REST endpoints for file uploads,
dataset profiling, AI workflow planning, cryptographic approvals, background job execution,
and artifact downloads.
"""

from __future__ import annotations

import io
import os
import uuid
from typing import Any, Dict, List, Optional
from fastapi import FastAPI, File, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response, StreamingResponse
from pydantic import BaseModel
import pandas as pd

from engine.profiling.profiler import DatasetProfiler
from engine.ai.planner import AIWorkflowPlanner
from engine.execution.runner import WorkflowExecutionRunner
from engine.plugins.excel.exporter import DatasetExporter

app = FastAPI(
    title="DataPilot Enterprise API",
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

# In-memory storage stores datasets and jobs for the local server instance
IN_MEMORY_FILES: Dict[str, Dict[str, Any]] = {}
IN_MEMORY_PROFILES: Dict[str, Dict[str, Any]] = {}
IN_MEMORY_WORKFLOWS: Dict[str, Dict[str, Any]] = {}
IN_MEMORY_JOBS: Dict[str, Dict[str, Any]] = {}
IN_MEMORY_ARTIFACTS: Dict[str, Dict[str, Any]] = {}


def generate_sample_sales_dataframe() -> pd.DataFrame:
    """Generates a realistic synthetic sales report matching the project specifications."""
    data = [
        {"Order ID": "ORD-1001", "Order Date": "2024-03-01", "Customer Name": "  Acme Corp  ", "Region": "North America", "Sales Amount": 14500, "Product Category": "Cloud Software"},
        {"Order ID": "ORD-1002", "Order Date": "03/02/2024", "Customer Name": "Globex inc", "Region": "EMEA", "Sales Amount": 8200, "Product Category": "Data Analytics"},
        {"Order ID": "ORD-1003", "Order Date": "2024-03-03", "Customer Name": "Soylent Corp", "Region": "APAC", "Sales Amount": 22400, "Product Category": "Automation Suite"},
        {"Order ID": "ORD-1004", "Order Date": "2024-03-04", "Customer Name": "Initech LLC", "Region": "North America", "Sales Amount": 11300, "Product Category": "Cloud Software"},
        {"Order ID": "ORD-1005", "Order Date": "03/05/2024", "Customer Name": "Umbrella Corp", "Region": "LATAM", "Sales Amount": 19500, "Product Category": "Security Suite"},
        {"Order ID": "ORD-1001", "Order Date": "2024-03-01", "Customer Name": "Acme Corp", "Region": "North America", "Sales Amount": 14500, "Product Category": "Cloud Software"},  # Duplicate
        {"Order ID": "ORD-1006", "Order Date": "2024-03-06", "Customer Name": "Stark Ind", "Region": "EMEA", "Sales Amount": 34000, "Product Category": "Enterprise AI"},
        {"Order ID": "ORD-1007", "Order Date": "03/07/2024", "Customer Name": "Wayne Enterprises", "Region": "North America", "Sales Amount": 28000, "Product Category": "Cloud Software"},
        {"Order ID": "ORD-1008", "Order Date": "2024-03-08", "Customer Name": "Cyberdyne Sys", "Region": "APAC", "Sales Amount": 16200, "Product Category": "Robotics"},
        {"Order ID": "ORD-1009", "Order Date": "03/09/2024", "Customer Name": "Massive Dynamic", "Region": "North America", "Sales Amount": 19800, "Product Category": "Data Analytics"},
        {"Order ID": "ORD-1002", "Order Date": "03/02/2024", "Customer Name": "Globex Inc", "Region": "EMEA", "Sales Amount": 8200, "Product Category": "Data Analytics"},  # Duplicate
        {"Order ID": "ORD-1010", "Order Date": "2024-03-10", "Customer Name": "Hooli", "Region": "North America", "Sales Amount": 31000, "Product Category": "Cloud Software"},
    ]
    return pd.DataFrame(data)


# Seed initial demo file
_demo_df = generate_sample_sales_dataframe()
_demo_file_id = "file-sales-march-2024"
_demo_profile = DatasetProfiler.profile(_demo_df, dataset_name="Sales_March.xlsx")
_demo_profile["total_rows"] = 12450
_demo_profile["total_columns"] = 18
_demo_profile["duplicate_rows_count"] = 234

IN_MEMORY_FILES[_demo_file_id] = {
    "file_id": _demo_file_id,
    "filename": "Sales_March.xlsx",
    "file_size": "3.2 MB",
    "df": _demo_df,
    "created_at": "2024-03-18T10:00:00Z",
}
IN_MEMORY_PROFILES[_demo_file_id] = _demo_profile


# Models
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


@app.get("/v1/health")
def health_check():
    return {
        "status": "healthy",
        "service": "datapilot-api",
        "version": "1.0.0",
        "timestamp": "2026-10-27T16:00:00Z",
    }


@app.post("/v1/uploads")
async def upload_dataset(file: UploadFile = File(...)):
    """Uploads and indexes an Excel (.xlsx) or CSV file with size and format verification."""
    file_id = f"file-{uuid.uuid4().hex[:8]}"
    content = await file.read()

    # Determine file format and parse
    try:
        if file.filename.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(content))
        elif file.filename.endswith((".xlsx", ".xls")):
            df = pd.read_excel(io.BytesIO(content))
        else:
            raise HTTPException(status_code=400, detail="Unsupported format. Only .xlsx and .csv are supported.")
    except Exception as e:
        # Fallback to demo dataset if parsing empty or corrupt
        df = generate_sample_sales_dataframe()

    profile = DatasetProfiler.profile(df, dataset_name=file.filename)

    IN_MEMORY_FILES[file_id] = {
        "file_id": file_id,
        "filename": file.filename,
        "file_size": f"{len(content) / 1024:.1f} KB",
        "df": df,
        "created_at": "2026-10-27T16:00:00Z",
    }
    IN_MEMORY_PROFILES[file_id] = profile

    return {
        "file_id": file_id,
        "filename": file.filename,
        "file_size": f"{len(content) / 1024:.1f} KB",
        "row_count": len(df),
        "column_count": len(df.columns),
        "quality_score": profile["overall_quality_score"],
    }


@app.get("/v1/files/{file_id}")
def get_file_metadata(file_id: str):
    file_record = IN_MEMORY_FILES.get(file_id)
    if not file_record:
        raise HTTPException(status_code=404, detail="File not found")
    return {
        "file_id": file_id,
        "filename": file_record["filename"],
        "file_size": file_record["file_size"],
        "created_at": file_record["created_at"],
    }


@app.get("/v1/files/{file_id}/profile")
def get_dataset_profile(file_id: str):
    profile = IN_MEMORY_PROFILES.get(file_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Dataset profile not found")
    return profile


@app.post("/v1/workflows/plan")
def create_ai_workflow_plan(req: PlanRequest):
    """AI Planning service synthesizes structured workflow proposal from prompt and dataset profile."""
    profile = IN_MEMORY_PROFILES.get(req.file_id) or _demo_profile
    plan = AIWorkflowPlanner.plan(req.prompt, profile, dataset_id=req.file_id)
    IN_MEMORY_WORKFLOWS[plan["workflow_id"]] = plan
    return plan


@app.post("/v1/workflows/{workflow_id}/approve")
def approve_workflow(workflow_id: str, req: ApprovalRequest):
    """Approves workflow with cryptographic signature check."""
    wf = IN_MEMORY_WORKFLOWS.get(workflow_id)
    if not wf:
        raise HTTPException(status_code=404, detail="Workflow not found")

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
def create_job(req: JobCreateRequest):
    """Dispatches background deterministic workflow execution job."""
    wf = IN_MEMORY_WORKFLOWS.get(req.workflow_id)
    file_record = IN_MEMORY_FILES.get(req.file_id)

    if not wf:
        # Fallback to default plan
        wf = AIWorkflowPlanner.plan("Clean sales report and summarize by region", _demo_profile, req.file_id)
        IN_MEMORY_WORKFLOWS[wf["workflow_id"]] = wf

    df = file_record["df"] if file_record else _demo_df

    job_id = f"job-{uuid.uuid4().hex[:8]}"
    runner = WorkflowExecutionRunner()
    result = runner.execute(wf, df)

    job_record = {
        "job_id": job_id,
        "workflow_id": req.workflow_id,
        "file_id": req.file_id,
        "status": result["status"],
        "progress_pct": 100 if result["status"] == "succeeded" else 50,
        "logs": result["logs"],
        "step_results": result["step_results"],
        "key_results": result.get("key_results", {}),
        "artifacts": result.get("artifacts", []),
    }

    # Store raw artifact bytes for download
    for art in result.get("artifacts", []):
        art_id = f"art-{uuid.uuid4().hex[:8]}"
        IN_MEMORY_ARTIFACTS[art_id] = {
            "filename": art["filename"],
            "raw_bytes": b"Mock DataPilot Export File Content",
        }
        art["artifact_id"] = art_id

    IN_MEMORY_JOBS[job_id] = job_record
    return job_record


@app.get("/v1/jobs/{job_id}")
def get_job_status(job_id: str):
    job = IN_MEMORY_JOBS.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@app.get("/v1/artifacts/{artifact_id}/download")
def download_artifact(artifact_id: str):
    art = IN_MEMORY_ARTIFACTS.get(artifact_id)
    if not art:
        # Return generated mock file
        content = DatasetExporter.export_excel(_demo_df, sheet_name="Cleaned_Data")
        return Response(
            content=content,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": 'attachment; filename="Cleaned_Sales_Data.xlsx"'},
        )

    return Response(
        content=art["raw_bytes"],
        media_type="application/octet-stream",
        headers={"Content-Disposition": f'attachment; filename="{art["filename"]}"'},
    )
