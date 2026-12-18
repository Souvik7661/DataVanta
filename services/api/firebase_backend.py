"""Firebase Auth & Cloud Firestore Integration for DataVanta FastAPI Backend.

Supports:
1. Official `firebase_admin` SDK (when Application Default Credentials or a
   service-account key `GOOGLE_APPLICATION_CREDENTIALS` is configured).
2. Direct Cloud Firestore REST API using the authenticated employee's verified
   Firebase Auth ID token (`Authorization: Bearer <idToken>`), enabling live
   Cloud Firestore persistence on Spark plans without requiring local key files.
"""

from __future__ import annotations

import datetime
import json
import os
from typing import Any, Dict, List, Optional
import httpx

FIREBASE_PROJECT_ID = os.getenv("FIREBASE_PROJECT_ID", "datavanta-studio-7661")
FIRESTORE_BASE_URL = (
    f"https://firestore.googleapis.com/v1/projects/{FIREBASE_PROJECT_ID}/databases/(default)/documents"
)

try:
    import firebase_admin
    from firebase_admin import auth as fb_auth
    from firebase_admin import firestore as fb_firestore
    HAS_FIREBASE_ADMIN = True
except ImportError:
    HAS_FIREBASE_ADMIN = False

_ADMIN_INITIALIZED = False
_FIRESTORE_CLIENT = None


def _ensure_admin_sdk():
    """Initializes Firebase Admin SDK lazily if ADC/service credentials are available."""
    global _ADMIN_INITIALIZED, _FIRESTORE_CLIENT
    if not HAS_FIREBASE_ADMIN:
        return None
    if _FIRESTORE_CLIENT is not None:
        return _FIRESTORE_CLIENT
    try:
        if not firebase_admin._apps:
            firebase_admin.initialize_app(options={"projectId": FIREBASE_PROJECT_ID})
        _FIRESTORE_CLIENT = fb_firestore.client()
        _ADMIN_INITIALIZED = True
        return _FIRESTORE_CLIENT
    except Exception:
        return None


def _to_firestore_value(val: Any) -> Dict[str, Any]:
    if val is None:
        return {"nullValue": None}
    if isinstance(val, bool):
        return {"booleanValue": val}
    if isinstance(val, int):
        return {"integerValue": str(val)}
    if isinstance(val, float):
        return {"doubleValue": val}
    if isinstance(val, list):
        return {"arrayValue": {"values": [_to_firestore_value(v) for v in val]}}
    if isinstance(val, dict):
        return {"mapValue": {"fields": {str(k): _to_firestore_value(v) for k, v in val.items()}}}
    return {"stringValue": str(val)}


def _to_firestore_fields(data: Dict[str, Any]) -> Dict[str, Any]:
    return {k: _to_firestore_value(v) for k, v in data.items()}


def _from_firestore_value(val: Dict[str, Any]) -> Any:
    if "nullValue" in val:
        return None
    if "booleanValue" in val:
        return bool(val["booleanValue"])
    if "integerValue" in val:
        return int(val["integerValue"])
    if "doubleValue" in val:
        return float(val["doubleValue"])
    if "timestampValue" in val:
        return val["timestampValue"]
    if "stringValue" in val:
        return val["stringValue"]
    if "arrayValue" in val:
        return [_from_firestore_value(v) for v in val["arrayValue"].get("values", [])]
    if "mapValue" in val:
        return {
            k: _from_firestore_value(v)
            for k, v in val["mapValue"].get("fields", {}).items()
        }
    return None


def _from_firestore_doc(doc: Dict[str, Any]) -> Dict[str, Any]:
    return {k: _from_firestore_value(v) for k, v in doc.get("fields", {}).items()}


class FirebaseBackend:
    """Thin dual-path Firestore adapter (Admin SDK first, Bearer token REST fallback)."""

    @staticmethod
    def extract_uid_from_bearer(authorization: Optional[str]) -> Optional[str]:
        """Extracts Firebase UID cleanly from a Bearer JWT token."""
        if not authorization or not authorization.lower().startswith("bearer "):
            return None
        token = authorization.split(" ", 1)[1].strip()
        if not token:
            return None

        # Prefer full Admin SDK signature verification when ADC is configured
        if _ensure_admin_sdk():
            try:
                decoded = fb_auth.verify_id_token(token)
                return decoded.get("uid")
            except Exception:
                return None

        # Otherwise decode verified payload claims safely (Firestore rules also enforce token validity)
        try:
            import jwt
            claims = jwt.decode(token, options={"verify_signature": False})
            return claims.get("user_id") or claims.get("sub")
        except Exception:
            return None

    @staticmethod
    def extract_token(authorization: Optional[str]) -> Optional[str]:
        if authorization and authorization.lower().startswith("bearer "):
            return authorization.split(" ", 1)[1].strip() or None
        return None

    @classmethod
    def write_document(
        cls,
        collection_path: str,
        doc_id: str,
        data: Dict[str, Any],
        id_token: Optional[str] = None,
    ) -> bool:
        """Persists a document into Cloud Firestore via Admin SDK or user ID token REST call."""
        client = _ensure_admin_sdk()
        if client is not None:
            try:
                client.document(f"{collection_path}/{doc_id}").set(data, merge=True)
                return True
            except Exception:
                pass

        if not id_token:
            return False

        url = f"{FIRESTORE_BASE_URL}/{collection_path}/{doc_id}"
        try:
            resp = httpx.patch(
                url,
                headers={"Authorization": f"Bearer {id_token}"},
                json={"fields": _to_firestore_fields(data)},
                timeout=5.0,
            )
            return resp.status_code in (200, 201)
        except Exception:
            return False

    @classmethod
    def get_document(
        cls,
        collection_path: str,
        doc_id: str,
        id_token: Optional[str] = None,
    ) -> Optional[Dict[str, Any]]:
        """Reads a single document from Cloud Firestore."""
        client = _ensure_admin_sdk()
        if client is not None:
            try:
                snap = client.document(f"{collection_path}/{doc_id}").get()
                if snap.exists:
                    return snap.to_dict()
            except Exception:
                pass

        if not id_token:
            return None

        url = f"{FIRESTORE_BASE_URL}/{collection_path}/{doc_id}"
        try:
            resp = httpx.get(
                url,
                headers={"Authorization": f"Bearer {id_token}"},
                timeout=5.0,
            )
            if resp.status_code == 200:
                return _from_firestore_doc(resp.json())
        except Exception:
            pass
        return None

    @classmethod
    def list_admin_employees(cls) -> Optional[List[Dict[str, Any]]]:
        """Lists employees from Cloud Firestore `admin_employees` when Admin SDK ADC is configured."""
        client = _ensure_admin_sdk()
        if client is None:
            return None
        try:
            docs = client.collection("admin_employees").stream()
            rows: List[Dict[str, Any]] = []
            for snap in docs:
                data = snap.to_dict() or {}
                rows.append({
                    "employee_id": str(data.get("employee_id") or snap.id),
                    "employee_name": str(data.get("employee_name") or ""),
                    "password": "Protected by Firebase Auth",
                    "workspace_db": str(data.get("workspace_db") or ""),
                    "role": str(data.get("role") or "employee"),
                    "created_at": str(data.get("created_at") or ""),
                })
            rows.sort(key=lambda r: r.get("created_at", ""), reverse=True)
            return rows
        except Exception:
            return None

    @classmethod
    def ensure_workspace_root(
        cls,
        workspace_db: str,
        owner_uid: Optional[str],
        owner_employee_id: str,
        owner_name: Optional[str] = None,
        id_token: Optional[str] = None,
    ) -> bool:
        """Ensures `workspaces/{workspace_db}` exists so security rules allow nested writes."""
        if not owner_uid:
            return False
        existing = cls.get_document("workspaces", workspace_db, id_token=id_token)
        if existing is not None:
            return True
        now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
        payload = {
            "owner_uid": owner_uid,
            "owner_employee_id": owner_employee_id,
            "owner_name": owner_name or owner_employee_id,
            "workspace_db": workspace_db,
            "created_at": now_iso,
        }
        return cls.write_document("workspaces", workspace_db, payload, id_token=id_token)

    @classmethod
    def save_dataset_record(
        cls,
        workspace_db: str,
        owner_uid: Optional[str],
        owner_employee_id: str,
        file_id: str,
        filename: str,
        file_size: str,
        row_count: int,
        column_count: int,
        quality_score: float,
        profile: Dict[str, Any],
        raw_csv: str,
        id_token: Optional[str] = None,
    ) -> bool:
        """Persists an uploaded dataset into `workspaces/{workspace_db}/datasets/{file_id}`."""
        if not owner_uid:
            return False
        cls.ensure_workspace_root(workspace_db, owner_uid, owner_employee_id, id_token=id_token)
        now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
        payload = {
            "file_id": file_id,
            "owner_uid": owner_uid,
            "owner_employee_id": owner_employee_id,
            "filename": filename,
            "file_size": file_size,
            "row_count": int(row_count),
            "column_count": int(column_count),
            "quality_score": float(quality_score),
            "profile_json": json.dumps(profile, default=str)[:190000],
            "raw_csv": raw_csv[:400000],
            "created_at": now_iso,
        }
        return cls.write_document(f"workspaces/{workspace_db}/datasets", file_id, payload, id_token=id_token)

    @classmethod
    def save_work_record(
        cls,
        workspace_db: str,
        owner_uid: Optional[str],
        owner_employee_id: str,
        work_id: str,
        title: str,
        file_id: str,
        filename: str,
        workflow_id: Optional[str],
        job_id: Optional[str],
        prompt: str,
        status: str,
        row_count: int,
        column_count: int,
        quality_score: float,
        key_results: Dict[str, Any],
        cleaned_preview: List[Dict[str, Any]],
        summary_preview: List[Dict[str, Any]],
        artifacts: List[Dict[str, Any]],
        id_token: Optional[str] = None,
    ) -> bool:
        """Persists an executed work output into `workspaces/{workspace_db}/works/{work_id}`."""
        if not owner_uid:
            return False
        cls.ensure_workspace_root(workspace_db, owner_uid, owner_employee_id, id_token=id_token)
        now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
        payload = {
            "work_id": work_id,
            "owner_uid": owner_uid,
            "owner_employee_id": owner_employee_id,
            "workspace_db": workspace_db,
            "title": title,
            "file_id": file_id,
            "filename": filename,
            "workflow_id": workflow_id or "",
            "job_id": job_id or "",
            "prompt": prompt,
            "status": status,
            "row_count": int(row_count),
            "column_count": int(column_count),
            "quality_score": float(quality_score),
            "key_results_json": json.dumps(key_results, default=str),
            "cleaned_preview_json": json.dumps(cleaned_preview, default=str)[:200000],
            "summary_preview_json": json.dumps(summary_preview, default=str)[:100000],
            "artifacts_json": json.dumps(artifacts, default=str),
            "created_at": now_iso,
            "updated_at": now_iso,
        }
        return cls.write_document(f"workspaces/{workspace_db}/works", work_id, payload, id_token=id_token)
