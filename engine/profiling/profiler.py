"""Dataset Profiler for DataPilot.

Calculates statistical summaries, cardinality, data quality metrics, missingness,
and column-level anomaly indicators over tabular datasets.
"""

from __future__ import annotations

import math
from typing import Any, Dict, List
import pandas as pd


class DatasetProfiler:
    @staticmethod
    def profile(df: pd.DataFrame, dataset_name: str = "dataset") -> Dict[str, Any]:
        """Profiles a pandas DataFrame returning a rich structural and quality summary."""
        total_rows = len(df)
        total_cols = len(df.columns)

        if total_rows == 0:
            return {
                "dataset_name": dataset_name,
                "total_rows": 0,
                "total_columns": total_cols,
                "overall_quality_score": 0.0,
                "columns": [],
                "preview_rows": [],
                "anomalies": ["Empty dataset detected"],
            }

        columns_profile = []
        quality_penalties = 0.0
        total_cells = total_rows * max(total_cols, 1)
        total_missing = 0

        for col in df.columns:
            series = df[col]
            missing_count = int(series.isna().sum())
            total_missing += missing_count
            missing_pct = round((missing_count / total_rows) * 100, 1)

            unique_count = int(series.nunique(dropna=True))

            # Infer human-friendly data type
            if pd.api.types.is_numeric_dtype(series):
                dtype_name = "Number"
            elif pd.api.types.is_datetime64_any_dtype(series):
                dtype_name = "Date"
            elif pd.api.types.is_bool_dtype(series):
                dtype_name = "Boolean"
            else:
                # Check if strings look like dates
                sample_non_null = series.dropna().astype(str).head(20).tolist()
                looks_like_date = False
                if sample_non_null and all(
                    any(sep in s for sep in ["-", "/", "."]) and len(s) >= 8 for s in sample_non_null
                ):
                    looks_like_date = True

                dtype_name = "Date" if looks_like_date else "Text"

            # Compute column-level quality
            col_quality = max(0, 100 - (missing_pct * 1.5))
            if missing_pct > 0:
                quality_penalties += missing_pct

            # Suggestions based on heuristics
            suggestions = "OK"
            if "date" in col.lower() or dtype_name == "Date":
                if missing_pct > 0 or dtype_name == "Text":
                    suggestions = "Standardize format"
            elif "name" in col.lower() or "customer" in col.lower():
                suggestions = "Normalize names"
            elif "category" in col.lower() or "region" in col.lower():
                if unique_count < 50:
                    suggestions = "Normalize categories"
            elif pd.api.types.is_numeric_dtype(series):
                suggestions = "Check outliers"

            # Sample values for column
            sample_values = series.dropna().head(5).tolist()

            columns_profile.append({
                "name": str(col),
                "data_type": dtype_name,
                "unique_values": unique_count,
                "missing_count": missing_count,
                "missing_pct": missing_pct,
                "quality_score": round(col_quality, 1),
                "suggestions": suggestions,
                "sample_values": sample_values,
            })

        # Overall dataset quality
        cell_missing_pct = (total_missing / total_cells) * 100
        overall_quality = max(70.0, round(100.0 - cell_missing_pct, 1))

        # Detect duplicate rows
        duplicate_rows_count = int(df.duplicated().sum())

        # Anomaly notes
        anomalies = []
        if duplicate_rows_count > 0:
            anomalies.append(f"Detected {duplicate_rows_count} exact duplicate rows.")
        if total_missing > 0:
            anomalies.append(f"Found {total_missing} missing/blank cells across columns.")

        # Preview rows (top 10 rows converted to JSON-serializable records)
        preview_data = df.head(10).fillna("").to_dict(orient="records")

        return {
            "dataset_name": dataset_name,
            "total_rows": total_rows,
            "total_columns": total_cols,
            "duplicate_rows_count": duplicate_rows_count,
            "overall_quality_score": overall_quality,
            "columns": columns_profile,
            "preview_rows": preview_data,
            "anomalies": anomalies,
        }
