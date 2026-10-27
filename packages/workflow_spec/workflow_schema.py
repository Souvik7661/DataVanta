"""DataPilot Canonical Workflow Specification.

Defines the strongly typed, versioned, validated schema for all automated data workflows.
Any workflow proposed by an AI planning agent must conform to this schema and pass
strict policy validation before human review and execution.
"""

from __future__ import annotations

import hashlib
import json
from enum import Enum
from typing import Any, Dict, List, Literal, Optional, Union
from pydantic import BaseModel, Field, ConfigDict, field_validator


class OperationType(str, Enum):
    INSPECT_DATASET = "inspect_dataset"
    TRIM_WHITESPACE = "trim_whitespace"
    NORMALIZE_CATEGORIES = "normalize_categories"
    DETECT_MISSING_VALUES = "detect_missing_values"
    PARSE_DATE = "parse_date"
    NORMALIZE_TYPES = "normalize_types"
    DETECT_DUPLICATES = "detect_duplicates"
    REMOVE_DUPLICATES = "remove_duplicates"
    JOIN_DATASETS = "join_datasets"
    AGGREGATE = "aggregate"
    VALIDATE_DATA = "validate_data"
    EXPORT_DATASET = "export_dataset"


class BaseStepConfig(BaseModel):
    model_config = ConfigDict(extra="forbid")


class InspectDatasetConfig(BaseStepConfig):
    compute_cardinality: bool = True
    detect_anomalies: bool = True
    sample_size: int = Field(default=1000, ge=10, le=50000)


class TrimWhitespaceConfig(BaseStepConfig):
    columns: List[str] = Field(default_factory=list, description="Columns to trim. Empty applies to all string columns.")
    strip_non_printable: bool = True


class NormalizeCategoriesConfig(BaseStepConfig):
    column: str
    mapping: Optional[Dict[str, str]] = None
    casing: Literal["lowercase", "uppercase", "titlecase", "unchanged"] = "titlecase"
    strip_accents: bool = True


class DetectMissingValuesConfig(BaseStepConfig):
    columns: List[str] = Field(default_factory=list)
    missing_value_indicators: List[str] = Field(default_factory=lambda: ["NA", "N/A", "null", "none", "-", ""])
    action: Literal["flag_only", "drop_rows", "impute_constant", "impute_median"] = "flag_only"
    impute_value: Optional[Union[str, int, float]] = None


class ParseDateConfig(BaseStepConfig):
    column: str
    target_format: str = "%Y-%m-%d"
    source_formats: Optional[List[str]] = Field(default_factory=lambda: ["%Y-%m-%d", "%m/%d/%Y", "%d/%m/%Y", "%Y/%m/%d"])
    on_error: Literal["coerce_nat", "fail", "keep_original"] = "coerce_nat"


class NormalizeTypesConfig(BaseStepConfig):
    column_type_map: Dict[str, Literal["string", "integer", "float", "boolean", "date"]]
    preserve_leading_zeros: bool = True


class DetectDuplicatesConfig(BaseStepConfig):
    key_columns: List[str] = Field(min_length=1, description="Primary keys or composite keys to evaluate")
    case_sensitive: bool = False


class RemoveDuplicatesConfig(BaseStepConfig):
    key_columns: List[str] = Field(min_length=1)
    keep: Literal["first", "last"] = "first"


class JoinDatasetsConfig(BaseStepConfig):
    secondary_dataset_id: str
    join_type: Literal["inner", "left", "right", "outer"] = "left"
    left_on: List[str]
    right_on: List[str]


class AggregationSpec(BaseModel):
    column: str
    func: Literal["sum", "mean", "min", "max", "count", "nunique"]
    target_column_name: Optional[str] = None


class AggregateConfig(BaseStepConfig):
    group_by_columns: List[str]
    aggregations: List[AggregationSpec] = Field(min_length=1)


class ValidationRule(BaseModel):
    rule_name: str
    rule_type: Literal["non_null", "unique", "regex_match", "numeric_range", "row_count_minimum"]
    column: Optional[str] = None
    parameters: Dict[str, Any] = Field(default_factory=dict)
    severity: Literal["warning", "critical_error"] = "warning"


class ValidateDataConfig(BaseStepConfig):
    rules: List[ValidationRule] = Field(min_length=1)
    fail_on_critical: bool = True


class ExportDatasetConfig(BaseStepConfig):
    format: Literal["xlsx", "csv", "json"] = "xlsx"
    destination_filename: str
    include_summary_sheet: bool = True
    neutralize_formula_injection: bool = True


StepConfigUnion = Union[
    InspectDatasetConfig,
    TrimWhitespaceConfig,
    NormalizeCategoriesConfig,
    DetectMissingValuesConfig,
    ParseDateConfig,
    NormalizeTypesConfig,
    DetectDuplicatesConfig,
    RemoveDuplicatesConfig,
    JoinDatasetsConfig,
    AggregateConfig,
    ValidateDataConfig,
    ExportDatasetConfig,
]


class WorkflowStep(BaseModel):
    step_id: str = Field(description="Unique identifier within this workflow (e.g., step-1)")
    operation: OperationType
    title: str = Field(description="Short human-readable label")
    description: str = Field(description="Explanation of what this step does and why")
    config: Dict[str, Any] = Field(default_factory=dict, description="Typed parameters for the operation")
    dependencies: List[str] = Field(default_factory=list, description="IDs of preceding steps that must complete")
    estimated_duration_seconds: float = 1.0


class WorkflowSpecification(BaseModel):
    spec_version: str = "1.0.0"
    workflow_id: str
    title: str
    user_intent: str
    source_dataset_id: str
    steps: List[WorkflowStep] = Field(min_length=1)
    assumptions: List[str] = Field(default_factory=list)
    identified_risks: List[str] = Field(default_factory=list)
    clarifications_needed: List[str] = Field(default_factory=list)
    created_at: str

    def canonical_json(self) -> str:
        """Returns deterministic, sorted JSON representation for content hashing."""
        data = self.model_dump(mode="json")
        return json.dumps(data, sort_keys=True, separators=(",", ":"))

    def compute_content_hash(self) -> str:
        """Computes cryptographic SHA-256 digest of the workflow definition."""
        return hashlib.sha256(self.canonical_json().encode("utf-8")).hexdigest()
