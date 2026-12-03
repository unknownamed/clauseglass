# Clauseglass

[Open the live reader](https://unknownamed.github.io/clauseglass/)

A shortlist of remote competitions can change when you read a single verb. “Winners are invited to attend” and “winners must attend” impose different obligations. Clauseglass lets a creator paste English contest rules and check the source sentence behind each finding.

## Visual walkthrough

1. Open [the ceremony example](https://unknownamed.github.io/clauseglass/?sample=1). The organizer's right to publish an existing work and the entrant's duty to make new illustrations appear as separate findings. Filter to **Conflicts** to see the additional work.

   ![Source clauses and corresponding reading notes](images/ceremony.png)

2. Open [the fee exception example](https://unknownamed.github.io/clauseglass/?sample=2). The unconditional fee statement and its exception get different notes. **Copy notes** exports the original wording with the findings.

   ![The free-entry exception and AI disclosure example](images/fees.png)

3. Paste a new excerpt and choose **Review excerpt**. Editing clears old results immediately. Check surrounding clauses and attachments before making an eligibility decision.

## Method

A six-topic multinomial naïve Bayes classifier learns unigram counts from 54 original, synthetic training sentences at startup. The browser strips stop words and lightly normalizes inflections. Topic log-likelihood uses additive smoothing of 0.35 and equal class priors. Fewer than two known tokens or a log-score margin below 0.65 routes a sentence to manual review. A second, rule-based pass checks obligation, exceptions and the party responsible. All computation is local. There is no API key, external model call, analytics or uploaded input.

The useful unit of analysis is the clause, not the organizer or the entire contest. Model confidence is not a probability of eligibility. Unsupported topics, mixed obligations and uncertain rights require a person to read the full notice.

## Reproduce and inspect

Open `index.html` in a browser, or serve the folder with `python -m http.server 8000`. To check behavior, run `node evaluate.js`. Fourteen separately written synthetic example clauses matched the intended topic and disposition in this version. These are development diagnostics with vocabulary close to training. They do not establish performance on real notices. The checks also cover empty input, sentence breaks, an exception, and a negated AI prohibition.

One limitation is scope. A benefit granted only to an invited subgroup can look generally available when the limiting sentence is in a different paragraph. The reader also cannot establish an organizer's latest deadline, an applicant's residence, or which terms control in a conflict.

## Contributors and materials

Daegyeom Hwang supplied the use case, the source-research approach and the review criteria from an actual remote competition search. OpenAI Codex generated and revised this prototype, its synthetic training and evaluation data, interface copy, and documentation during AI OpenBuild 2026. The applicant's criteria pre-date the event. All project code and examples were created during it. There are no imported datasets, third-party illustrations or pre-existing app components. The screenshots show this prototype running with synthetic examples.
