---
title: 'Skill Lab'
description: 'A planned web app and command-line tool that test whether a skill helps an AI coding agent, compared with no skill and a one-line prompt.'
publishDate: 'Dec 30 2026'
lane: ai
tags:
  - in-progress
github: 'https://github.com/TannerBarcelos/skill-lab'
---

Skill Lab will show whether a skill for an AI coding agent actually helps. Nothing is built yet.

<svg viewBox="0 0 360 372" role="img" aria-labelledby="skill-lab-loop-title" style="display: block; width: 100%; max-width: 480px; height: auto; margin-inline: auto;" fill="none" stroke="currentColor" stroke-width="1.25">
<title id="skill-lab-loop-title">The planned Skill Lab loop. Build: write or import a numbered version. Experiment: run each task three ways. Evaluate: code checks first, then an AI judge. Score: a fixed benchmark on one score card. Promote: mark the best version to use. Track: record daily sessions. Failures found while tracking become new tests in Evaluate.</title>
<defs>
<marker id="sl-loop-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" fill="currentColor" stroke="none" /></marker>
<marker id="sl-loop-accent" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" fill="rgb(var(--color-accent))" stroke="none" /></marker>
</defs>
<g opacity="0.55">
<rect x="2" y="2" width="128" height="90" />
<rect x="230" y="2" width="128" height="90" />
<rect x="230" y="140" width="128" height="90" />
<rect x="230" y="278" width="128" height="90" />
<rect x="2" y="278" width="128" height="90" />
<rect x="2" y="140" width="128" height="90" />
</g>
<g>
<path d="M132 47H226" marker-end="url(#sl-loop-arrow)" />
<path d="M294 94V136" marker-end="url(#sl-loop-arrow)" />
<path d="M294 232V274" marker-end="url(#sl-loop-arrow)" />
<path d="M228 323H134" marker-end="url(#sl-loop-arrow)" />
<path d="M66 276V234" marker-end="url(#sl-loop-arrow)" />
<path d="M66 138V96" marker-end="url(#sl-loop-arrow)" />
</g>
<path d="M132 185H226" stroke="rgb(var(--color-accent))" stroke-dasharray="4 3" marker-end="url(#sl-loop-accent)" />
<g fill="currentColor" stroke="none" text-anchor="middle" font-size="15" font-weight="500">
<text x="66" y="30">Build</text>
<text x="294" y="30">Experiment</text>
<text x="294" y="168">Evaluate</text>
<text x="294" y="306">Score</text>
<text x="66" y="306">Promote</text>
<text x="66" y="168">Track</text>
</g>
<g fill="currentColor" stroke="none" text-anchor="middle" font-size="12" opacity="0.78">
<text x="66" y="52">Write or import</text>
<text x="66" y="68">a numbered version</text>
<text x="294" y="52">Run each task</text>
<text x="294" y="68">three ways</text>
<text x="294" y="190">Code checks first,</text>
<text x="294" y="206">then an AI judge</text>
<text x="294" y="328">Fixed benchmark</text>
<text x="294" y="344">on one score card</text>
<text x="66" y="328">Mark the best</text>
<text x="66" y="344">version to use</text>
<text x="66" y="190">Record daily</text>
<text x="66" y="206">sessions</text>
</g>
<g fill="rgb(var(--color-accent))" stroke="none" text-anchor="middle" font-size="12">
<text x="180" y="176">failures</text>
<text x="180" y="202">become tests</text>
</g>
</svg>

_The planned loop. Each version of a skill moves through these six steps. Failures found in daily work become new tests._

**Status:** Idea stage. The design is written, and nothing is built yet. "Skill Lab" is a working name.

## What Skill Lab is

A **coding agent** is an AI tool that reads and changes code for you, such as Claude Code or Codex. A **skill** is a folder of instructions that an agent loads when a task needs it. The main file is `SKILL.md`, from the open [Agent Skills](https://agentskills.io/) format.

Skill Lab is for developers and teams who write skills and want proof that a new version is better before they share it. In the running example, the team wants to know whether its "write React tests" skill is worth installing.

Skill Lab is planned as two parts that share one record for each version of a skill:

- **Web app:** Build, test, compare and score skills. The planned stack is TanStack Start with React.
- **Command-line client:** Install the chosen version next to the coding agent, and note how real sessions go.

The first agents planned are Claude Code and Codex. The design is meant to work with any coding agent.

## The problem

Today, a team can write a skill, install it and hope it helps. An install count does not show whether the skill works. Three findings show why that is not enough:

- **Popularity is easy to find. Results are not.** In 2026, skills.sh passed 1 million listed skills, with nearly 280 million installs ([Groundy, September 2026](https://groundy.com/articles/skills-sh-crossed-1-million-agent-skills-what-teams-actually-install/), using Vercel figures). An install count does not say whether a skill helps.
- **Some skills make results worse.** A **pass rate** is how often the agent passed, such as 7 of 10 runs. In [SkillsBench](https://huggingface.co/papers/2602.12670), curated skills raised the average pass rate by 16.2 percentage points, but 16 of 84 tasks got worse. Skills that AI models wrote for themselves gave no benefit on average.
- **A one-line prompt can do as well.** In a small test of five popular skills, across 76 sessions on Codex and Claude Code, a short plain prompt matched the skill's scored result on every task ([Implicator.ai, November 2026](https://www.implicator.ai/coding-agent-skills-tested-codex-claude-code/)).

If one sentence does the same job as the React tests skill, the skill is not worth installing.

## Inspired by MLflow

Skill Lab borrows its main idea from [MLflow](https://mlflow.org/). Machine learning teams use MLflow to record every attempt at a model, compare those attempts and ship the best one. Skill Lab would do the same for skills.

That habit matters because a skill changes over time. The React tests skill might start as a first draft, then get edited after a bad session. Without a record of each version and its results, the team cannot tell which draft to keep.

Skill Lab would borrow three ideas:

- **One record per version.** Each save becomes a numbered version. The web app and the command-line client use that same record, so lab results and daily counts sit next to the version that produced them.
- **Tests next to the version.** MLflow's experimental Skill Registry stores skills with version numbers and labels such as `production`. Skill Lab would add tests that run each version through coding agents, with the results next to the version.
- **A wider comparison than a single-agent test.** `claude plugin eval` tests a Claude Code plugin with and without the plugin, and reports the difference. Skill Lab would add other agents, a one-line prompt as a third comparison, and results from real sessions. The plan is to read and write the `claude plugin eval` test format, so tests can move between the two tools.

## How an eval works

An **eval** is an automated test for an AI agent. It runs a task, checks the result and records a score.

Each lab run happens in a **sandbox**: a Docker sandbox on your device. A skill can contain scripts, so the sandbox is locked down. It holds none of your secrets and has no open internet access. It is deleted after the run.

<svg viewBox="0 0 360 372" role="img" aria-labelledby="skill-lab-eval-title" style="display: block; width: 100%; max-width: 480px; height: auto; margin-inline: auto;" fill="none" stroke="currentColor" stroke-width="1.25">
<title id="skill-lab-eval-title">One eval. A coding task starts from the same repo copy in a Docker sandbox and runs three ways in parallel: with no skill, with a one-line prompt, and with the skill. Each run is checked by code first and an AI judge second, then repeated. The score card compares the skill with the one-line prompt.</title>
<defs>
<marker id="sl-eval-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" fill="currentColor" stroke="none" /></marker>
</defs>
<g opacity="0.55">
<rect x="20" y="2" width="320" height="62" />
<rect x="8" y="100" width="108" height="88" />
<rect x="126" y="100" width="108" height="88" />
<rect x="20" y="224" width="320" height="72" />
<rect x="20" y="320" width="320" height="50" />
</g>
<rect x="244" y="100" width="108" height="88" stroke="rgb(var(--color-accent))" />
<g>
<path d="M180 64V78" />
<path d="M62 78H298" />
<path d="M62 78V96" marker-end="url(#sl-eval-arrow)" />
<path d="M180 78V96" marker-end="url(#sl-eval-arrow)" />
<path d="M298 78V96" marker-end="url(#sl-eval-arrow)" />
<path d="M62 188V202" />
<path d="M180 188V202" />
<path d="M298 188V202" />
<path d="M62 202H298" />
<path d="M180 202V220" marker-end="url(#sl-eval-arrow)" />
<path d="M180 296V316" marker-end="url(#sl-eval-arrow)" />
</g>
<g fill="currentColor" stroke="none" text-anchor="middle" font-size="15" font-weight="500">
<text x="180" y="28">One coding task</text>
<text x="62" y="128">No skill</text>
<text x="180" y="122">One-line</text>
<text x="180" y="140">prompt</text>
<text x="298" y="128">The skill</text>
<text x="180" y="250">Check each run</text>
<text x="180" y="342">Score card</text>
</g>
<g fill="currentColor" stroke="none" text-anchor="middle" font-size="12" opacity="0.78">
<text x="180" y="48">Same repo copy, Docker sandbox</text>
<text x="62" y="152">Agent works</text>
<text x="62" y="168">alone</text>
<text x="180" y="160">One sentence</text>
<text x="180" y="176">of advice</text>
<text x="298" y="152">Full skill</text>
<text x="298" y="168">folder</text>
<text x="180" y="272">Code checks first, then an AI judge</text>
<text x="180" y="288">Repeat the task many times</text>
<text x="180" y="360">Pass rate, cost and time vs one-line prompt</text>
</g>
</svg>

_One eval. The same task runs three ways from the same starting code, so the score can show whether the full skill beats one sentence._

### Three runs per task

Skill Lab would run every coding task three ways, from the same copy of a repository:

1. **No skill:** The agent gets only the task.
2. **A one-line prompt:** The agent gets one sentence of advice.
3. **The skill:** The agent loads the full skill folder.

In the running example, the team would run the same 20 React testing tasks all three ways. The main question is how much the skill improves on the one-line prompt.

### How a run is scored

When a run finishes, code checks come first, such as "do the tests pass?" An **AI judge** is a separate AI step that grades the result. It covers only what code cannot check.

The score card would show pass rate, cost per run and time taken. The main number is the change against the one-line prompt.

### Why tasks run many times

A coding agent can pass a task once and fail it the next time. One run proves very little. Skill Lab would repeat each task and show a pass rate with its likely range. For example, 7 passes out of 10 could mean a true rate anywhere from about 40% to 89%.

A **benchmark** is a fixed set of tasks that every version runs, so their scores can be compared. The React tests example uses a 20-task benchmark.

This score card uses made-up numbers for a "write React tests" skill:

| Agent | Change against a one-line prompt | Likely range | Result | Cost per run |
| --- | --- | --- | --- | --- |
| Agent A | +14 points | +4 to +24 | Clearly helps | $0.21 |
| Agent B | +3 points | -8 to +14 | No clear difference | $0.18 |

<svg viewBox="0 0 360 248" role="img" aria-labelledby="skill-lab-range-title" style="display: block; width: 100%; max-width: 480px; height: auto; margin-inline: auto;" fill="none" stroke="currentColor" stroke-width="1.25">
<title id="skill-lab-range-title">Made-up score card ranges compared with a one-line prompt at zero. Agent A ranges from +4 to +24 points, with an average of +14, and stays above zero, so it clearly helps. Agent B ranges from -8 to +14 points, with an average of +3, and crosses zero, so there is no clear difference.</title>
<g opacity="0.55">
<path d="M78 198H338" />
<path d="M78 198V204" />
<path d="M143 198V204" />
<path d="M208 198V204" />
<path d="M273 198V204" />
<path d="M338 198V204" />
</g>
<path d="M143 42V198" opacity="0.45" stroke-dasharray="3 3" />
<g stroke="rgb(var(--color-accent))" stroke-width="2.25">
<path d="M169 78H299" />
<path d="M169 71V85" />
<path d="M299 71V85" />
</g>
<rect x="230" y="74" width="8" height="8" fill="rgb(var(--color-accent))" stroke="none" />
<g stroke="currentColor" stroke-width="2">
<path d="M91 138H234" />
<path d="M91 131V145" />
<path d="M234 131V145" />
</g>
<rect x="158" y="134" width="8" height="8" fill="currentColor" stroke="none" />
<text x="180" y="24" fill="currentColor" stroke="none" text-anchor="middle" font-size="13" font-weight="500">Change vs one-line prompt (made-up)</text>
<g fill="currentColor" stroke="none" text-anchor="start" font-size="13" font-weight="500">
<text x="8" y="82">Agent A</text>
<text x="8" y="142">Agent B</text>
</g>
<text x="234" y="62" fill="rgb(var(--color-accent))" stroke="none" text-anchor="middle" font-size="12">+14 points, clearly helps</text>
<text x="162" y="122" fill="currentColor" stroke="none" text-anchor="middle" font-size="12" opacity="0.82">+3 points, no clear difference</text>
<g fill="currentColor" stroke="none" text-anchor="middle" font-size="12" opacity="0.78">
<text x="78" y="220">-10</text>
<text x="143" y="220">0</text>
<text x="208" y="220">+10</text>
<text x="273" y="220">+20</text>
<text x="338" y="220">+30</text>
<text x="143" y="238">same as one-line prompt</text>
</g>
</svg>

_Why ranges matter. These numbers are made up. Agent B gained 3 points on average, but its likely range dips below zero, so Skill Lab would call no winner._

When the likely range crosses zero, or stays too wide to call, the score card would say "no clear difference" instead of naming a winner.

Results from real sessions would sit beside the lab results, with their own count. They would never be mixed into the lab scores.

## Example: a team's "write React tests" skill

Here is how that team would take the skill through Skill Lab. The score card above uses made-up numbers. This walkthrough does not add more numbers.

1. **Build.** Write or import the skill. Each save becomes a numbered version. The team can compare versions or go back to an earlier one.
2. **Experiment.** Run the same 20 tasks three ways: with no skill, with a one-line prompt and with the skill. Each run starts from the same copy of a repo, in a Docker sandbox.
3. **Evaluate.** Check each run. Code checks ask whether the tests pass. An AI judge covers only what code cannot check.
4. **Score.** Run the same 20-task benchmark on version 2 and version 3. Version 3 passes more often than version 2, at the same cost.
5. **Promote.** Mark version 3 as the one to use. The client installs it for everyone on the team.
6. **Track.** In daily work, the client notes each time version 3 loads and what happened next, such as passing tests or a reverted change.
7. **Turn a failure into a test.** A real session where the skill failed becomes a new test in Evaluate, so later versions have to face it.

<svg viewBox="0 0 360 356" role="img" aria-labelledby="skill-lab-example-title" style="display: block; width: 100%; max-width: 480px; height: auto; margin-inline: auto;" fill="none" stroke="currentColor" stroke-width="1.25">
<title id="skill-lab-example-title">Running example for a write React tests skill. Version 3 passes more often than version 2 on the same 20 tasks, at the same cost. Version 3 is promoted to the team. Daily session counts stay separate from lab scores. A failed real session becomes a new test.</title>
<defs>
<marker id="sl-ex-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" fill="currentColor" stroke="none" /></marker>
<marker id="sl-ex-accent" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" fill="rgb(var(--color-accent))" stroke="none" /></marker>
</defs>
<g opacity="0.55">
<rect x="2" y="2" width="156" height="84" />
<rect x="20" y="128" width="320" height="92" />
</g>
<rect x="202" y="2" width="156" height="84" stroke="rgb(var(--color-accent))" />
<rect x="20" y="262" width="320" height="92" stroke="rgb(var(--color-accent))" />
<path d="M280 88V124" marker-end="url(#sl-ex-arrow)" />
<path d="M180 222V258" stroke="rgb(var(--color-accent))" stroke-dasharray="4 3" marker-end="url(#sl-ex-accent)" />
<g fill="currentColor" stroke="none" text-anchor="middle" font-size="15" font-weight="500">
<text x="80" y="30">Version 2</text>
<text x="280" y="30">Version 3</text>
<text x="180" y="154">Daily work</text>
<text x="180" y="288">New test</text>
</g>
<g fill="currentColor" stroke="none" text-anchor="middle" font-size="12" opacity="0.78">
<text x="80" y="52">Same 20 tasks</text>
<text x="80" y="68">Earlier version</text>
<text x="180" y="48">vs</text>
<text x="280" y="52">Passes more often</text>
<text x="280" y="68">at the same cost</text>
<text x="180" y="176">Client installs version 3</text>
<text x="180" y="192">Notes each load and outcome</text>
<text x="180" y="208">Kept apart from lab scores</text>
<text x="180" y="310">A failed session becomes</text>
<text x="180" y="326">a new test in Evaluate</text>
</g>
<text x="268" y="112" fill="rgb(var(--color-accent))" stroke="none" text-anchor="end" font-size="12">Promote version 3</text>
<text x="188" y="246" fill="rgb(var(--color-accent))" stroke="none" text-anchor="start" font-size="12">Real failure</text>
</svg>

_How a version would move from the lab into daily work. Daily counts stay separate from lab scores. A real failure becomes a new test._

## How I plan to build it

- **Web app and client:** The web app would handle editing, benchmarks and score cards. The command-line client would install the promoted skill and note daily session outcomes.
- **Any coding agent:** Each agent would get an **adapter**, a small piece of code that knows how to install a skill, run a task and report what happened. Supporting a new agent means writing one adapter. Claude Code and Codex come first. Claude Code reports which skill it loaded. Codex's docs list no event for that, so its adapter would work it out and mark the result as less certain.
- **Docker sandboxes:** Each lab run would happen in a Docker sandbox on the user's device, with none of the user's secrets and no open internet access. The sandbox is deleted afterwards.
- **Private by default:** The client keeps session records on the user's own machine. It shares counts only if the user turns that on.
- **Watch only:** The client never blocks or changes what the agent does.
- **Public scores:** Public scores would come from Skill Lab's own runs. Nobody could upload their own results.

## Still to decide

A few choices are still open:

- Whether to build on `claude plugin eval`, or only share its test file format.
- What one run will cost.
- Which agents come after Claude Code and Codex.
- The final name, and a license for the test runner and client. Both are planned as open source.

Saved for later: a public ranking of skills by measured results, support for MCP servers (tools that connect an agent to outside data), and a gateway that gives agents their skills and tools from one place.
