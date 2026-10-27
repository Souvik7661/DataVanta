# DataPilot Threat Model & Security Specification
**Framework:** STRIDE Model & OWASP Top 10 for LLM Applications  
**Status:** Approved Security Baseline

---

## 1. STRIDE Threat Analysis

| Threat Category | Potential Attack Vector | DataPilot Mitigation Strategy |
|---|---|---|
| **Spoofing** | Forging JWT tokens or cross-tenant session hijacking. | Cryptographically signed RS256/EdDSA JWTs, short TTLs (15 min), HTTP-only cookies, strict workspace membership checks on every RPC. |
| **Tampering** | Altering workflow parameters after human approval. | Cryptographic hash binding (`SHA-256(canonical_json(workflow_spec))`). Any tampering invalidates the approval ID and rejects job enqueueing. |
| **Repudiation** | User claims they did not initiate or approve an operation. | Append-only `audit_events` table recording actor UUID, IP address, timestamp, pre/post state hash, and approval signature. |
| **Information Disclosure** | Cross-tenant data leakage via file downloads or shared queries. | Row-level tenant filtering (`WHERE workspace_id = :id`), presigned S3 URLs valid for maximum 5 minutes, ephemeral worker containers. |
| **Denial of Service** | ZIP bombs, nested formulas, decompression memory spikes, gigantic CSV uploads. | Enforced 100 MB upload cap, stream-based byte counters, decompression ratio guards (max 10:1 ratio), memory ceilings per worker container. |
| **Elevation of Privilege** | User in `viewer` role attempting to trigger or approve data mutations. | Explicit RBAC policy check on every mutating route. Viewers can only read profiles and download permitted reports. |

---

## 2. LLM-Specific Threat Mitigations (OWASP Top 10 for LLM)

1. **LLM01: Prompt Injection:**
   - Raw dataset content is **never** interpolated directly into system execution prompts without sanitation.
   - Only aggregated schema profiles (column names, inferred types, missingness ratios, sample statistics) are provided to the planning context.
   - Planner returns structured JSON adhering strictly to Pydantic models. Unrecognized operations are rejected by parser.
2. **LLM02: Insecure Output Handling:**
   - No `eval()`, `exec()`, or subshell execution of LLM output.
   - Transformations are dispatched via fixed Python handler functions in `engine/transformations/`.
3. **LLM06: Sensitive Information Disclosure:**
   - Data minimizer strips PII/sensitive tokens before sending schema summaries to external AI providers.
   - Enterprise deployments can configure private self-hosted or VPC-peered LLM endpoints.
4. **Spreadsheet Formula Injection (CSV/Excel Injection):**
   - Output export sanitizer prefixes any cell value starting with `=`, `+`, `-`, `@`, `\t`, or `\r` with a single apostrophe `'` to neutralize formula execution in Microsoft Excel and Google Sheets.
