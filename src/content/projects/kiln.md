---
title: 'Kiln'
description: 'A planned open platform for developers who need to build, test, deploy and run AI agents in production.'
publishDate: 'Aug 01 2026'
lane: ai
tags:
  - planned
github: 'https://github.com/tannerbarcelos/kiln'
---

**Status:** Planned. The repository holds only a README, and I am still working out the design.

## The problem

An AI agent is software that uses an AI model to decide what to do and then act. Getting one to work in a demo is the easy part. Testing it, deploying it and controlling what it may do are harder. Those steps often live in separate tools that don't share information.

## What it will do

Kiln will cover six steps in one platform:

- **Build:** Agents will share one project structure.
- **Evaluate:** Tests will score an agent's behavior against set criteria and block changes that make it worse.
- **Package:** Each agent will be bundled so it runs the same way everywhere.
- **Deploy:** Packaged agents will ship through one repeatable process.
- **Govern:** The platform will enforce permissions, policies and approvals.
- **Operate:** Developers will be able to watch running agents, trace failures and step in.

## How I plan to build it

- **Open choices:** Kiln will not require a particular model provider, agent framework or host.
- **Controls from the start:** Governance and monitoring will be part of the first design.
