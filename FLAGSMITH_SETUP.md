# Flagsmith experiment setup — ORACLE

This file is the account-side setup checklist. It cannot be completed from this source folder alone: the Flagsmith project/environment and a connected experiment warehouse must exist in the user's Flagsmith account.

## 1. Create the project

In the existing `ORACLE AI LAB` organization, create a project named `ORACLE`. Use its Production environment for the actual participant study (or use one environment consistently for the entire experiment). Copy the client-side environment key; it is designed to be used in browser code, unlike the secret Management API token.

## 2. Connect the warehouse first

Open the selected environment's **Environment Settings → Warehouse** and enable the managed Flagsmith warehouse if available. Wait until the connection is **Connected**. Flagsmith will not accept experiment events for an environment without a connected warehouse.

## 3. Create the multivariate feature

Create a feature named `oracle_variant`:

- Current/control value: string `A`
- Add one multivariate variation: string value `B`, with a variation key/label `B`
- Keep the feature enabled for the experiment environment

The experiment uses control A and treatment B. Do not create two 50% variations on top of a control; the experiment split is configured in the next step as control 50%, B 50%.

## 4. Create the primary metric

Create a metric with:

- Name: `decision_correct`
- Aggregation: **Mean**
- Direction: **Up**
- Event name: `decision_correct` (case-sensitive)

The app sends one numeric `decision_correct` event per completed participant. Its value is the participant's total correct answers out of 15. Mean correct count is proportional to mean accuracy because every completed participant answers all 15 scenarios. Treat Flagsmith as the experiment telemetry/dashboard; the D1 export and analysis script remain authoritative for scenario-level analysis.

Optional secondary metrics can be created using Mean aggregation and these exact event names: `unsafe_acceptance`, `incorrect_rejection`, `appropriate_deferral`, `decision_time_ms`. `decision_submitted` is a completeness check. The app's D1 dataset and analysis script remain the authoritative source for the scenario-level secondary analysis.

## 5. Create the experiment only after deployment is verified

Create an experiment:

- Name: `ORACLE — Evidence-first vs Confidence-first`
- Hypothesis: `Presenting supporting evidence, conflicting evidence and missing information more prominently than an AI confidence score will increase mean human decision accuracy across 15 business decision scenarios.`
- Feature: `oracle_variant`
- Rollout: 100%
- Split: 50% control A / 50% variation B
- Primary metric: `decision_correct`
- Expected direction: Increase

**Important:** Flagsmith's experiment wizard starts the experiment when you create it. Do not create/launch it until the deployed frontend has the correct environment key, the API is reachable, and a test participant's exposure and outcome event have been verified. Once running, the feature configuration is locked.

## 6. Configure the frontend

In the frontend build environment, set:

```env
VITE_FLAGSMITH_ENVIRONMENT_ID=YOUR_CLIENT_SIDE_ENVIRONMENT_KEY
VITE_API_BASE_URL=https://YOUR_DEPLOYED_WORKER.workers.dev
```

Rebuild and redeploy after setting these values. Never put the Flagsmith Management API token or Cloudflare admin token in frontend environment variables.

## 7. Verify before inviting participants

1. Open the deployed study in a private browser session.
2. Confirm the study assigns A or B and retains the same assignment after refresh.
3. Complete all 15 scenarios with test data.
4. Confirm the Flagsmith experiment page shows one exposure for the test identity and a `decision_correct` event with the expected numeric value.
5. Confirm the D1 export includes 15 unique scenario rows for the same participant ID and the same group.
6. Repeat with a new participant identity and confirm the 50/50 split is being applied across test identities over time. A small number of test identities is not proof of an exact 50/50 count.
7. Delete or clearly mark test records before real recruitment; do not mix test traffic into the final study analysis.

## Official documentation

- https://docs.flagsmith.com/experimentation/connect-a-warehouse
- https://docs.flagsmith.com/experimentation/create-metrics
- https://docs.flagsmith.com/experimentation/create-an-experiment
- https://docs.flagsmith.com/experimentation/run-an-experiment
