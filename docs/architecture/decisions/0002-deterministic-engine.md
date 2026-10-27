# ADR 0002: Zero-Trust AI Planning & Deterministic Transformation Registry
**Status:** Accepted  
**Date:** 2026-10-27  
**Decision Maker:** Principal Software Architect & AI Systems Engineer

## Context
AI-powered code generation often relies on generating raw Python/Pandas scripts or dynamic SQL queries and executing them using `eval()` or unconfined runtimes. In enterprise environments, this introduces catastrophic security and operational liabilities:
- Arbitrary Code Execution (ACE) and remote code exploits.
- Formula injection in spreadsheets.
- Non-deterministic outputs, subtle floating-point discrepancies, hallucinated columns, and silent data corruption.
- Lack of reproducible step-level audit trails.

## Decision
1. **AI Output as Untrusted Specification:**
   - The AI planner does NOT output executable code.
   - The AI planner outputs a strictly validated JSON structure conforming to the `WorkflowSpecification` schema.
   - The plan can only reference registered, audited, deterministic operations:
     `inspect_dataset`, `trim_whitespace`, `normalize_categories`, `detect_missing_values`, `parse_date`, `normalize_types`, `detect_duplicates`, `remove_duplicates`, `aggregate`, `validate_data`, `export_dataset`.
2. **Cryptographic Human Approval Gate:**
   - A generated workflow cannot execute automatically.
   - The user must review step definitions and parameters.
   - Approval generates an immutable `workflow_version` bound to a SHA-256 hash of the workflow parameters. Any parameter tampering immediately invalidates the approval token.
3. **Pure Execution Engine:**
   - Transformations are written in standard Python with Pandas/PyArrow/OpenPyXL.
   - Transformations take immutable input frames and return verified output frames with row count logs, schema diffs, and execution times.

## Consequences
- 100% elimination of Prompt Injection leading to Arbitrary Code Execution.
- Total reproducibility: running the same workflow version on the same file hash produces bit-for-bit identical outputs.
- Comprehensive auditability for regulatory and compliance regimes.
