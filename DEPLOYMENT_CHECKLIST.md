# ORACLE deployment and launch checklist

## A. Before deployment

- [ ] Review the full scenario wording and private answer key as a researcher.
- [ ] Confirm all 15 cases are balanced 5/5/5 and that both arms receive the same facts.
- [ ] Keep `worker/answer-key.js` and `analysis/answer_key.json` private; do not commit them to a public repository.
- [ ] Install dependencies with `npm install` and run `npm test` and `npm run build`.
- [ ] Create a private repository if source control is needed; never publish the scoring key.

## B. Backend (Cloudflare Workers + D1)

- [ ] Install Wrangler and authenticate with the Cloudflare account.
- [ ] Create D1 database `oracle-study`.
- [ ] Replace the placeholder D1 ID in `worker/wrangler.toml`.
- [ ] Apply `worker/schema.sql` to the remote database.
- [ ] Set `ADMIN_TOKEN` as a Worker secret.
- [ ] Set `ALLOWED_ORIGIN` to the final frontend origin.
- [ ] Deploy Worker.
- [ ] Verify `GET /api/health` returns `{ "ok": true }`.
- [ ] Verify invalid group, unknown participant and incomplete completion requests are rejected.
- [ ] Verify a complete test participant creates 15 rows and server-computed score.
- [ ] Verify admin CSV export works and unauthorized export is rejected.

## C. Frontend (Cloudflare Pages or another static host)

- [ ] Install frontend dependencies.
- [ ] Set build-time `VITE_API_BASE_URL` to the deployed Worker origin.
- [ ] Set `VITE_FLAGSMITH_ENVIRONMENT_ID` to the client-side Flagsmith environment key.
- [ ] Build with `npm run build`.
- [ ] Deploy the `dist/` directory.
- [ ] Confirm both interface variants render correctly on desktop and mobile.
- [ ] Confirm assignment persists across refresh and scenario order is randomized per participant.

## D. Flagsmith

- [ ] Create ORACLE project in the existing ORACLE AI LAB organization.
- [ ] Enable and verify the managed warehouse is Connected.
- [ ] Create multivariate feature `oracle_variant` with control A and variation B.
- [ ] Create `decision_correct` Mean metric, direction Up, event `decision_correct`; verify numeric-value aggregation in the Flagsmith environment before launch.
- [ ] Create the experiment with 100% rollout and 50/50 control/treatment split.
- [ ] Verify exposure and participant-level numeric event in the experiment dashboard.
- [ ] Do not change variation weights after recruitment begins.

## E. Pilot and main collection

- [ ] Run 2–4 technical/usability pilot sessions using test identities.
- [ ] Confirm consent timestamp, stable group, 15 unique scenario responses, decision time and scoring.
- [ ] Exclude/delete test records before main collection.
- [ ] Freeze the app, dataset and experiment configuration before main recruitment.
- [ ] Recruit the pre-specified sample; keep group assignment stable.
- [ ] Export raw CSV and preserve a read-only copy.
- [ ] Run `python analysis/analyze.py oracle-responses.csv`.
- [ ] Report participant counts, incomplete exclusions, group means, B−A difference, confidence interval, permutation p-value and secondary outcomes.
- [ ] Do not claim evidence for the hypothesis if the results are null, uncertain or point the other way.

## Important distinction

A local build, automated API tests, a technical pilot and a real human-participant study are four different milestones. Passing the first three does not mean participant data have been collected or analyzed.
