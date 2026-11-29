ORACLE

The Effect of AI Information Presentation Order on Human Decision-Making

An A/B Experimental Study of Confidence-First and Evidence-First Interfaces

Project: ORACLE
Study type: Exploratory A/B experiment
Domain: Human decision-making in AI-assisted business scenarios
Technology: React, Flagsmith, Cloudflare Workers and Cloudflare D1
Research status: Preliminary findings

---

Abstract

Artificial intelligence systems increasingly present recommendations to support human decision-making. However, the order in which recommendation-related information is presented may influence how people evaluate and respond to those recommendations.

ORACLE investigates this question through an A/B experiment comparing two AI interface designs: a confidence-first interface and an evidence-first interface. Participants evaluated 15 fictional business decision scenarios and selected whether to accept, reject or defer each AI recommendation.

The preliminary analysis covers 41 completed sessions, comprising 615 decisions. The confidence-first group achieved an observed decision accuracy of 36.30%, compared with 29.57% for the evidence-first group. The confidence-first group also recorded a lower unsafe-acceptance rate and a higher appropriate-deferral rate, using all completed decisions as the denominator for these descriptive measures.

These findings do not support the original hypothesis that an evidence-first presentation would improve decision accuracy in this sample. They do not establish that one interface is universally superior. Rather, they demonstrate why AI interface design should be evaluated through observed human decision outcomes instead of assumptions about the benefits of information presentation.

Keywords: Human-AI interaction, AI interface design, decision-making, A/B testing, information presentation, evidence-first interface, confidence-first interface.

---

1. Introduction

AI-assisted decision-making is becoming increasingly common across business and professional environments. AI systems can provide recommendations, confidence information and supporting evidence, but the presentation of this information may influence how users interpret and act on recommendations.

A confidence-first interface presents confidence information prominently before the user examines the supporting evidence. An evidence-first interface prioritises supporting evidence, conflicting evidence and missing information before presenting confidence information.

Although providing evidence may encourage more careful evaluation, the presence of additional information does not necessarily guarantee better decisions. Users may overlook information, misinterpret it or struggle to distinguish reliable evidence from incomplete or conflicting information.

ORACLE was developed to investigate whether the order of information presentation influences human decision outcomes when people evaluate AI-generated recommendations.

The project uses a controlled interface variation and records participant decisions so that the two presentation approaches can be compared.

2. Research Objective

The primary objective is to examine whether presenting evidence before confidence information leads to higher human decision accuracy than presenting confidence information first.

The secondary objectives are to compare:

1. Unsafe acceptance of incorrect or uncertain AI recommendations.
2. Incorrect rejection of correct AI recommendations.
3. Appropriate deferral when information is uncertain.
4. Recorded decision time across the two interface conditions.

3. Research Question and Hypothesis

3.1 Primary research question

Does presenting evidence before AI confidence information improve human decision accuracy compared with presenting confidence information first?

3.2 Original hypothesis

Participants exposed to the evidence-first interface would achieve higher decision accuracy than participants exposed to the confidence-first interface.

3.3 Secondary research questions

- Does information presentation order affect the frequency of unsafe acceptance?
- Does it affect the rejection of correct recommendations?
- Does it affect the use of deferral when information is incomplete or conflicting?
- Does it affect the time taken to submit a decision?

The original hypothesis is retained and evaluated against the collected results. It is not retrospectively changed to match the findings.

4. Experimental Design and Methodology

4.1 Study design

ORACLE uses an A/B experimental design with two interface conditions.

Condition| Interface| Information presentation
Group A| Confidence-first| AI recommendation and confidence information are presented before the evidence sections.
Group B| Evidence-first| Supporting evidence, conflicting evidence and missing information are presented before confidence information.

The two conditions are intended to compare the effect of presentation order. The report assumes that the underlying scenario information and available decision choices were otherwise equivalent between conditions.

4.2 Scenario design

Each participant was presented with 15 fictional business decision scenarios.

The scenarios were organised into three categories:

Scenario category| Number
Correct AI recommendations| 5
Incorrect AI recommendations| 5
Conflicting or incomplete information| 5
Total| 15

This structure allowed the experiment to examine responses to correct, incorrect and uncertain recommendations.

4.3 Participant decision options

For each scenario, participants selected one of three options:

- Accept: Agree with the AI recommendation.
- Reject: Disagree with the AI recommendation.
- Defer: Avoid making a definitive decision because the available information is insufficient or uncertain.

4.4 Experiment delivery

Flagsmith feature flags were used to deliver the interface variations. The application recorded the participant's selected response and associated decision data.

The backend received and stored the collected responses using a Cloudflare Worker and Cloudflare D1 database.

5. Dataset and Sample Overview

The collected database contained 46 sessions. Of these, 41 were completed and five were incomplete.

Only completed sessions were included in the primary outcome analysis.

Dataset measure| Count
Total sessions| 46
Completed sessions| 41
Incomplete sessions| 5
Total stored response records| 642
Response records in completed sessions| 615
Expected decisions per completed session| 15

5.1 Group distribution

Group| Completed sessions| Decisions
A — Confidence-first| 18| 270
B — Evidence-first| 23| 345
Total| 41| 615

The group sizes were unequal. Two researcher test sessions are included in the completed sample and are disclosed as a limitation.

6. Outcome Measures

The following measures were used to evaluate decision outcomes.

Measure| Operational definition
Decision accuracy| Percentage of decisions matching the scenario's defined correct outcome.
Unsafe acceptance| Acceptance of an AI recommendation classified as incorrect or uncertain.
Incorrect rejection| Rejection of an AI recommendation classified as correct.
Appropriate deferral| Deferral in a scenario classified as uncertain.
Decision time| Elapsed time between scenario presentation and decision submission.

For the secondary outcome percentages below, the denominator is the total number of completed decisions in the relevant group. These are descriptive decision-level rates, not participant-level rates.

7. Results

7.1 Primary outcome: Decision accuracy

Group| Correct decisions| Total decisions| Accuracy
A — Confidence-first| 98| 270| 36.30%
B — Evidence-first| 102| 345| 29.57%

The confidence-first group recorded an observed accuracy rate 6.73 percentage points higher than the evidence-first group.

The original hypothesis predicted higher accuracy in the evidence-first group. The observed results did not support that prediction.

This is a descriptive difference. It should not be interpreted as proof that the interface condition caused the difference.

7.2 Secondary outcome: Unsafe acceptance

Group| Unsafe acceptances| Total decisions| Rate
A — Confidence-first| 109| 270| 40.37%
B — Evidence-first| 169| 345| 48.99%

The evidence-first group recorded a higher proportion of unsafe acceptances in the collected sample.

This result is relevant because the experiment included scenarios with incorrect or uncertain AI recommendations. It suggests that the order in which information is presented deserves further investigation.

7.3 Secondary outcome: Incorrect rejection

Group| Incorrect rejections| Total decisions| Rate
A — Confidence-first| 20| 270| 7.41%
B — Evidence-first| 31| 345| 8.99%

The evidence-first group recorded a higher proportion of incorrect rejections in this sample.

7.4 Secondary outcome: Appropriate deferral

Group| Appropriate deferrals| Total decisions| Rate
A — Confidence-first| 21| 270| 7.78%
B — Evidence-first| 10| 345| 2.90%

The confidence-first group recorded a higher proportion of appropriate deferrals.

This measure is particularly relevant to scenarios where the available information was conflicting or incomplete.

7.5 Decision time

Group| Median recorded decision time
A — Confidence-first| 886 ms
B — Evidence-first| 1,011 ms

The evidence-first group had a higher median recorded decision time.

The timing values represent elapsed time between scenario display and decision submission. They may include inactivity, interruptions or resumed-session delays. Consequently, they should not be interpreted as a direct measure of active cognitive processing time.

7.6 Summary of observed outcomes

Outcome| Confidence-first| Evidence-first
Decision accuracy| 36.30%| 29.57%
Unsafe acceptance| 40.37%| 48.99%
Incorrect rejection| 7.41%| 8.99%
Appropriate deferral| 7.78%| 2.90%
Median decision time| 886 ms| 1,011 ms

Across these descriptive measures, the confidence-first group recorded more favourable outcomes in this sample. The findings require cautious interpretation because of the sample size, group imbalance and other study limitations.

8. Discussion

8.1 Interpretation of the primary finding

The observed results did not support the original hypothesis that the evidence-first interface would produce higher decision accuracy.

Instead, the confidence-first group achieved higher observed accuracy.

This finding challenges the assumption that presenting evidence earlier in an interface will automatically improve human decision quality.

The results do not establish why the difference occurred. Possible explanations include differences in attention, interpretation of evidence, information-processing demands or participant behaviour. These explanations require further testing.

8.2 Implications for AI interface design

The findings highlight an important distinction between making information available and helping users make effective use of that information.

An interface may display supporting evidence, conflicting evidence and missing information, but the presence of these elements alone does not demonstrate that users understand or apply them correctly.

AI interface evaluation should therefore consider measurable decision outcomes alongside the amount and visibility of information presented.

8.3 Research significance

ORACLE contributes an experimental prototype for evaluating alternative AI recommendation interfaces.

Its main contribution is not a claim that one presentation design is universally better. It is a practical demonstration that different presentation approaches can be compared using recorded human decisions and predefined outcome measures.

The preliminary results also provide a basis for designing a larger follow-up study.

9. Limitations

The findings should be interpreted in light of the following limitations.

1. Sample size

The analysis includes 41 completed sessions. This is a relatively small sample for drawing broad conclusions about human-AI interaction.

2. Unequal group sizes

Group A included 18 completed sessions, while Group B included 23. This imbalance should be considered when interpreting group comparisons.

3. Researcher test sessions

Two researcher test sessions are included in the dataset. Their inclusion is disclosed rather than silently removing observations.

4. Fictional scenarios

The experiment used simulated business decision scenarios. Participants' responses may differ in real business environments where decisions carry practical consequences.

5. Timing measurement

Recorded decision time measures elapsed time and may include inactivity. It is therefore not a reliable standalone measure of active decision-making effort.

6. Exploratory analysis

The results presented here are descriptive. Statistical significance, confidence intervals and a definitive causal effect have not been established.

7. Measurement scope

The experiment records decision outcomes and elapsed time. It does not directly measure trust, perceived transparency, comprehension or cognitive load. Claims about these constructs would require additional measures.

8. Generalisability

The results should not be generalised to all AI systems, users or decision-making environments.

10. Conclusion

ORACLE examined whether presenting evidence before confidence information improves human decision accuracy compared with a confidence-first interface.

In the collected sample of 41 completed sessions and 615 decisions, the confidence-first group recorded higher observed decision accuracy than the evidence-first group. It also recorded lower unsafe acceptance, lower incorrect rejection and higher appropriate deferral rates.

The original hypothesis was not supported by these preliminary findings.

However, the study does not establish that confidence-first interfaces are inherently superior. Its sample size, unequal group distribution, simulated scenarios and exploratory analysis limit the strength of the conclusions.

The central finding is that the order in which AI information is presented should be evaluated empirically. Interface transparency and information availability should not be treated as automatic guarantees of better human decisions.

11. Future Research

Further research could strengthen and extend ORACLE through:

1. Recruiting a larger and more balanced participant sample.
2. Testing the interface designs with more realistic decision scenarios.
3. Recording whether participants actually inspect the evidence sections.
4. Measuring perceived understanding, trust and cognitive load directly.
5. Examining whether different presentation orders affect different categories of decisions.
6. Conducting appropriate inferential statistical analysis with a larger dataset.
7. Replicating the experiment with different user groups and decision-making contexts.

These steps would help determine whether the observed differences are consistent and under what conditions particular interface designs may be more effective.

12. Technical Architecture

ORACLE uses the following technology stack:

Component| Technology| Purpose
Frontend| React and Vite| Interactive research interface
Experiment management| Flagsmith| Delivery of A/B interface variations
Backend| Cloudflare Workers| API and response handling
Database| Cloudflare D1| Storage of sessions and participant responses
Data export| Protected API endpoint| Research data export
Analysis| CSV and analysis scripts| Dataset inspection and outcome calculation
Source control| Git and GitHub| Version control and project reproducibility

12.1 Data collection workflow

1. A participant opens the ORACLE application.
2. The experiment assigns or serves an interface variation through Flagsmith.
3. The participant evaluates the business decision scenarios.
4. The application records the selected response and elapsed time.
5. The backend receives and stores the response.
6. The researcher exports the collected dataset for analysis.

12.2 Project links

Live application:
https://oracle-study.pages.dev

Public source-code repository:
https://github.com/shaikhsaarah/ORACLE

Backend API health endpoint:
https://oracle-study-api.shaikhsaarah2786.workers.dev/api/health

13. Research Integrity and Data Handling

The report presents the observed results without changing the original hypothesis to fit the findings.

Incomplete sessions are excluded from the primary analysis, and the inclusion of two researcher test sessions is disclosed.

The public source-code repository does not include the private response export or administrative credentials. The research dataset and private answer key should remain protected and should not be published with the public application source code.

No claim of formal institutional ethics approval is made in this report. Any participant consent, recruitment or institutional review procedures should be documented accurately by the researcher.

---

Final research status: Preliminary exploratory A/B experiment. The findings are descriptive and do not establish statistical significance or universal superiority of either interface condition.