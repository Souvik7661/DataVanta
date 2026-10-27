"""Unit tests for DataPilot Deterministic Engine."""

import pandas as pd
import pytest
from engine.profiling.profiler import DatasetProfiler
from engine.transformations.registry import TransformationRegistry
from engine.plugins.excel.exporter import DatasetExporter
from engine.ai.planner import AIWorkflowPlanner
from engine.execution.runner import WorkflowExecutionRunner
from packages.workflow_spec.workflow_schema import (
    WorkflowSpecification,
    WorkflowStep,
    OperationType,
)


def test_profiler_detects_duplicates_and_missing_values():
    df = pd.DataFrame({
        "ID": ["A1", "A2", "A1", "A3"],
        "Name": ["Acme", "Globex", "Acme", None],
        "Amount": [100.0, 200.0, 100.0, 300.0],
    })
    profile = DatasetProfiler.profile(df, dataset_name="test.xlsx")
    assert profile["total_rows"] == 4
    assert profile["total_columns"] == 3
    assert profile["duplicate_rows_count"] == 1
    assert profile["overall_quality_score"] < 100.0


def test_remove_duplicates_deterministic():
    df = pd.DataFrame({
        "Invoice": ["INV-1", "INV-2", "INV-1", "INV-3"],
        "Customer": ["Alpha", "Beta", "Alpha", "Gamma"],
        "Total": [10, 20, 10, 30],
    })
    res_df, metrics = TransformationRegistry.remove_duplicates(df, {"key_columns": ["Invoice"]})
    assert len(res_df) == 3
    assert metrics["duplicate_rows_removed"] == 1
    assert list(res_df["Invoice"]) == ["INV-1", "INV-2", "INV-3"]


def test_trim_whitespace_and_category_normalization():
    df = pd.DataFrame({
        "Customer": ["  acme corp  ", "GLOBEX INC\t", " initech "],
    })
    res_df, _ = TransformationRegistry.trim_whitespace(df, {})
    res_df, _ = TransformationRegistry.normalize_categories(res_df, {"column": "Customer", "casing": "titlecase"})
    assert list(res_df["Customer"]) == ["Acme Corp", "Globex Inc", "Initech"]


def test_formula_injection_guard():
    df = pd.DataFrame({
        "Input": ["=SUM(A1:A10)", "@malicious", "+123", "normal text"],
    })
    safe_df = DatasetExporter.sanitize_for_formula_injection(df)
    assert safe_df["Input"].iloc[0].startswith("'=")
    assert safe_df["Input"].iloc[1].startswith("'@")
    assert safe_df["Input"].iloc[2].startswith("'+")
    assert safe_df["Input"].iloc[3] == "normal text"


def test_ai_planner_synthesis_and_execution_runner():
    df = pd.DataFrame({
        "Order ID": ["ORD-1", "ORD-2", "ORD-1"],
        "Order Date": ["2024-03-01", "03/02/2024", "2024-03-01"],
        "Customer Name": ["  Acme ", "Beta corp", "  Acme "],
        "Region": ["North America", "EMEA", "North America"],
        "Sales Amount": [1000, 2000, 1000],
    })
    profile = DatasetProfiler.profile(df)
    plan = AIWorkflowPlanner.plan("Clean sales report and summarize by region", profile)

    assert plan["spec_version"] == "1.0.0"
    assert len(plan["steps"]) >= 4

    runner = WorkflowExecutionRunner()
    result = runner.execute(plan, df)

    assert result["status"] == "succeeded"
    assert len(result["artifacts"]) >= 2
    assert result["key_results"]["duplicate_rows_removed"] == 1
