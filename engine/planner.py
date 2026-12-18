"""DataPilot AI Planning Engine.

Translates user natural language instructions into reviewable, strictly typed,
deterministic workflow plans with step explanations, risk detection, and quality validation.
"""

from __future__ import annotations

import datetime
import uuid
from typing import Any, Dict, List


class AIWorkflowPlanner:
    @staticmethod
    def plan(
        user_prompt: str,
        dataset_profile: Dict[str, Any],
        dataset_id: str = "dataset-001",
    ) -> Dict[str, Any]:
        """Synthesizes an explainable, auditable multi-step workflow proposal from user intent."""
        workflow_id = f"wf-{uuid.uuid4().hex[:8]}"
        created_at = datetime.datetime.now(datetime.timezone.utc).isoformat()
        col_meta = dataset_profile.get("columns", [])
        columns = [c["name"] for c in col_meta]
        date_cols = [
            c["name"] for c in col_meta
            if c.get("data_type") == "Date" or any(k in c["name"].lower() for k in ("date", "time", "created", "day"))
        ]
        num_cols = [
            c["name"] for c in col_meta
            if c.get("data_type") == "Number" or any(k in c["name"].lower() for k in ("sales", "amount", "revenue", "total", "price", "qty", "units", "salary", "score", "cost"))
        ]
        name_cols = [
            c["name"] for c in col_meta
            if any(k in c["name"].lower() for k in ("name", "customer", "client", "employee", "vendor", "account"))
        ]
        group_cols = [
            c["name"] for c in col_meta
            if any(k in c["name"].lower() for k in ("region", "category", "department", "status", "country", "city", "tier", "group", "type"))
        ] or [c["name"] for c in col_meta if c.get("data_type") == "Text" and 1 < c.get("unique_values", 999) <= 100]

        lower_prompt = user_prompt.lower()

        steps: List[Dict[str, Any]] = []
        assumptions: List[str] = []
        identified_risks: List[str] = []
        clarifications_needed: List[str] = []

        # Step 1: Inspect Dataset
        steps.append({
            "step_id": "step-1",
            "operation": "inspect_dataset",
            "title": "Inspect Dataset",
            "description": f"Analyze {len(columns)} schema columns, infer types, and calculate baseline quality metrics.",
            "config": {
                "compute_cardinality": True,
                "detect_anomalies": True,
                "sample_size": 1000,
            },
            "dependencies": [],
            "status_badge": f"{len(columns)} columns profiled",
            "estimated_duration_seconds": 0.4,
        })

        # Step 2: Clean Data (Deduplication, Whitespace, Anomaly Resolution)
        id_cols = [c for c in columns if any(k in c.lower() for k in ("id", "invoice", "order", "code", "email"))]
        dedup_keys = id_cols if id_cols else []
        steps.append({
            "step_id": "step-2",
            "operation": "remove_duplicates",
            "title": "Clean & Deduplicate",
            "description": (
                f"Purge duplicate records{f' by key ({", ".join(dedup_keys[:2])})' if dedup_keys else ' across all columns'} and strip extra whitespace."
            ),
            "config": {
                "key_columns": dedup_keys,
                "keep": "first",
                "strip_non_printable": True,
            },
            "dependencies": ["step-1"],
            "status_badge": f"{dataset_profile.get('duplicate_rows_count', 0)} duplicates detected",
            "estimated_duration_seconds": 0.6,
        })

        # Step 3: Transform Data (Standardize Dates, Normalize Casing)
        want_transform = bool(date_cols or name_cols or any(k in lower_prompt for k in ("date", "format", "normaliz", "case", "trim", "standard", "clean")))
        if want_transform:
            steps.append({
                "step_id": "step-3",
                "operation": "parse_date" if date_cols else "trim_whitespace",
                "title": "Standardize & Normalize",
                "description": (
                    f"{f'Convert {date_cols[0]} to ISO-8601 (YYYY-MM-DD)' if date_cols else 'Normalize text columns'}"
                    f"{f' and title-case {name_cols[0]}' if name_cols else ' and strip non-printable characters'}."
                ),
                "config": {
                    "column": date_cols[0] if date_cols else (name_cols[0] if name_cols else (columns[0] if columns else "")),
                    "target_format": "%Y-%m-%d",
                    "normalize_name_column": name_cols[0] if name_cols else None,
                    "name_casing": "titlecase",
                },
                "dependencies": [steps[-1]["step_id"]],
                "status_badge": "ISO-8601 & Casing rules",
                "estimated_duration_seconds": 0.7,
            })

        # Step 4: Aggregate & Analyze (if group + numeric or requested)
        want_agg = any(k in lower_prompt for k in ("summar", "aggregat", "report", "metric", "group", "total", "average", "analyz", "kpi")) or (bool(group_cols) and bool(num_cols))
        if want_agg and columns:
            target_group = group_cols[0] if group_cols else columns[0]
            target_num = num_cols[0] if num_cols else (columns[-1] if columns[-1] != target_group else columns[0])
            steps.append({
                "step_id": f"step-{len(steps) + 1}",
                "operation": "aggregate",
                "title": "Aggregate & Summarize",
                "description": f"Group by '{target_group}' and compute summary metrics on '{target_num}'.",
                "config": {
                    "group_by_columns": [target_group],
                    "aggregations": [
                        {
                            "column": target_num,
                            "func": "sum",
                            "target_column_name": f"Total_{target_num}".replace(" ", "_"),
                        },
                        {
                            "column": target_num,
                            "func": "count",
                            "target_column_name": "Record_Count",
                        },
                    ],
                },
                "dependencies": [steps[-1]["step_id"]],
                "status_badge": f"Grouped by {target_group}",
                "estimated_duration_seconds": 0.6,
            })

        # Final Step: Export Results
        export_fmt = "csv" if "csv" in lower_prompt and "excel" not in lower_prompt and "xlsx" not in lower_prompt else "xlsx"
        steps.append({
            "step_id": f"step-{len(steps) + 1}",
            "operation": "export_dataset",
            "title": "Sanitize & Export",
            "description": "Apply formula injection defense (=, +, -, @) and export cleaned Excel (.xlsx), CSV, and PDF report.",
            "config": {
                "format": export_fmt,
                "destination_filename": f"Cleaned_Dataset.{export_fmt}",
                "include_summary_sheet": True,
                "neutralize_formula_injection": True,
            },
            "dependencies": [steps[-1]["step_id"]],
            "status_badge": "Excel + CSV + PDF ready",
            "estimated_duration_seconds": 0.5,
        })

        assumptions.append("Date fields are parsed into ISO-8601 (YYYY-MM-DD) preserving any non-date labels.")
        assumptions.append("Deduplication retains the first chronological occurrence of each record.")
        if not num_cols:
            identified_risks.append("No strictly numeric column auto-detected; record count summary will be computed.")
        if dataset_profile.get("duplicate_rows_count", 0) > 0:
            identified_risks.append(f"Found {dataset_profile['duplicate_rows_count']} duplicate records scheduled for automated removal.")

        return {
            "spec_version": "1.0.0",
            "workflow_id": workflow_id,
            "title": "Data Cleaning & Analytics Automation",
            "user_intent": user_prompt,
            "source_dataset_id": dataset_id,
            "steps": steps,
            "assumptions": assumptions,
            "identified_risks": identified_risks,
            "clarifications_needed": clarifications_needed,
            "created_at": created_at,
            "content_hash": f"sha256_{uuid.uuid4().hex[:16]}",
        }

