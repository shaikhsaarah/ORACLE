# ORACLE — Evidence-first AI interface experiment

A minimal controlled experiment comparing confidence-first (Group A) and evidence-first (Group B) presentation of the same 15 fictional business decision scenarios.

## Research question
Can evidence-first AI interfaces improve human decision accuracy compared with confidence-first interfaces?

## Experimental controls
- Both groups see the same recommendation, confidence value, supporting evidence, conflicting evidence and missing information for each scenario.
- Only the presentation hierarchy changes: Group A emphasizes the confidence score; Group B emphasizes the evidence.
- Participants receive a stable group assignment and a randomized scenario order.
- Responses are Accept, Reject or Defer. No correctness feedback is shown during the study.
- Confidence values are illustrative stimuli, not calibrated probabilities.
- Primary outcome: scenario-level decision accuracy (`correct`). Secondary outcomes: unsafe acceptance, incorrect rejection, appropriate deferral and decision time.

## Scenario dataset
`src/scenarios.js` is the participant-facing canonical dataset. The private answer key is kept separately in `worker/answer-key.js` and `analysis/answer_key.json`; it is not imported into the browser bundle. The key is balanced: 5 correct recommendations, 5 incorrect recommendations and 5 cases where evidence is insufficient and Defer is correct. The scenarios are fictional and use hypothetical policy rules. Keep the answer-key files out of any public repository; `.gitignore` excludes them by default.

## Run locally
Requires Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Build check:

```bash
npm run build
```

## Assignment / Flagsmith
The client uses a stable pseudonymous participant ID as the Flagsmith identity. Install `@flagsmith/flagsmith` 12.4.0 or newer. Create a Flagsmith experiment feature named `oracle_variant` with control value `A` and one keyed multivariate variation `B`, each receiving 50% of the rollout. The app initializes the SDK with `enableEvents: true`, identifies the participant using the same pseudonymous participant ID used by the study API, and calls `getExperimentFlag('oracle_variant')` immediately before the first scenario is shown; this records the exposure. The returned `value` determines Group A or B. At completion, the app sends one participant-level numeric event: `decision_correct` with the total number correct (0–15). Configure its Flagsmith metric with **Mean** aggregation and direction **up**; the resulting mean score is directly proportional to participant-level accuracy because everyone completes 15 scenarios. It also sends participant-level numeric values for `decision_submitted`, `unsafe_acceptance`, `incorrect_rejection`, `appropriate_deferral` and `decision_time_ms`. Events are flushed at completion and best-effort on page exit. The D1 dataset remains the source for full scenario-level and participant-level statistical analysis. Flagsmith numeric metrics are instrumentation/experiment-dashboard summaries; the raw D1 export and analysis script are authoritative for the primary research result.

Configure a connected Flagsmith warehouse before creating/running the experiment. Create a primary **Mean** metric named `decision_correct` with event `decision_correct`; optionally create Mean metrics for the secondary events. Keep the event names exactly case-sensitive. Set the client environment key as `VITE_FLAGSMITH_ENVIRONMENT_ID`. If no environment key is supplied, the app uses a local 50/50 fallback for interface QA only; this does not create Flagsmith exposures or experiment results. If an environment key is supplied but the experiment flag is missing or not returning A/B, the app blocks the session rather than silently using a fallback. Flagsmith setup is not complete until the environment, feature, 50/50 experiment, metric(s), connected warehouse and running experiment are verified in the user's account.

## Data collection
The browser stores a local copy of the participant's responses and offers a CSV export on completion. For multi-participant collection, deploy the Worker API and D1 database:

1. From the `worker` directory, run `npx wrangler d1 create oracle-study` and copy the returned database ID.
2. Put that ID in `worker/wrangler.toml`.
3. From the `worker` directory, apply the schema with `npx wrangler d1 execute oracle-study --remote --file=schema.sql`.
4. Set `ADMIN_TOKEN` using `npx wrangler secret put ADMIN_TOKEN` from the `worker` directory.
5. Set `ALLOWED_ORIGIN` in `worker/wrangler.toml` to the deployed frontend origin.
6. Deploy the Worker with `npx wrangler deploy` from the `worker` directory.
7. Set `VITE_API_BASE_URL` to the deployed Worker origin and rebuild/redeploy the frontend.
8. Verify `/api/health`, submit a test session, complete all 15 scenarios, and verify authorized CSV export before recruiting participants.

The API rejects responses without an existing session and rejects participant group mismatches. It computes correctness server-side; the browser never receives the answer key or per-scenario correctness. The completion endpoint returns an aggregate score only after all 15 unique responses are present, so no correctness feedback is exposed during the study. The export endpoint returns CSV and requires the admin token in an Authorization: Bearer header. Do not put the admin token in frontend code.

## Important validation caveats
- This project has not been deployed or tested with a live Flagsmith environment or remote D1 database merely by being generated. Flagsmith experiment exposures and conversion events are supported in code but cannot be verified until the project, feature, experiment, metric(s) and warehouse are configured in the account.
- A local browser fallback is not a substitute for a centralized participant dataset. Do not recruit the main sample until remote persistence is verified.
- The current browser-only fallback can export raw responses from the device on which the participant completed the study. The analysis script scores these using the private answer key. Keep exports securely and do not clear browser data before exporting.
- The study is not evidence of a causal effect until a pre-specified sample of participants completes it and the data are analyzed. Do not claim a result before that. A tiny pilot is for checking usability and data quality, not proving the hypothesis.
- Obtain any institutional/hackathon ethics approval required for human-participant research. The UI requests voluntary consent and does not ask for names or contact details.

## Analysis outline
Aggregate by participant first. Each participant's accuracy is the number correct divided by 15. Compare participant-level accuracy between A and B with a difference in means and a confidence interval; use a suitable two-sample test or randomization/permutation test. Report group sizes, missing/incomplete sessions, effect size and uncertainty. Analyze secondary outcomes separately and avoid treating individual scenario responses as independent participants.
