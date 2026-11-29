ORACLE

The Effect of AI Information Presentation Order on Human Decision-Making

An A/B experimental study comparing confidence-first and evidence-first AI interfaces.

ORACLE is an experimental research project investigating whether the order in which AI recommendations, confidence information and supporting evidence are presented influences human decision-making.

The project compares two interface conditions and records participant decisions across simulated business scenarios.

Live Project

- Live application: https://oracle-study.pages.dev
- Backend health check: https://oracle-study-api.shaikhsaarah2786.workers.dev/api/health
- Full research report: "FINAL_RESEARCH_REPORT.md" (FINAL_RESEARCH_REPORT.md)

Research Question

Does presenting evidence before AI confidence information improve human decision accuracy compared with presenting confidence information first?

Experimental Conditions

Group| Interface| Description
A| Confidence-first| Presents the AI recommendation and confidence information before the evidence sections.
B| Evidence-first| Presents supporting evidence, conflicting evidence and missing information before confidence information.

Participants evaluated 15 fictional business decision scenarios and selected one of three responses:

- Accept
- Reject
- Defer

The scenario set included correct, incorrect and uncertain AI recommendations.

Preliminary Research Findings

The analysis includes 41 completed sessions and 615 decisions.

Outcome| Confidence-first| Evidence-first
Decision accuracy| 36.30%| 29.57%
Unsafe acceptance| 40.37%| 48.99%
Incorrect rejection| 7.41%| 8.99%
Appropriate deferral| 7.78%| 2.90%
Median decision time| 886 ms| 1,011 ms

Key observation: The confidence-first group recorded higher decision accuracy in this preliminary sample. The original hypothesis that evidence-first presentation would improve accuracy was not supported.

These findings are descriptive and do not establish statistical significance or prove that either interface is universally superior.

For methodology, definitions, limitations and detailed results, see the "Final Research Report" (FINAL_RESEARCH_REPORT.md).

Technology Stack

Technology| Purpose
React| Frontend interface
Vite| Development and build tooling
Flagsmith| Feature flags and A/B interface variations
Cloudflare Workers| Backend API
Cloudflare D1| Research data storage
JavaScript| Application logic
Git and GitHub| Version control and source code management

System Architecture

1. Participants access the live ORACLE application.
2. Flagsmith delivers the assigned interface variation.
3. Participants evaluate the scenarios and submit decisions.
4. The frontend sends response data to the backend API.
5. Cloudflare Workers process the requests.
6. Cloudflare D1 stores session and response records.
7. The researcher exports the collected data for analysis.

Repository Structure

ORACLE/
├── analysis/
│   └── analyze.py
├── scripts/
├── src/
│   ├── main.jsx
│   ├── scenarios.js
│   └── style.css
├── worker/
│   ├── index.js
│   ├── schema.sql
│   └── wrangler.toml
├── FINAL_RESEARCH_REPORT.md
├── README.md
├── RESEARCH_PROTOCOL.md
├── DATASET_AUDIT.md
├── DEPLOYMENT_CHECKLIST.md
├── package.json
└── vite.config.js

Research Integrity and Limitations

ORACLE is an exploratory experiment. Its findings should be interpreted with caution because:

- The completed sample contains 41 sessions.
- The two experimental groups have unequal sample sizes.
- Two researcher test sessions are included.
- The scenarios are fictional rather than real-world business decisions.
- Recorded decision time may include inactivity.
- Statistical significance has not been established.
- The experiment does not directly measure trust or cognitive load.

The project reports the observed findings without changing the original hypothesis to match the results.

Reproducibility and Data Handling

The source code and research documentation are available in this public repository.

Private response exports, administrative credentials and the private scenario answer key are excluded from the public repository.

Researchers wishing to reproduce the experiment should configure their own Flagsmith environment and Cloudflare resources, and should use their own credentials.

Future Research

Potential extensions include:

- Larger and more balanced participant samples.
- More realistic business decision scenarios.
- Direct measurement of evidence inspection and user understanding.
- Additional measures of trust and cognitive load.
- Statistical analysis with a larger dataset.
- Replication across different AI-assisted decision contexts.

Project Links

- Application: https://oracle-study.pages.dev
- Source code: https://github.com/shaikhsaarah/ORACLE
- Research report: "FINAL_RESEARCH_REPORT.md" (FINAL_RESEARCH_REPORT.md)

---

ORACLE — Evaluating how AI interfaces influence human decisions
