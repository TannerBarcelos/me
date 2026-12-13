---
title: 'Parcel MCP'
description: 'An MCP server that lets Claude read and add deliveries in the Parcel tracking app, run on Cloudflare Workers with OAuth, per-key caching, and quota budgeting.'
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
  - Bun
seo:
  description: 'Parcel MCP — a remote MCP server for the Parcel delivery tracker, on Cloudflare Workers with OAuth, caching, and quota budgeting.'
---

**Project Overview:**
[Parcel](https://parcelapp.net) is where all my packages live, and I wanted to ask Claude "what's arriving today?" instead of opening the app. Parcel has an API, but it's small and strict: 20 reads an hour and 20 adds a day per key. An agent that calls a tool every time it's curious would burn through that before lunch.

Parcel MCP is a remote MCP server that sits between Claude and that API. It connects as a custom connector in Claude and Claude Code, and it's built around the quota rather than around the endpoints: every tool call is answered from cache when it can be, and spends a real Parcel request only when it has to.

## Tools

| Tool | Does | Parcel quota |
| --- | --- | --- |
| `list_deliveries` | Active or recent deliveries, trimmed for tokens | 0 on a cache hit, 1 read on a miss |
| `arriving_today` | Out for delivery or expected today, plus delivered today, in the user's time zone | same as `list_deliveries` |
| `lookup_carrier` | Carrier code by name, and whether it needs a postcode or email | none |
| `add_delivery` | Adds a package (only with the `mcp:write` scope) | 1 add, after every local check |

## Architecture

- **Two Workers.** An OAuth authorization server collects each user's Parcel API key on its own `/authorize` page, so the key never passes through the chat. The MCP Worker is the resource server, and validates tokens over an RPC binding to the auth Worker.
- **One Durable Object per key.** `ParcelAccount` holds the cache and the quota ledger. Active deliveries are cached for 5 minutes and recent ones for 15, and when the hourly limit is used up the server returns a stale copy instead of an error.
- **Headroom on purpose.** The server spends at most 16 reads and 18 adds of Parcel's 20, leaving room for the key's other integrations.
- **Checks before spending.** `add_delivery` validates the carrier, tracking number, and required postcode or email locally, so a bad call never costs one of the day's adds.
- **Output shaped for tokens.** The Parcel client trims responses down to what an agent needs before they reach the context window.

## Technology Stack

- **Runtime:** Cloudflare Workers and Durable Objects, with KV for OAuth state
- **Protocol:** Model Context Protocol over streamable HTTP, behind OAuth 2.1 with scoped read and write access
- **Language:** TypeScript, with Zod schemas for every Parcel payload
- **Tooling:** Bun workspaces; `bun test` for the Parcel package and Vitest in `workerd` for both Workers, plus a contract test and an end-to-end run against the deployed server that each spend at most one real read

## Status

_Live and in daily use as a personal connector. Parcel's API is meant for Premium users reaching their own deliveries, so this deployment serves one user._
