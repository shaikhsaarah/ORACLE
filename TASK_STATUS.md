# ORACLE implementation status — 25 November 2026

## Completed in the local project package

- Dataset v1.0: 15 fictional scenarios, truth classes balanced 5/5/5.
- Participant-facing scenario file separated from the private scoring key.
- React/Vite participant interface with confidence-first and evidence-first layouts.
- Stable pseudonymous participant ID, stable group assignment, randomized scenario order, consent acknowledgement, Accept/Reject/Defer choices, local recovery, and no correctness feedback.
- Cloudflare Worker + D1 schema for session/response storage, server-side scoring, completion validation and token-protected CSV export.
- Analysis script for participant-level accuracy, bootstrap interval and permutation test.
- Automated dataset and Worker API tests.
- Corrected secondary-outcome definition: an incorrect rejection means rejecting an AI recommendation when the recommendation is actually correct; rejecting in an insufficient-evidence scenario is a wrong answer but is not counted as that secondary outcome.
- Added a one-shot local guard to avoid duplicate Flagsmith conversion events if completion is retried. D1 remains the authoritative dataset.

## Verified locally

- `node scripts/validate-data.mjs` passes.
- `node scripts/test-worker.mjs` passes, including an insufficient-evidence rejection edge case.
- `analysis/analyze.py` passes Python bytecode compilation.
- `src/main.jsx` passes TypeScript's JSX parser/transpilation syntax check.

## Not yet verified / external blockers

- Production Vite build: dependencies are not installed. `npm install` failed with `EAI_AGAIN` resolving `registry.npmjs.org` in this execution environment. A real `npm run build` remains required.
- Live Flagsmith project, environment, warehouse, multivariate flag, metric, experiment and event receipt: not connected/verified from this session.
- Cloudflare D1 database creation, Worker secret, deployment and remote API checks: not performed; authenticated Cloudflare access is not available here.
- Frontend hosting and deployed end-to-end check: not performed.
- Human pilot, recruitment, main data collection and empirical analysis: not performed. No participant findings exist yet.

## Launch rule

Do not recruit the main sample until a production build, deployed API, live Flagsmith exposure, complete 15-response test session, protected export and clean pilot have all been verified. Do not describe synthetic or automated test records as participant data.

## Additional work — 26 November 2026

- Retried dependency installation (`npm install --ignore-scripts --no-audit --no-fund --fetch-retries=0 --fetch-timeout=15000`); it remains blocked by DNS resolution failure (`EAI_AGAIN registry.npmjs.org`). No production Vite build can honestly be reported yet.
- Reviewed the Flagsmith JavaScript SDK's published type definitions: `getAllFlags()` returns the current flag map; `identify()` refreshes flags; `getExperimentFlag()` records an experiment exposure; `trackEvent()` accepts a numeric `value`; and `flushEvents()` is asynchronous. The SDK marks its events/experimentation pipeline experimental, so a live account-level verification remains mandatory.
- Fixed resumed-session verification to inspect the current flag with `getAllFlags()` rather than calling `getExperimentFlag()` again. This avoids deliberately recording another exposure every time an incomplete participant reloads the study.
- Fixed conversion telemetry retry handling: the browser now marks Flagsmith conversions sent only after `flushEvents()` succeeds. If a batch partially reaches Flagsmith before a failure, a retry could duplicate telemetry; D1 remains the authoritative participant-level dataset and must be used for final analysis.
- Re-ran dataset validation, Worker API tests, Worker/script syntax checks, Python analysis compilation and JSX syntax parsing; all passed. JSX parsing is not a substitute for a Vite production build or live browser test.
