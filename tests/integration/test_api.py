"""Integration tests for DataPilot REST API."""

import pytest
from fastapi.testclient import TestClient
from services.api.main import app

client = TestClient(app)


def test_health_check_endpoint():
    response = client.get("/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "datapilot-api"


def test_file_metadata_and_profiling():
    response = client.get("/v1/files/file-sales-march-2024")
    assert response.status_code == 200
    assert response.json()["filename"] == "Sales_March.xlsx"

    profile_resp = client.get("/v1/files/file-sales-march-2024/profile")
    assert profile_resp.status_code == 200
    profile = profile_resp.json()
    assert profile["total_rows"] == 12450
    assert profile["total_columns"] == 18
    assert profile["duplicate_rows_count"] == 234
    assert len(profile["columns"]) > 0


def test_workflow_plan_and_approval_flow():
    # 1. AI Planning
    plan_resp = client.post(
        "/v1/workflows/plan",
        json={
            "file_id": "file-sales-march-2024",
            "prompt": "Clean sales report and calculate regional revenue",
        },
    )
    assert plan_resp.status_code == 200
    plan = plan_resp.json()
    wf_id = plan["workflow_id"]
    content_hash = plan["content_hash"]
    assert len(plan["steps"]) >= 4

    # 2. Cryptographic Approval
    appr_resp = client.post(
        f"/v1/workflows/{wf_id}/approve",
        json={
            "workflow_id": wf_id,
            "content_hash": content_hash,
            "execution_mode": "cloud",
            "notify_on_completion": True,
        },
    )
    assert appr_resp.status_code == 200
    appr_data = appr_resp.json()
    assert appr_data["status"] == "approved"

    # 3. Job Dispatch and Execution
    job_resp = client.post(
        "/v1/jobs",
        json={
            "workflow_id": wf_id,
            "file_id": "file-sales-march-2024",
        },
    )
    assert job_resp.status_code == 200
    job = job_resp.json()
    assert job["status"] == "succeeded"
    assert job["progress_pct"] == 100
    assert len(job["artifacts"]) >= 2
    assert len(job["logs"]) > 5
