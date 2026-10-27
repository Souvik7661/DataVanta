# DataPilot Quality Engineering & Testing Strategy

## 1. Test Pyramid & Thresholds

| Test Level | Scope | Tools | Execution Frequency |
|---|---|---|---|
| **Unit Tests** | Deterministic transformations, formula guards, date parsers, schema validators | `pytest`, `pandas`, `pydantic` | Every commit / PR |
| **Integration Tests** | FastAPI endpoints, profiling endpoints, approval hash generation | `pytest`, `httpx`, `TestClient` | Pre-merge CI |
| **Security Tests** | Formula injection, path traversal, tenant boundary enforcement | Custom security fixtures | Nightly / Release candidate |
| **Frontend UI Tests** | Component rendering, state transitions across 9 screens | `vitest`, `playwright` | PR / Release |

---

## 2. Deterministic Testing Assertions
- `test_profiler_detects_duplicates_and_missing_values`: Verifies accurate missingness percentages and duplicate identification.
- `test_remove_duplicates_deterministic`: Asserts idempotent deduplication based on key columns.
- `test_trim_whitespace_and_category_normalization`: Verifies string cleaning and title casing.
- `test_formula_injection_guard`: Verifies neutralization of `=`, `+`, `-`, and `@` prefixes.
- `test_ai_planner_synthesis_and_execution_runner`: Validates complete plan synthesis and DAG execution.
