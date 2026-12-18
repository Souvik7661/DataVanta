"""DataPilot Deterministic Transformation Registry.

Pure, auditable transformation functions executing strictly over tabular datasets.
Each function returns a tuple of (result_dataframe, execution_metrics_dict).
Zero dynamic eval/exec for maximum enterprise security and determinism.
"""

from __future__ import annotations

import time
from typing import Any, Dict, List, Optional, Tuple
import pandas as pd


class TransformationRegistry:
    @staticmethod
    def trim_whitespace(df: pd.DataFrame, config: Optional[Dict[str, Any]] = None) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """Trims leading/trailing whitespace and non-printable characters from string columns."""
        cfg = config or {}
        start_time = time.time()
        result_df = df.copy()
        target_cols = cfg.get("columns", [])
        if not target_cols:
            target_cols = [
                c for c in result_df.columns
                if pd.api.types.is_string_dtype(result_df[c]) or pd.api.types.is_object_dtype(result_df[c])
            ]

        cells_modified = 0
        strip_non_printable = cfg.get("strip_non_printable", True)
        for col in target_cols:
            if col in result_df.columns:
                original = result_df[col].astype(str)
                cleaned = original.str.strip()
                if strip_non_printable:
                    cleaned = cleaned.str.replace(r"[\x00-\x1F\x7F]", "", regex=True)
                mask = (original != cleaned) & (~result_df[col].isna())
                cells_modified += int(mask.sum())
                result_df[col] = cleaned.where(~result_df[col].isna(), None)

        duration = time.time() - start_time
        return result_df, {
            "operation": "trim_whitespace",
            "columns_processed": target_cols,
            "cells_modified": cells_modified,
            "duration_seconds": round(duration, 4),
            "output_rows": len(result_df),
        }

    @staticmethod
    def normalize_categories(df: pd.DataFrame, config: Dict[str, Any]) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """Standardizes category casing and canonical naming mappings."""
        start_time = time.time()
        result_df = df.copy()
        col = config.get("column")
        casing = config.get("casing", "titlecase")
        mapping = config.get("mapping", {})

        if col and col in result_df.columns:
            s = result_df[col].astype(str)
            if casing == "titlecase":
                s = s.str.title()
            elif casing == "lowercase":
                s = s.str.lower()
            elif casing == "uppercase":
                s = s.str.upper()

            if mapping:
                s = s.replace(mapping)

            result_df[col] = s.where(~result_df[col].isna(), None)

        duration = time.time() - start_time
        return result_df, {
            "operation": "normalize_categories",
            "column": col,
            "casing_applied": casing,
            "duration_seconds": round(duration, 4),
            "output_rows": len(result_df),
        }

    @staticmethod
    def parse_date(df: pd.DataFrame, config: Dict[str, Any]) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """Parses and normalizes dates deterministically into standard ISO-8601 (YYYY-MM-DD)."""
        start_time = time.time()
        result_df = df.copy()
        col = config.get("column")
        target_fmt = config.get("target_format", "%Y-%m-%d")

        parsed_count = 0
        if col and col in result_df.columns:
            parsed_series = pd.to_datetime(result_df[col], errors="coerce")
            parsed_count = int(parsed_series.notna().sum())
            if parsed_count > 0:
                formatted = parsed_series.dt.strftime(target_fmt)
                result_df[col] = formatted.where(parsed_series.notna(), result_df[col])

        duration = time.time() - start_time
        return result_df, {
            "operation": "parse_date",
            "column": col,
            "parsed_dates_count": parsed_count,
            "duration_seconds": round(duration, 4),
            "output_rows": len(result_df),
        }

    @staticmethod
    def remove_duplicates(df: pd.DataFrame, config: Optional[Dict[str, Any]] = None) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """Identifies and purges duplicate rows based on key columns or all columns."""
        cfg = config or {}
        start_time = time.time()
        result_df = df.copy()
        key_cols = cfg.get("key_columns", [])
        subset = [c for c in key_cols if c in result_df.columns] if key_cols else None
        keep = cfg.get("keep", "first")

        initial_count = len(result_df)
        result_df = result_df.drop_duplicates(subset=subset, keep=keep)
        removed_count = initial_count - len(result_df)

        duration = time.time() - start_time
        return result_df, {
            "operation": "remove_duplicates",
            "key_columns_used": subset or "ALL",
            "initial_rows": initial_count,
            "duplicate_rows_removed": removed_count,
            "duration_seconds": round(duration, 4),
            "output_rows": len(result_df),
        }

    @staticmethod
    def aggregate(df: pd.DataFrame, config: Dict[str, Any]) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """Executes safe grouping and metric aggregations with currency/numeric coercion."""
        start_time = time.time()
        working_df = df.copy()
        group_cols = [c for c in config.get("group_by_columns", []) if c in working_df.columns]
        aggregations = config.get("aggregations", [])

        if not group_cols or not aggregations:
            return working_df, {"operation": "aggregate", "status": "skipped_no_valid_config"}

        agg_specs: Dict[str, List[Tuple[str, str]]] = {}
        for spec in aggregations:
            col = spec.get("column")
            func = spec.get("func", "sum")
            target_name = spec.get("target_column_name") or f"{col}_{func}"
            if col in working_df.columns:
                if func in ("sum", "mean", "min", "max", "median") and not pd.api.types.is_numeric_dtype(working_df[col]):
                    working_df[col] = pd.to_numeric(
                        working_df[col].astype(str).str.replace(r"[₹$,€£%\s]", "", regex=True),
                        errors="coerce",
                    )
                agg_specs.setdefault(col, []).append((target_name, func))

        if not agg_specs:
            return working_df, {"operation": "aggregate", "status": "skipped_no_valid_columns"}

        named_aggs: Dict[str, Tuple[str, str]] = {}
        for col, pairs in agg_specs.items():
            for target_name, func in pairs:
                named_aggs[target_name] = (col, func)

        grouped_df = working_df.groupby(group_cols, as_index=False).agg(**named_aggs)
        for col_name in grouped_df.select_dtypes(include=["float", "float64"]).columns:
            grouped_df[col_name] = grouped_df[col_name].round(2)

        duration = time.time() - start_time
        return grouped_df, {
            "operation": "aggregate",
            "group_by": group_cols,
            "aggregations_applied": len(named_aggs),
            "output_rows": len(grouped_df),
            "duration_seconds": round(duration, 4),
        }

    @staticmethod
    def validate_data(df: pd.DataFrame, config: Dict[str, Any]) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """Asserts validation rules over dataset and outputs compliance scorecard."""
        start_time = time.time()
        rules = config.get("rules", [])
        rule_results: List[Dict[str, Any]] = []
        all_passed = True

        for rule in rules:
            r_name = rule.get("rule_name", "rule")
            r_type = rule.get("rule_type")
            col = rule.get("column")
            severity = rule.get("severity", "warning")

            passed = True
            details: Dict[str, Any] = {}

            if r_type == "non_null" and col in df.columns:
                null_count = int(df[col].isna().sum())
                passed = null_count == 0
                details = {"null_count": null_count}
            elif r_type == "unique" and col in df.columns:
                dup_count = int(df[col].duplicated().sum())
                passed = dup_count == 0
                details = {"duplicate_count": dup_count}
            elif r_type == "row_count_minimum":
                min_rows = rule.get("parameters", {}).get("min_rows", 1)
                passed = len(df) >= min_rows
                details = {"actual_rows": len(df), "min_required": min_rows}

            if not passed:
                all_passed = False

            rule_results.append({
                "rule_name": r_name,
                "rule_type": r_type,
                "passed": passed,
                "severity": severity,
                "details": details,
            })

        duration = time.time() - start_time
        return df, {
            "operation": "validate_data",
            "all_rules_passed": all_passed,
            "rule_results": rule_results,
            "duration_seconds": round(duration, 4),
        }

