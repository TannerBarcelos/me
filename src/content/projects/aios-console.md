---
title: 'AIOS Console'
description: 'Internal web app that Visa teams use to deploy and run the platform behind real-time fraud scoring.'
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

Visa's AI platform (AIOS) runs more than 10 million fraud checks a day around the world. Each score has to come back in under 100 milliseconds, and the platform aims to be available 99.9999% of the time. That depends on many components, not only the models, and different teams build them. Releasing a change took about 45 minutes of coordinated work, because each team had its own tools and its own view of the platform.

## What it does

- **Deploy the whole platform:** Teams use it to release the components they build, as well as the models:
  - Kubernetes deployments for the services that produce the scores
  - Flink jobs that compute and update the models' input data as events stream in
  - Nomad jobs for the custom reverse proxy and load balancers that route traffic across data centers
- **Run it in production:** Reliability engineers scale, roll back and remove components, and switch traffic between versions and data centers.
- **Monitoring:** Live dashboards show model and service health next to the deployment that caused any change.
- **Approvals and audit trail:** The audit trail, a history of changes, shows every version, who changed what and when, and the approvals.

## How it's built

- **Frontend:** The part people see and click is a web app written in React and TypeScript.
- **Backend:** The server behind it is written in Go.
- **One workflow:** Release automation, monitoring and traffic switching are parts of the same deployment process.

## My role

I was the tech lead. I owned the architecture and a large share of the code, and I led the team through delivery.

## Results

Deployments went from about 45 minutes to 5, a cut of about 89%. Teams that used separate tools now share one view of the platform.
