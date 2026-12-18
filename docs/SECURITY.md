# DataVanta Enterprise Security & Compliance Specification

**Frameworks:** STRIDE Threat Model, OWASP Top 10 for LLM Applications, SOC 2 Type II Controls  
**Classification:** Enterprise Security Baseline  

---

## 1. Zero Untrusted Code Execution Architecture

Traditional data platforms frequently rely on dynamic Python code generation (`eval()`, `exec()`, or runtime notebooks) to execute AI instructions. This introduces catastrophic security vulnerabilities, including remote code execution (RCE), container escapes, and data exfiltration.

DataVanta completely eliminates this attack vector:

1. **Pure Fixed Handlers:** All data transformations execute through fixed, deterministic Python functions in `engine/transformations.py`.
2. **Schema-Constrained Actions:** The AI planning engine can only select from a predefined enum of valid operations (`inspect_dataset`, `remove_duplicates`, `parse_date`, `normalize_categories`, `aggregate`, `validate_data`, `export_dataset`).
3. **No Dynamic Eval:** There is **zero** evaluation of arbitrary Python strings anywhere in the engine or worker processes.

---

## 2. Cryptographic Approval Gate (SHA-256 Content Binding)

To ensure that human reviewers maintain absolute authority over automated modifications:

1. When a workflow plan is synthesized by the AI, the engine computes a canonical, deterministic JSON string of all step parameters:
   $$\text{ContentHash} = \text{SHA-256}(\text{canonical\_json}(\text{WorkflowSpecification}))$$
2. The user reviews the step details, parameters, risk factors, and data impact.
3. Upon approval, the `ContentHash` is cryptographically signed and stored in the immutable approval record.
4. When the execution worker starts, it recalculates the content hash of the input spec. If even a single parameter, column name, or threshold was altered, the hash mismatch immediately aborts execution before touching any customer data.

---

## 3. Spreadsheet Formula Injection Defense (CSV / Excel Injection)

When opening exported CSV or Excel spreadsheets in Microsoft Excel, Google Sheets, or LibreOffice, cells starting with formula triggers (`=`, `+`, `-`, `@`, `\t`, `\r`) can execute malicious DDE macros, launch local binaries, or exfiltrate data via outbound web queries.

DataVanta embeds automated formula sanitization in `engine/exporter.py`:
- Every string and categorical cell is scanned prior to export.
- Any value starting with `=`, `+`, `-`, `@`, or control whitespace is prefixed with a single quotation mark (`'`).
- Spreadsheet applications render the text harmlessly without executing formulas, neutralising formula injection entirely.

---

## 4. STRIDE Threat Model & Mitigations

| Threat Category | Potential Attack Vector | DataVanta Mitigation Strategy |
|---|---|---|
| **Spoofing** | Forging JWT tokens or cross-tenant session hijacking. | Cryptographically signed RS256 JWT tokens, strict workspace membership verification on every API route. |
| **Tampering** | Altering workflow parameters after human approval. | Cryptographic hash binding (`SHA-256(canonical_json(workflow_spec))`). Any tampering invalidates the approval ID. |
| **Repudiation** | User claims they did not initiate or approve an operation. | Append-only audit log recording actor UUID, timestamp, IP address, pre/post state hash, and approval signature. |
| **Information Disclosure** | Cross-tenant data leakage via file downloads or shared queries. | Row-level tenant filtering (`WHERE workspace_id = :id`), presigned short-lived download tokens, isolated memory per job. |
| **Denial of Service** | Decompression memory spikes, gigantic CSV uploads, zip bombs. | Enforced 100 MB upload cap, stream-based byte counters, decompression ratio guards (max 10:1), per-process memory limits. |
| **Elevation of Privilege** | User in `viewer` role attempting to trigger or approve data mutations. | Role-Based Access Control (RBAC) enforced on every mutating route (`Owner`, `Admin`, `Editor`, `Viewer`). |

---

## 5. Enterprise Data Privacy & Compliance

- **Data Minimization:** Raw dataset records are never transmitted to external LLM providers. Only schema summaries (column headers, data types, missingness ratios, sample statistics) are provided to the planning context.
- **Air-Gapped & VPC Deployment Ready:** The entire architecture can be deployed inside a customer's private cloud VPC, AWS GovCloud, or on-premises environment with zero outbound external dependencies.
- **Data Retention & Encryption:** Data at rest is encrypted via AES-256; data in transit is protected using TLS 1.3.

