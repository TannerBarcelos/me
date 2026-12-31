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

**Status:** Live. I host the server and use it with Claude and Claude Code. If you have Parcel Premium, you can [connect your own agent](#how-to-use-it).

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
- **Separate sign-in:** Each person enters their own Parcel key on a separate sign-in page outside the chat.

## How to use it

You connect your agent, such as Claude or ChatGPT, to the server I host. There is nothing to install. You sign in with your own Parcel key, so your agent sees only your deliveries.

### Before you start

You need a Parcel API key, the code that lets another program read your deliveries. Only Parcel Premium users can make one. Make yours at [web.parcelapp.net](https://web.parcelapp.net).

You also need the server address:

```text
https://parcel-mcp.barcelos-m-tanner.workers.dev/mcp
```

### Connect Claude

These steps work on the web and in the desktop app. On a Team or Enterprise plan, an Owner has to add the connector first.

1. Open [Customize > Connectors](https://claude.ai/customize/connectors).
2. Select **Add custom connector**. If you see only **Add**, select that first.
3. Paste the server address and select **Add**.
4. If the Parcel sign-in page doesn't open, select **Connect**.
5. Paste your Parcel API key. To let Claude read deliveries but not add them, clear **Also let it add packages to Parcel**.
6. Select **Connect**.

To test it, start a new chat and ask "What packages are arriving today?"

### Connect Claude Code

1. Add the server.

   ```sh
   claude mcp add --transport http --scope user parcel https://parcel-mcp.barcelos-m-tanner.workers.dev/mcp
   ```

2. Sign in. Paste your Parcel API key on the page that opens.

   ```sh
   claude mcp login parcel
   ```

3. Check the connection. You should see `Connected` next to `parcel`.

   ```sh
   claude mcp list
   ```

### Connect ChatGPT

These steps follow [OpenAI's guide](https://developers.openai.com/api/docs/guides/custom-mcp-server). The server passes a test that copies ChatGPT's sign-in, but it has not been confirmed in ChatGPT itself.

[OpenAI lists](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt) the Pro, Business, Enterprise and Edu plans for this, on the web only. On Pro, ChatGPT can read your deliveries but can't add one. On the other plans, an admin may have to add the server.

1. Open [ChatGPT Plugins](https://chatgpt.com/plugins).
2. Select the plus button, then **Add custom MCP server**.
3. Enter `Parcel` as the name.
4. Under **Connection**, paste the server address.
5. For authentication, choose **OAuth**, which lets you sign in on the server's own page.
6. Read the risk warning. If you accept it, select **I understand and want to continue**.
7. Select **Create as a plugin**.
8. When the Parcel sign-in page opens, paste your Parcel API key and select **Connect**.
9. Install the plugin, then start a new chat.
10. Type `@`, select **Parcel** and ask "What packages are arriving today?"

### What happens to your key

My server stores your key in encrypted form and uses it only to answer your agent's requests. Each connection lasts 30 days. After that, connect again with your key. If you remove the connector sooner, the stored key may stay until those 30 days are over.
