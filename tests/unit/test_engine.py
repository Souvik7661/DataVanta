"""Unit tests for DataPilot Deterministic Engine.

Compatible with both standard library `unittest` (zero setup) and `pytest`.
"""

import unittest
import pandas as pd

from engine import (
    DatasetProfiler,
    TransformationRegistry,
    DatasetExporter,
    AIWorkflowPlanner,
    WorkflowExecutionRunner,
    WorkflowSpecification,
    WorkflowStep,
    OperationType,
)


class TestDataPilotEngine(unittest.TestCase):
    def test_profiler_detects_duplicates_and_missing_values(self):
        df = pd.DataFrame({
            "ID": ["A1", "A2", "A1", "A3"],
            "Name": ["Acme", "Globex", "Acme", None],
            "Amount": [100.0, 200.0, 100.0, 300.0],
        })
        profile = DatasetProfiler.profile(df, dataset_name="test.xlsx")
        self.assertEqual(profile["total_rows"], 4)
        self.assertEqual(profile["total_columns"], 3)
        self.assertEqual(profile["duplicate_rows_count"], 1)
        self.assertLess(profile["overall_quality_score"], 100.0)

    def test_remove_duplicates_deterministic(self):
        df = pd.DataFrame({
            "Invoice": ["INV-1", "INV-2", "INV-1", "INV-3"],
            "Customer": ["Alpha", "Beta", "Alpha", "Gamma"],
            "Total": [10, 20, 10, 30],
        })
        res_df, metrics = TransformationRegistry.remove_duplicates(df, {"key_columns": ["Invoice"]})
        self.assertEqual(len(res_df), 3)
        self.assertEqual(metrics["duplicate_rows_removed"], 1)
        self.assertEqual(list(res_df["Invoice"]), ["INV-1", "INV-2", "INV-3"])

    def test_trim_whitespace_and_category_normalization(self):
        df = pd.DataFrame({
            "Customer": ["  acme corp  ", "GLOBEX INC\t", " initech "],
        })
        res_df, _ = TransformationRegistry.trim_whitespace(df, {})
        res_df, _ = TransformationRegistry.normalize_categories(res_df, {"column": "Customer", "casing": "titlecase"})
        self.assertEqual(list(res_df["Customer"]), ["Acme Corp", "Globex Inc", "Initech"])

    def test_formula_injection_guard(self):
        df = pd.DataFrame({
            "Input": ["=SUM(A1:A10)", "@malicious", "+123", "normal text"],
        })
        safe_df = DatasetExporter.sanitize_for_formula_injection(df)
        self.assertTrue(safe_df["Input"].iloc[0].startswith("'="))
        self.assertTrue(safe_df["Input"].iloc[1].startswith("'@"))
        self.assertTrue(safe_df["Input"].iloc[2].startswith("'+"))
        self.assertEqual(safe_df["Input"].iloc[3], "normal text")

    def test_ai_planner_generates_valid_spec(self):
        df = pd.DataFrame({
            "Order ID": ["ORD-1", "ORD-2"],
            "Order Date": ["2024-01-01", "01/02/2024"],
            "Region": ["EMEA", "APAC"],
            "Sales Amount": [500, 1200],
        })
        profile = DatasetProfiler.profile(df)
        plan = AIWorkflowPlanner.plan("Clean sales report and calculate regional revenue", profile)

        self.assertIn("workflow_id", plan)
        self.assertIn("content_hash", plan)
        self.assertGreaterEqual(len(plan["steps"]), 4)

        # Validate with strongly typed Pydantic WorkflowSpecification
        spec = WorkflowSpecification(**plan)
        self.assertEqual(spec.spec_version, "1.0.0")
        self.assertTrue(spec.compute_content_hash().isalnum())

    def test_runner_executes_pipeline_end_to_end(self):
        df = pd.DataFrame({
            "Order ID": ["ORD-1", "ORD-2", "ORD-1"],
            "Order Date": ["2024-01-01", "01/02/2024", "2024-01-01"],
            "Customer Name": [" acme ", "globex", " acme "],
            "Region": ["North America", "EMEA", "North America"],
            "Sales Amount": [1000, 2500, 1000],
        })
        profile = DatasetProfiler.profile(df)
        plan = AIWorkflowPlanner.plan("Clean dataset and summarize revenue", profile)

        runner = WorkflowExecutionRunner()
        result = runner.execute(plan, df)

        self.assertEqual(result["status"], "succeeded")
        self.assertGreater(len(result["step_results"]), 0)
        self.assertGreater(len(result["artifacts"]), 0)
        self.assertEqual(result["final_row_count"], 2)


if __name__ == "__main__":
    unittest.main()
