---
title: 'CoinInsights'
description: 'A static web app for checking crypto prices, price history charts and a local watchlist, with no account needed.'
publishDate: 'Oct 04 2022'
lane: apps
tags:
  - live
liveUrl: 'https://coininsights.pages.dev'
github: 'https://github.com/TannerBarcelos/Coinsights'
technologies:
  - React
  - TypeScript
  - Vite
  - Cloudflare Pages
  - CoinLore API
seo:
  image:
    src: '/coininsights-prices.webp'
    alt: CoinInsights desktop prices screen showing the top gainers, top losers and the top 100 coins ranked by CoinLore
---

<img src="/coininsights-prices.webp" alt="CoinInsights desktop prices screen showing the top gainers, top losers and the top 100 coins ranked by CoinLore" width="1440" height="900" />

**Status:** Live. I first built this while learning to code and rebuilt it in December 2026.

## The problem

The old version blocked phones and needed a sign-in. I rebuilt it to work on phones, in light and dark mode, with no account.

## What it does

- **Top 100 coins:** Shows the 100 largest coins as ranked by CoinLore, with price, 24-hour and 7-day change, sorting, and the day's top gainers and losers.
- **Search and coin pages:** Search by name or ticker. Each coin page has a price chart for 24 hours, 7, 30, 90 days and 1 year, plus the 1-year high and low.
- **Local watchlist:** Kept in your browser with no account needed. It does not follow you to another device.

<img src="/coininsights-coin-phone.webp" alt="CoinInsights on a phone showing the Bitcoin page with its current price, range buttons and 7-day price chart" width="750" height="1624" style="width: 100%; max-width: 300px; height: auto; margin: 1.5rem auto;" />

## How it's built

- **Static site:** Built with React 19, TypeScript and Vite on Cloudflare Pages. There is no server and no API keys to protect.
- **Hand-written SVG chart:** The price chart is plain SVG, works with a keyboard, and uses no chart library.
- **Checked numbers:** I compared CoinLore's prices with CoinGecko's and left out market cap and trading volume, because they didn't match well enough.
