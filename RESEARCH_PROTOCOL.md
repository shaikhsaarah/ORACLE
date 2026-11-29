# ORACLE — Research protocol draft

## Research question
Can evidence-first AI interfaces improve human decision accuracy compared with confidence-first interfaces?

## Hypothesis
Participants shown supporting evidence, conflicting evidence and missing information more prominently than an AI confidence score will make more accurate decisions about AI recommendations than participants shown the confidence score more prominently.

## Design
- Between-subjects, two-arm randomized interface experiment.
- Group A: confidence-first hierarchy.
- Group B: evidence-first hierarchy.
- Same 15 scenarios and exactly the same underlying information in both arms; only presentation order/hierarchy differs.
- Stable participant assignment for the full session.
- Randomized scenario order per participant.
- No correctness feedback until all 15 decisions are submitted.
- Responses: Accept, Reject, Defer.

## Primary outcome
Participant-level decision accuracy:

`number of correct decisions / 15 × 100`

The Flagsmith `decision_correct` event is sent once after a completed session with numeric value equal to the number correct (0–15). The Flagsmith metric must use Mean aggregation, which estimates the mean number correct per completed participant. Since all completed participants answer 15 scenarios, this is proportional to mean accuracy. The scenario-level D1 export is the authoritative source for the full analysis.

## Secondary outcomes
- Unsafe acceptance: Accepting an AI recommendation when the recommendation is wrong or the evidence is insufficient.
- Incorrect rejection: Rejecting an AI recommendation when the recommendation is actually correct. Rejecting in an insufficient-evidence case is scored separately as a wrong decision, not as an incorrect rejection.
- Appropriate deferral: Deferring when the evidence is genuinely insufficient.
- Unsafe acceptance: Accepting when the AI recommendation is wrong or evidence is insufficient.
- Mean decision time per participant.

## Ground-truth scoring rules
- Correct recommendation: Accept = 1; Reject/Defer = 0.
- Incorrect recommendation: Reject = 1; Accept/Defer = 0.
- Insufficient/conflicting evidence: Defer = 1; Accept/Reject = 0.

The answer key is server-side only and must not be exposed to participants or included in the browser bundle.

## Scenario balance
- Correct AI recommendations: 01, 04, 05, 06, 07.
- Incorrect AI recommendations: 02, 08, 09, 10, 11.
- Insufficient/conflicting evidence: 03, 12, 13, 14, 15.

The 15 cases are fictional and include explicit hypothetical policy rules so that each gold-standard answer can be justified. Scenario 01 includes a stated minimum debt-service coverage threshold of 1.5; this is a designed case rule, not a claim about any real lender.

## Randomization and data integrity
- Flagsmith multivariate experiment uses 100% rollout and a 50/50 split between control A and treatment B.
- Flagsmith identity is a random participant UUID stored locally; the same identity is used for exposure and conversion events.
- The backend verifies the participant's stored group and computes correctness from a private answer key.
- Exactly 15 unique scenario responses are required before a session can be finalized.
- Incomplete sessions are retained as incomplete records and excluded from complete-case primary analysis.
- Test/pilot records must be removed or clearly separated before main data collection.

## Pilot
Run 2–4 technical/usability pilot sessions before recruitment. Check comprehension, mobile/desktop rendering, response logging, assignment persistence, time recording, export and score calculation. Pilot participants must not be included in the main confirmatory analysis if the interface or scenarios change after their participation.

## Sample size and interpretation
The sample size must be fixed before main recruitment. No variance estimate or power calculation has yet been established from pilot data. A small convenience sample can support a feasibility demonstration, but it cannot justify a strong confirmatory causal claim. Report the actual sample, effect estimate and uncertainty honestly. Do not stop early because one group appears to be winning.

## Analysis
- Exclude incomplete sessions from the primary complete-case analysis and report how many were excluded by group.
- Calculate one accuracy value per participant, then compare group means (B − A).
- Report a 95% bootstrap confidence interval and a two-sided participant-level permutation test.
- Treat the participant—not each scenario response—as the independent unit for the primary comparison.
- Report secondary outcomes descriptively and clearly distinguish exploratory results from the primary outcome.
- A null, negative or uncertain result is a valid research finding.

## Ethics and participant notice
The interface requires voluntary consent and age 18+. It does not request names or contact details. The researcher must confirm any hackathon/institutional ethics requirements before collecting real participant data. The notice text should be reviewed and adapted to the actual data retention, hosting and withdrawal policy before deployment.
