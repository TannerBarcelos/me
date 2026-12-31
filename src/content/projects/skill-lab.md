---
title: 'Skill Lab'
description: 'A web app that will show developers whether a skill for their AI coding agent improves results.'
publishDate: 'Dec 30 2026'
lane: ai
tags:
  - in-progress
github: 'https://github.com/TannerBarcelos/skill-lab'
---

<svg viewBox="0 0 360 292" role="img" aria-labelledby="skill-lab-loop-title" style="display: block; width: 100%; max-width: 480px; height: auto; margin-inline: auto;" fill="none" stroke="currentColor" stroke-width="1.25">
<title id="skill-lab-loop-title">The planned Skill Lab loop: build, experiment, evaluate, score, promote and track. Failures found while tracking become new tests in the evaluate step.</title>
<defs><marker id="skill-lab-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" fill="currentColor" stroke="none" /></marker></defs>
<g opacity="0.55"><rect x="1" y="1" width="130" height="58" /><rect x="229" y="1" width="130" height="58" /><rect x="229" y="117" width="130" height="58" /><rect x="229" y="233" width="130" height="58" /><rect x="1" y="233" width="130" height="58" /><rect x="1" y="117" width="130" height="58" /></g>
<g><path d="M133 30H226" marker-end="url(#skill-lab-arrow)" /><path d="M294 61V114" marker-end="url(#skill-lab-arrow)" /><path d="M294 177V230" marker-end="url(#skill-lab-arrow)" /><path d="M227 262H134" marker-end="url(#skill-lab-arrow)" /><path d="M66 231V178" marker-end="url(#skill-lab-arrow)" /></g>
<path d="M133 146H226" stroke="rgb(var(--color-accent))" stroke-dasharray="4 3" marker-end="url(#skill-lab-arrow)" />
<g fill="currentColor" stroke="none" text-anchor="middle" font-size="15" font-weight="500"><text x="66" y="35">Build</text><text x="294" y="35">Experiment</text><text x="294" y="151">Evaluate</text><text x="294" y="267">Score</text><text x="66" y="267">Promote</text><text x="66" y="151">Track</text></g>
<g fill="rgb(var(--color-accent))" stroke="none" text-anchor="middle" font-size="12"><text x="180" y="137">failures</text><text x="180" y="164">become tests</text></g>
</svg>

_The planned loop. Each version of a skill goes around it._

**Status:** In progress. The design is written, and no code is out yet. Skill Lab is a working name.

## The problem

A skill is a folder of instructions that an AI coding agent loads when a task needs it, such as "how our team writes React tests." Developers write one, install it and hope it helps. Directories count how often a skill is installed, which doesn't show whether it works. A single sentence in the prompt might do the same job.

## What it will do

Skill Lab will run the same coding tasks three ways:

1. **No skill:** the agent works alone.
2. **A one-line prompt:** the agent gets one sentence of advice.
3. **The skill:** the agent gets the full set of instructions.

The score card will show how much the skill adds over the one-line prompt. This example uses made-up numbers:

| Agent | Change in tasks passed | Likely range | Result |
| --- | --- | --- | --- |
| Agent A | +14 points | +4 to +24 | Clearly helps |
| Agent B | +3 points | -8 to +14 | No clear difference |

Agents don't give the same result every time, so each task will run many times. When the numbers can't settle it, the score card will say "no clear difference" instead of naming a winner.

## How I plan to build it

- **Web app:** Developers will build, test, compare and score each version of a skill here. The idea comes from [MLflow](https://mlflow.org/), which machine learning teams use to record and compare their experiments.
- **Command-line tool:** It will install the approved version for a team and record how that version does in daily work.
- **Any agent:** Each coding agent will connect through a small adapter. Claude Code and Codex come first.
- **Isolated runs:** Each test will run in a temporary, locked-down computer with no secrets on it.
- **Private by default:** Session records will stay on the developer's own computer.
