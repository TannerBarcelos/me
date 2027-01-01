---
title: About me
seo:
  description: Senior software engineer at Visa building AI products, self-serve web apps, and native Apple apps.
about:
  headline: I build AI products, self-serve web apps, and native Apple apps.
  intro:
    - I’m Tanner, a senior software engineer on Visa’s AI Studio team. I’ve built web products at Visa and Scalable Commerce, from the first Figma sketches to the APIs behind them.
    - Outside work, I build native Apple apps and tools for AI coding agents. I keep my technical reading on my [bookshelf](/reads/shelf/technical/), and track fiction, coffee, camping, and training on the [life side](/life/).
  facts:
    - label: Role
      value: Senior Software Engineer
    - label: Team
      value: AI Studio, Visa
    - label: Based in
      value: San Jose, CA
    - label: Shipping since
      value: '2021'
  metrics: []
  focus:
    - title: AI products and workspaces
      body: I build interfaces that let data scientists, engineers and leaders explore models and run AI workflows on their own.
      projects:
        - bi-secretary
    - title: Release and operations tools
      body: I build web apps that guide teams through deploying and running platform components and models.
      projects:
        - aios-console
    - title: Tools for AI agents
      body: I build Model Context Protocol (MCP) servers that connect AI agents to everyday services.
      projects:
        - parcel-mcp
    - title: Native Apple apps
      body: I build offline SwiftUI apps for iPhone, iPad, and Mac. My camping planner, RoamReady, is available on the App Store.
      projects:
        - roamready
  principles:
    - title: Own the product end to end
      body: I work with product and design from the first mockup through the production release.
    - title: Work across the stack
      body: I build the interface and the APIs behind it, so I can fix problems where they start.
    - title: Keep interfaces accessible and fast
      body: Keyboard navigation, screen-reader support and fast data loading are part of every release.
    - title: Build with AI deliberately
      body: I start with a spec, use Claude Code, Cursor and Codex, and review every change before it ships. See [my stack](/stack/).
  experience:
    - company: Visa
      role: Senior Software Engineer
      period: Feb 2022 – Present
      location: Foster City, CA
      groups:
        - title: AI Studio
          detail: Visa’s AI workspace for data scientists, engineers and leaders · Leads a 3-engineer pod
          highlights:
            - "Designed and built AI Studio’s self-serve batch deployment experience, from React UI to Java APIs over a partner deployment service, with runs, pausing and per-stage logs; cut a 1–2 week manual process to about 15 minutes."
            - "Owned AI Studio’s Model Catalog from design to Java APIs, giving executives and model owners one place for each model’s metadata, business-level explainer and performance, so leaders no longer wait weeks for dashboards."
            - "Moved AI Studio from plain fetch to TanStack Query with caching and preloading, cutting large data loads by about 83% and cached p99 loads by 99%, with Lighthouse LCP under 2.5 s and CLS under 0.1."
            - "Built the metrics agent, a generative UI chat (React, CopilotKit, Java APIs) that turns plain-language questions into charts and saved dashboards, so users no longer write queries or file tickets for dashboards."
        - title: AiOS Console
          detail: release and operations console for Visa’s real-time fraud platform
          highlights:
            - "Led UI, design and full-stack development of AiOS Console with 4 engineers: a React app over a layered Go GraphQL API that about 300 engineers use to release and operate Visa’s real-time fraud scoring platform."
            - "Designed and built AiOS Console’s self-serve release flow (React over a Go GraphQL API), replacing hand-typed commands with one guided flow; average release time fell 40%+."
        - title: Cross-team impact
          highlights:
            - "Set frontend architecture across 6 teams and drove the decision to consolidate scattered apps into one product on a micro-frontend architecture."
            - "Took AI Studio and AiOS Console through Visa’s accessibility certification."
            - "Introduced AI-assisted, spec-driven development (Claude Code, Cursor, Codex) and coached 4 engineers on it."
    - company: Scalable Commerce
      role: Frontend Engineer
      period: Apr 2021 – Feb 2022
      location: Santa Barbara, CA
      highlights:
        - "Redesigned and rebuilt the product’s onboarding funnel and core workflows with product and design, increasing retention 18% and adding $200K+ in ARR."
        - "Built real-time CRM tools in React and TypeScript over WebSockets, handling 10,000+ support workflows a day without dropped frames."
        - "Moved the team from weekly releases to daily deploys by modularizing the codebase and adding CI test gates."
  education:
    school: California State University, East Bay
    degree: B.S. Computer Science
    year: '2021'
---
