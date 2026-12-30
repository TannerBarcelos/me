---
title: 'CoinInsights'
description: 'A web app for people who follow cryptocurrency and want prices, price history and news for each coin in one place.'
publishDate: 'Oct 04 2022'
lane: apps
tags:
  - live
github: 'https://github.com/TannerBarcelos/Coinsights'
technologies:
  - React
  - Chart.js
  - Firebase
  - CoinGecko API
  - Bootstrap
seo:
  image:
    src: '/coin.webp'
    alt: CoinInsights page for Bitcoin with a line chart of its price over 90 days
---

![CoinInsights page for Bitcoin, with the current price, buttons for 7 to 365 days and a 90-day price chart](/coin.webp)

**Status:** A personal project from when I was learning to code, last updated in March 2024. The site is [still online](https://coininsights.vercel.app), and you need an account to see the coin pages.

## The problem

A coin's price, history and news often sit on different sites. CoinInsights puts them together.

## What it does

- **Coin list:** Shows each coin's rank, price in US dollars and market cap (the total value of all its coins).
- **Price chart:** Shows a coin's price over the last 7, 14, 30, 90 or 365 days.
- **News:** Lists recent articles about the coin you open.
- **Watchlist:** Saves the coins you pick, with their price at the time you added them.
- **Trending coins:** Shows the coins that are trending on CoinGecko, a crypto data site.

## How it's built

- **No server of my own:** The React app gets its data directly from outside services, so there is no backend to run.
- **Sign-in:** Firebase, a Google service, handles accounts and passwords, so I didn't have to store them.
- **Separate requests:** Prices and news load at the same time, and the chart still appears if the news fails.
- **Local watchlist:** The list is stored in your browser. That avoids a database, but the list doesn't follow you to another device.
