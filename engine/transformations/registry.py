"""DataPilot Deterministic Transformation Registry.

Pure, auditable transformation functions executing strictly over tabular datasets.
Each function returns a tuple of (result_dataframe, execution_metrics_dict).
Zero reliance on dynamic code execution (eval/exec).
"""

from __future__ import annotations

import re
import time
from typing import Any, Dict, List, Optional, Tuple
import pandas as pd


class TransformationRegistry:
    @staticmethod
    def trim_whitespace(df: pd.DataFrame, config: Dict[str, Any]) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """Trims leading/trailing whitespace and non-printable characters from string columns."""
        start_time = time.time()
        result_df = df.copy()
        target_cols = config.get("columns", [])
        if not target_cols:
            target_cols = [
                c for c in result_df.columns
                if pd.api.types.is_string_dtype(result_df[c]) or pd.api.types.is_object_dtype(result_df[c])
            ]

        cells_modified = 0
        for col in target_cols:
            if col in result_df.columns:
                original = result_df[col].astype(str)
                cleaned = original.str.strip()
                if config.get("strip_non_printable", True):
                    cleaned = cleaned.str.replace(r"[\x00-\x1F\x7F]", "", regex=True)
                # Count changed cells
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
        """Parses and normalizes dates deterministically into standard ISO-8601 YYYY-MM-DD."""
        start_time = time.time()
        result_df = df.copy()
        col = config.get("column")
        target_fmt = config.get("target_format", "%Y-%m-%d")

        parsed_count = 0
        if col and col in result_df.columns:
            # Parse using pandas to_datetime with errors='coerce'
            parsed_series = pd.to_datetime(result_df[col], errors="coerce")
            parsed_count = int(parsed_series.notna().sum())
            result_df[col] = parsed_series.dt.strftime(target_fmt)

        duration = time.time() - start_time
        return result_df, {
            "operation": "parse_date",
            "column": col,
            "parsed_dates_count": parsed_count,
            "duration_seconds": round(duration, 4),
            "output_rows": len(result_df),
        }

    @staticmethod
    def remove_duplicates(df: pd.DataFrame, config: Dict[str, Any]) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """Identifies and purges duplicate rows based on key columns or complete row comparison."""
        start_time = time.time()
        result_df = df.copy()
        key_cols = config.get("key_columns", [])
        subset = [c for c in key_cols if c in result_df.columns] if key_cols else None
        keep = config.get("keep", "first")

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
        """Executes safe grouping and metric aggregations."""
        start_time = time.time()
        group_cols = [c for c in config.get("group_by_columns", []) if c in df.columns]
        aggregations = config.get("aggregations", [])

        if not group_cols or not aggregations:
            return df.copy(), {"operation": "aggregate", "status": "skipped_no_valid_config"}

        agg_dict = {}
        rename_map = {}
        for spec in aggregations:
            col = spec.get("column")
            func = spec.get("func", "sum")
            target_name = spec.get("target_column_name")
            if col in df.columns:
                agg_dict[col] = func
                if target_name:
                    rename_map[col] = target_name

        grouped_df = df.groupby(group_cols, as_index=False).agg(agg_dict)
        if rename_map:
            grouped_df = grouped_df.rename(columns=rename_map)

        duration = time.time() - start_time
        return grouped_df, {
            "operation": "aggregate",
            "group_by": group_cols,
            "aggregations_applied": len(aggregations),
            "output_rows": len(grouped_df),
            "duration_seconds": round(duration, 4),
        }

    @staticmethod
    def validate_data(df: pd.DataFrame, config: Dict[str, Any]) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """Asserts validation rules over dataset and outputs compliance score."""
        start_time = time.time()
        rules = config.get("rules", [])
        rule_results = []
        all_passed = True

        for rule in rules:
            r_name = rule.get("rule_name", "rule")
            r_type = rule.get("rule_type")
            col = rule.get("column")
            severity = rule.get("severity", "warning")

            passed = True
            details = {}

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
