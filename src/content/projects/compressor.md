---
title: 'Compressor'
description: 'A planned command-line tool that trims noisy command output for developers who use AI coding agents.'
publishDate: 'Aug 01 2026'
lane: ai
tags:
  - planned
github: 'https://github.com/tannerbarcelos/compressor'
technologies:
  - TypeScript
  - Effect
  - Bun
---

**Status:** Planned. No code exists yet. I am working out the design and how to test it.

## The problem

Coding agents, AI tools that write and change code, read the output of the tests, installs and builds they run. Most of it is noise, but the agent still pays for it in tokens, the units of text a model reads. Cutting output by length alone can remove the error the agent needs.

## What it will do

- **Wrap commands:** You will run a command through Compressor, and the agent will read the filtered output.
- **Keep what matters:** Failures, summaries, counts and details that help find the cause will stay.
- **Adjust the filtering:** A setting will control how much gets removed.

## How I plan to build it

- **Filters by command type:** Test runners, package managers, build tools and Git will get separate filters, because each produces different noise.
- **TypeScript and Effect:** Effect, a TypeScript library, will track errors and connect the filtering steps.
- **One file to install:** Bun, a JavaScript toolkit, will compile the tool into a single program, with no separate runtime to install.
