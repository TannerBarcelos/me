---
title: 'Coffee Connection'
description: 'A class project that helps people find coffee shops in any city.'
publishDate: 'Apr 22 2021'
lane: apps
tags:
  - live
github: 'https://github.com/TannerBarcelos/coffee-connection-client'
technologies:
  - React
  - Node.js
  - Express
  - MongoDB
  - Yelp API
seo:
  image:
    src: '/coffee_connection.webp'
    alt: Coffee Connection search results with a city search box and three coffee shop cards
---

![Coffee Connection search results with a city search box and three coffee shop cards](/coffee_connection.webp)

**Status:** I built this for a graduate web development course at CSU East Bay in 2021 and reworked it in 2023. It is [still online](https://coffee-connection.vercel.app).

## The problem

In a new place, it takes time to find a good coffee shop and see how far away it is. Coffee Connection lists nearby shops with their ratings and distance.

## What it does

- **Search:** Lists coffee shops in the city you enter or near your current location.
- **Shop cards:** Shows each shop's photo, address, distance and star rating.
- **Sorting:** Orders the results by rating, name or distance.
- **Yelp link:** Opens the shop's page on Yelp, where the reviews are.

## How it's built

- **Two parts:** The pages are built with React. They call a separate server that I wrote with Node.js and Express.
- **Yelp data:** The server gets the shop details from Yelp's API, a service that lets other programs request its data.
- **Accounts:** User accounts are stored in MongoDB, a database. Passwords are hashed (stored in scrambled form).
