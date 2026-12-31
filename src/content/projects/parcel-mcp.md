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

**Status:** Live as my personal connector for Claude and Claude Code. I run it for one user, because Parcel's API is meant for people checking their own deliveries. To use it yourself, [set up your own copy](#how-to-use-it).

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

You run your own copy, so your Parcel key stays in your own Cloudflare account. Setup has two parts: publish the server, then connect Claude or ChatGPT to it.

### Before you start

You need:

- **Parcel Premium:** Only Premium users can make an API key, the code that lets another program read your deliveries. Make one at [web.parcelapp.net](https://web.parcelapp.net).
- **A Cloudflare account:** Cloudflare runs the server. Its [free plan](https://developers.cloudflare.com/workers/platform/pricing/) includes the storage the server uses.
- **Three programs:** Install [Git](https://git-scm.com/downloads), [Bun](https://bun.sh) and [Node.js](https://nodejs.org) 22.19 or later.
- **A Mac or Linux terminal:** On Windows, use [WSL](https://learn.microsoft.com/windows/wsl/install), which runs Linux inside Windows.

### Set up your server

1. Download the code and open its folder.

   ```sh
   git clone https://github.com/TannerBarcelos/parcel-mcp.git
   cd parcel-mcp
   ```

2. Install the packages it needs.

   ```sh
   bun install
   ```

3. Sign in to Cloudflare. This command opens a page in your browser.

   ```sh
   bunx wrangler login
   ```

4. Find your subdomain, the name that comes before `.workers.dev` in your server's address. In the [Cloudflare dashboard](https://dash.cloudflare.com), open **Workers & Pages** and look for **Your subdomain**.

5. Put your subdomain in the settings files. Change `YOUR-SUBDOMAIN` to your own before you run this.

   ```sh
   perl -pi -e 's/[\w-]+(?=\.workers\.dev)/YOUR-SUBDOMAIN/g' workers/auth/wrangler.jsonc workers/mcp/wrangler.jsonc
   ```

6. Create the storage for sign-ins. This command also saves the storage's ID in the settings file.

   ```sh
   bunx wrangler kv namespace create OAUTH_KV --binding OAUTH_KV -c workers/auth/wrangler.jsonc
   ```

7. Create a secret, a random value that lets the server label your data without showing your key. Run this once, because a new secret resets your saved deliveries and request counts.

   ```sh
   openssl rand -base64 32 | bunx wrangler secret put ACCOUNT_ID_SECRET -c workers/auth/wrangler.jsonc
   ```

   The command says that it is creating a Worker, a program that runs on Cloudflare. That is expected.

8. Publish the server. You can ignore a warning that the Worker was last updated by the script API.

   ```sh
   bun run deploy
   ```

9. Check that it works. Use your own subdomain here too.

   ```sh
   curl https://parcel-mcp.YOUR-SUBDOMAIN.workers.dev/health
   ```

   You should see `{"ok":true}`. A new address can take a few minutes to start working.

This is the server address you give to Claude or ChatGPT:

```text
https://parcel-mcp.YOUR-SUBDOMAIN.workers.dev/mcp
```

### Connect Claude

These steps work on the web and in the desktop app. On a Team or Enterprise plan, an Owner has to add the connector first.

1. Open [Customize > Connectors](https://claude.ai/customize/connectors).
2. Select **Add custom connector**. If you see only **Add**, select that first.
3. Paste your server address and select **Add**.
4. If your server's sign-in page doesn't open, select **Connect**.
5. Paste your Parcel API key. To let Claude read deliveries but not add them, clear **Also let it add packages to Parcel**.
6. Select **Connect**.

To test it, start a new chat and ask "What packages are arriving today?"

### Connect Claude Code

1. Add the server, with your own subdomain in the address.

   ```sh
   claude mcp add --transport http --scope user parcel https://parcel-mcp.YOUR-SUBDOMAIN.workers.dev/mcp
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
4. Under **Connection**, paste your server address.
5. For authentication, choose **OAuth**, which lets you sign in on your own server's page.
6. Read the risk warning. If you accept it, select **I understand and want to continue**.
7. Select **Create as a plugin**.
8. When your server's sign-in page opens, paste your Parcel API key and select **Connect**.
9. Install the plugin, then start a new chat.
10. Type `@`, select **Parcel** and ask "What packages are arriving today?"

If ChatGPT reports a 403 error, your server is refusing requests from chatgpt.com. Allow them and publish again:

```sh
perl -pi -e "s/= \['localhost'/= ['chatgpt.com', 'localhost'/" workers/mcp/src/index.ts
bun run deploy
```

### Keep it working

Each connection lasts 30 days. After that, connect again with your Parcel API key.
