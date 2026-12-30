---
title: 'BI Secretary'
description: An internal chat app that lets business users at Visa ask questions about business data in everyday language.
publishDate: 'Jan 02 2024'
lane: apps
tags:
  - live
isWorkProject: true
technologies:
  - React
  - TypeScript
  - Python
  - Flask
seo:
  image:
    src: '/bi_secretary.webp'
    alt: A chat where a user asks a question about business data and gets a table back
---

![A chat where a user asks a question about business data and gets a table back](/bi_secretary.webp)

**Status:** Deployed to business users inside Visa. I worked on it as part of my job there, so some details are left out for confidentiality.

## The problem

Without this app, getting answers from business data means writing SQL, the language used to query databases, or using data visualization tools. Both take time to learn. BI Secretary lets business users ask for the data in a chat instead.

## What it does

- **Questions:** Users type a question in everyday language and get an answer in the chat.
- **Topics:** Questions can cover business metrics, trends, and performance.
- **Charts:** The app can turn the results into charts and graphs.
- **Dashboards:** Users can explore the data in interactive dashboards.

## How it's built

- **User interface:** The part people see and use is built with React, TypeScript, and Visa's internal design components.
- **Server:** The part that runs behind the scenes uses Python, Flask (a Python web framework), and Visa's own data processing tools.
- **Data:** The data is stored in Apache Hadoop, Hive, and HBase, which are systems for large data sets, on Visa's internal data platform.

## My role

I built the user interface. Others built the server and data systems.
