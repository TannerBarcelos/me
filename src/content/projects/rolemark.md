---
title: 'RoleMark'
description: 'A web app that scores a resume against a job description and helps job seekers tailor it. I am rebuilding it from scratch.'
publishDate: 'Mar 29 2025'
lane: apps
tags:
  - in-progress
isFeatured: true
featuredOrder: 2
github: 'https://github.com/tannerbarcelos/rolemark'
technologies:
  - TanStack Start
  - React
  - TypeScript
  - Cloudflare Workers
  - PostgreSQL
  - Better Auth
seo:
  image:
    src: '/rolemark-first-version.webp'
    alt: RoleMark dashboard from the first version, with resume match scores and a score breakdown
---

![RoleMark dashboard with two scored resumes and a score breakdown by category](/rolemark-first-version.webp)

_The first version's dashboard, shown with sample data._

**Status:** The first version shipped but is no longer running. I am rewriting it from scratch. So far, the new version has only Google sign-in and a basic account page.

## The problem

A resume that suits one job may not suit the next. Many employers also use an applicant tracking system, software that collects and sorts applications. Job seekers have to work out what each job description asks for, then edit their resume to match.

## What it does

The first version had these features, and the rewrite will bring back the core ones:

- **Scoring:** It compared a resume with a job description and gave a score with feedback.
- **Tailoring:** It used AI to write a version of the resume for a specific role.
- **Cover letters:** It drafted a letter in a tone the user chose.
- **Organization:** It grouped applications by company and kept earlier resume versions.

## How it's built

- **New foundation:** I replaced Next.js and Supabase with TanStack Start, a React framework, and a PostgreSQL database.
- **One platform:** The rewrite is built for Cloudflare Workers, which also provides the AI models. That leaves fewer vendor accounts and keys to manage.
- **Swappable AI model:** The model name is a setting, so I can change it without touching feature code.
- **Private data:** Every server function that reads user data checks the sign-in itself, because protecting only the page would leave the data exposed.
- **Tests:** A pull request fails if tests cover less than 90% of the lines it changes.
