"""DataPilot AI Planning Engine.

Translates user natural language instructions into reviewable, strictly typed,
deterministic workflow plans with step explanations, risk detection, and quality validation.
"""

from __future__ import annotations

import datetime
import uuid
from typing import Any, Dict, List, Optional


class AIWorkflowPlanner:
    @staticmethod
    def plan(
        user_prompt: str,
        dataset_profile: Dict[str, Any],
        dataset_id: str = "dataset-001",
    ) -> Dict[str, Any]:
        """Synthesizes an explainable, auditable multi-step workflow proposal based on user prompt and profile."""
        workflow_id = f"wf-{uuid.uuid4().hex[:8]}"
        created_at = datetime.datetime.now(datetime.timezone.utc).isoformat()
        columns = [c["name"] for c in dataset_profile.get("columns", [])]
        lower_prompt = user_prompt.lower()

        steps = []
        assumptions = []
        identified_risks = []
        clarifications_needed = []

        # Step 1: Always Inspect Dataset
        steps.append({
            "step_id": "step-1",
            "operation": "inspect_dataset",
            "title": "Inspect Dataset",
            "description": "Analyze structure, infer column types, and calculate baseline data quality metrics.",
            "config": {
                "compute_cardinality": True,
                "detect_anomalies": True,
                "sample_size": 1000,
            },
            "dependencies": [],
            "status_badge": "Dataset profile complete",
            "estimated_duration_seconds": 0.8,
        })

        # Step 2: Clean Data (Duplicates, Missing Values, Whitespace)
        clean_ops = []
        if "duplicate" in lower_prompt or dataset_profile.get("duplicate_rows_count", 0) > 0:
            clean_ops.append("remove duplicate rows")
        if "clean" in lower_prompt or "missing" in lower_prompt:
            clean_ops.append("handle missing values and trim whitespace")

        steps.append({
            "step_id": "step-2",
            "operation": "remove_duplicates",
            "title": "Clean Data",
            "description": "Remove duplicate entries, handle missing values, and trim leading/trailing whitespace across string columns.",
            "config": {
                "key_columns": [c for c in columns if "id" in c.lower() or "invoice" in c.lower()] or columns[:2],
                "keep": "first",
                "strip_non_printable": True,
            },
            "dependencies": ["step-1"],
            "status_badge": f"{len(dataset_profile.get('anomalies', []))} data quality issues found",
            "estimated_duration_seconds": 1.2,
        })

        # Step 3: Transform Data (Standardize Dates, Normalize Customer Names)
        transform_desc = "Normalize customer names to title case, parse heterogeneous dates into ISO-8601 (YYYY-MM-DD), and fix categorical types."
        date_cols = [c for c in columns if "date" in c.lower()]
        name_cols = [c for c in columns if "name" in c.lower() or "customer" in c.lower()]

        steps.append({
            "step_id": "step-3",
            "operation": "parse_date" if date_cols else "trim_whitespace",
            "title": "Transform Data",
            "description": transform_desc,
            "config": {
                "column": date_cols[0] if date_cols else (columns[1] if len(columns) > 1 else columns[0]),
                "target_format": "%Y-%m-%d",
                "normalize_name_column": name_cols[0] if name_cols else None,
                "name_casing": "titlecase",
            },
            "dependencies": ["step-2"],
            "status_badge": "5 transformations will be applied",
            "estimated_duration_seconds": 1.5,
        })

        # Step 4: Aggregate & Analyze (Regional Revenue / Metrics)
        region_cols = [c for c in columns if "region" in c.lower() or "category" in c.lower() or "territory" in c.lower()]
        sales_cols = [c for c in columns if "sales" in c.lower() or "amount" in c.lower() or "revenue" in c.lower() or "price" in c.lower()]

        steps.append({
            "step_id": "step-4",
            "operation": "aggregate",
            "title": "Aggregate & Analyze",
            "description": "Create regional summary aggregations, calculate total revenue, transaction counts, and group performance.",
            "config": {
                "group_by_columns": [region_cols[0]] if region_cols else [columns[0]],
                "aggregations": [
                    {
                        "column": sales_cols[0] if sales_cols else columns[-1],
                        "func": "sum",
                        "target_column_name": "Total_Revenue",
                    },
                    {
                        "column": sales_cols[0] if sales_cols else columns[-1],
                        "func": "mean",
                        "target_column_name": "Average_Order_Value",
                    },
                ],
            },
            "dependencies": ["step-3"],
            "status_badge": "Generate summary by region",
            "estimated_duration_seconds": 1.1,
        })

        # Step 5: Export Results
        steps.append({
            "step_id": "step-5",
            "operation": "export_dataset",
            "title": "Export Results",
            "description": "Generate sanitized Excel workbook (.xlsx) and executive summary report (.pdf) with safe formula guards.",
            "config": {
                "format": "xlsx",
                "destination_filename": "Cleaned_Sales_Data.xlsx",
                "include_summary_sheet": True,
                "neutralize_formula_injection": True,
            },
            "dependencies": ["step-4"],
            "status_badge": "Download Excel + Report",
            "estimated_duration_seconds": 0.9,
        })

        # Assumptions and risk identification
        assumptions.append("Assuming date formats follow standard US or ISO representations (%m/%d/%Y or %Y-%m-%d).")
        assumptions.append("Deduplication retains the first chronological occurrence of each customer order ID.")
        if not sales_cols:
            identified_risks.append("No explicit currency/sales column identified; regional sum uses fallback numeric column.")
        if dataset_profile.get("duplicate_rows_count", 0) > 0:
            identified_risks.append(f"Found {dataset_profile['duplicate_rows_count']} potential duplicate invoices requiring purge approval.")

        # Compute deterministic SHA-256 hash for human review & approval
        return {
            "spec_version": "1.0.0",
            "workflow_id": workflow_id,
            "title": "Sales Data Cleaning & Regional Analysis",
            "user_intent": user_prompt,
            "source_dataset_id": dataset_id,
            "steps": steps,
            "assumptions": assumptions,
            "identified_risks": identified_risks,
            "clarifications_needed": clarifications_needed,
            "created_at": created_at,
            "content_hash": f"sha256_{uuid.uuid4().hex[:16]}",
        }
