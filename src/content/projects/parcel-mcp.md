---
title: 'Parcel MCP'
description: 'A server that lets Claude look up and add deliveries in the Parcel package-tracking app.'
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
seo:
  image:
    src: '/parcel-mcp-sign-in.webp'
    alt: Parcel MCP sign-in page with an empty Parcel API key field
---

<img src="/parcel-mcp-sign-in.webp" alt="Parcel MCP sign-in page with an empty Parcel API key field" width="1152" height="1292" style="width: 100%; max-width: 480px; height: auto; margin-inline: auto;" />

_The sign-in page, running on my computer with a sample app._

**Status:** Live as my personal connector for Claude and Claude Code. I run it for one user, because Parcel's API is meant for people checking their own deliveries. To use it yourself, [follow these directions](https://github.com/TannerBarcelos/parcel-mcp/blob/main/usage.md).

## The problem

I track my packages in [Parcel](https://parcelapp.net) and wanted to ask Claude about them instead of opening the app. Parcel's API, the service that lets other programs request its data, allows only 20 reads an hour and 20 new deliveries a day. If Claude called it for every question, it could use that up quickly.

## What it does

- **List deliveries:** Shows active or recent packages.
- **Arriving today:** Shows what is out for delivery, expected today or already delivered today.
- **Look up a carrier:** Finds the carrier's code and says whether it needs a postal code or an email address.
- **Add a delivery:** Adds a package, if the user allowed changes when they connected.

## How it's built

- **Standard protocol:** The server uses MCP (Model Context Protocol), a common way to give AI models tools.
- **Saved copies:** It answers from a stored copy when that copy is under 5 minutes old for active deliveries, or under 15 minutes old for recent ones.
- **Request budget:** It caps requests at 16 reads an hour and 18 adds a day to leave room for other apps. When the read budget runs out, it returns an older copy if one exists.
- **Checks first:** Before using an add request, it checks that it supports the carrier and that any required postal code or email is present.
- **Separate sign-in:** I enter my Parcel key on a separate sign-in page outside the chat.

## How to use it

Follow these directions to use it: [usage.md](https://github.com/TannerBarcelos/parcel-mcp/blob/main/usage.md) in the Parcel MCP repository. That file has the steps to run the server on your computer, publish it on Cloudflare, and connect Claude, Claude Code or ChatGPT.
