---
title: 'AIOS Console'
description: 'Internal web app for the Visa teams that deploy, monitor and roll back fraud models across multiple data centers.'
publishDate: '2026-10-27'
isFeatured: true
featuredOrder: 3
lane: ai
isWorkProject: true
technologies:
  - React
  - TypeScript
  - Go
tags:
  - live
---

**Status:** AIOS Console is in use at Visa. I built this at work, so some details are left out for confidentiality.

## The problem

Fraud models on Visa's AI platform (AIOS) score more than 10 million transactions a day. Putting a new model version into production took about 45 minutes of coordinated work across several teams. Each team had its own tools and its own view of the platform. When a model misbehaves, teams need to roll it back or move traffic away from it quickly.

## What it does

- **Deploy and roll back:** Teams send a model version to one or more data centers and can undo it in a single step.
- **Traffic switching:** Teams move traffic between versions and data centers, with canary releases (small share first) and failover (switching to a backup).
- **Monitoring:** Live dashboards show model and service health next to the deployment that caused any change.
- **Approvals and audit trail:** The audit trail, a history of changes, shows every model version, who changed what and when, and the approvals.

## How it's built

- **Frontend:** The part people see and click is a web app written in React and TypeScript.
- **Backend:** The server behind it is written in Go.
- **One workflow:** Release automation, monitoring and traffic switching are parts of the same deployment process.

## My role

I was the tech lead. I owned the architecture and a large share of the code, and I led the team through delivery.

## Results

Deployments went from about 45 minutes to 5, a cut of about 89%. Teams that used separate tools now share one view of the platform.
