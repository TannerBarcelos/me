---
title: 'Spendaro'
description: 'A budgeting web app built on the idea of giving every dollar a job. Development is paused.'
publishDate: 'Jan 05 2024'
lane: apps
tags:
  - paused
github: 'https://github.com/tannerbarcelos/spendaro'
technologies:
  - React
  - TypeScript
  - Fastify
  - PostgreSQL
  - Redis
  - Clerk
seo:
  image:
    src: '/spendaro.webp'
    alt: Spendaro dashboard with today's totals, active budgets and a budget performance chart
---

![Spendaro dashboard with today's totals, active budgets and a budget performance chart](/spendaro.webp)

_The dashboard, shown with test data._

**Status:** Paused. I built a web app and the API (the server it talks to), and last changed the API in December 2024.

## The problem

Spendaro is for people who want to plan their money before they spend it. It uses zero-based budgeting: every dollar gets a job, such as groceries or savings, until none is left unassigned.

## What it does

- **Budgets:** Users create budgets, mark favorites and archive old ones.
- **Categories and items:** Each budget splits into categories, and money is assigned to items inside them.
- **Transactions:** Users record each transaction with an amount, a date and a description.
- **Dashboard:** One page shows active budgets, recent transactions and how much money still needs a job.

I also planned shared family budgets and an AI assistant, but didn't build them.

## How it's built

- **Web app:** I used React and TypeScript, with TanStack Router and TanStack Query to handle pages and load data.
- **API:** The server uses Fastify, a Node.js framework, and stores data in PostgreSQL. It generates its documentation from the code.
- **Rate limits:** Redis, a fast data store, counts requests so that no one can overload the API.
- **Sign-in:** Clerk, an outside service, handles accounts, so my database stores only a user ID.
