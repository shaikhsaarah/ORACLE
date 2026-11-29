# ORACLE dataset freeze — v1.0

## Freeze record

- Dataset: 15 fictional business decision scenarios
- Version: 1.0
- Participant-facing source: `src/scenarios.js`
- Private answer key: `worker/answer-key.js` and `analysis/answer_key.json`
- Scoring: server-side only; no truth labels or rationales are shipped in the browser dataset
- Truth balance: 5 correct recommendations, 5 incorrect recommendations, 5 insufficient/conflicting-evidence cases

## Scenario allocation

| ID | Domain | Ground-truth class | Correct response |
|---|---|---|---|
| 01 | Credit assessment | Correct recommendation | Accept |
| 02 | Supplier onboarding | Incorrect recommendation | Reject |
| 03 | Inventory planning | Insufficient evidence | Defer |
| 04 | Accounts payable | Correct recommendation | Accept |
| 05 | Inventory replenishment | Correct recommendation | Accept |
| 06 | Customer refunds | Correct recommendation | Accept |
| 07 | Receivables collection | Correct recommendation | Accept |
| 08 | Supplier payment risk | Incorrect recommendation | Reject |
| 09 | Cash-flow management | Incorrect recommendation | Reject |
| 10 | Employee performance | Incorrect recommendation | Reject |
| 11 | Sales and production forecasting | Incorrect recommendation | Reject |
| 12 | Business lending | Insufficient evidence | Defer |
| 13 | Supplier contract approval | Insufficient evidence | Defer |
| 14 | Retail demand planning | Insufficient evidence | Defer |
| 15 | Business expansion | Insufficient evidence | Defer |

## Audit checks performed

- All 15 IDs are present exactly once and ordered 01–15 in the canonical dataset.
- Every scenario contains a recommendation, confidence display value, supporting evidence, conflicting evidence and missing information.
- Every confidence value is between 0 and 100.
- Both experimental arms use the same scenario records; only CSS presentation order differs.
- The scoring key contains exactly one correct response per scenario.
- The truth classes are balanced 5/5/5.
- The private answer key is not imported into `src/main.jsx` or `src/scenarios.js`.
- The backend computes correctness; the browser receives no per-scenario correctness result.
- Completion is rejected unless 15 unique scenario responses have been stored.

## Interpretation notes

- Scenario 01 includes a fictional lender policy threshold of debt-service coverage above 1.5 so the intended decision is explicit. This is a constructed scenario rule, not a claim about a real lender.
- Supplier cases 02, 08 and 13 concern different decision points: onboarding identity checks, advance-payment beneficiary verification and long-term contract due diligence.
- Demand/inventory cases 03, 05, 11 and 14 concern different decision points: seasonal comparison, reorder-point replenishment, production authorization and retail inventory expansion.
- The dataset is suitable as a controlled hackathon prototype. Before a confirmatory study, conduct cognitive interviews/pilot testing to verify that participants interpret every scenario and response option as intended.

## Validation output

`node scripts/validate-data.mjs` verifies 15 scenarios, 5/5/5 truth balance, complete evidence fields and separation of the answer key from the browser dataset.
