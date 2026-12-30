---
title: 'Parcel MCP'
description: 'A server that connects Claude to the Parcel package-tracking app, so I can ask what is arriving today.'
publishDate: 'Dec 13 2026'
lane: ai
tags:
  - live
github: 'https://github.com/tannerbarcelos/parcel-mcp'
technologies:
  - TypeScript
  - Cloudflare Workers
  - Durable Objects
  - MCP
  - OAuth
  - Zod
---

**Status:** Live as my personal connector in Claude and Claude Code. It serves one user, because Parcel's API is meant for people checking their own deliveries.

## The problem

I track my packages in [Parcel](https://parcelapp.net) and wanted to ask Claude about them instead of opening the app. Parcel's API, the service that lets other programs request its data, allows only 20 reads an hour and 20 new deliveries a day. An AI agent that calls it for every question could use that up quickly.

## What it does

- **List deliveries:** Shows active or recent packages.
- **Arriving today:** Shows what is out for delivery, expected today or already delivered today.
- **Look up a carrier:** Finds the carrier's code and says whether it needs a postcode or an email address.
- **Add a delivery:** Adds a package, if the user allowed changes when they connected.

## How it's built

- **Standard protocol:** The server uses MCP (Model Context Protocol), a common way to give AI models tools.
- **Saved copies:** It answers from a stored copy when that copy is under 5 minutes old for active deliveries, or 15 for recent ones.
- **Request budget:** It stops at 16 reads an hour and 18 adds a day, which leaves room for other apps that use the same key. After that, it returns the older copy instead of an error.
- **Checks first:** It checks the carrier and any required postcode or email before it spends one of the day's adds.
- **Separate sign-in:** A second program collects the user's Parcel key on its own page, so the key never passes through the chat.
