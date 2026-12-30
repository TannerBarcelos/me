---
title: 'Seeker'
description: 'A planned iPhone podcast app for people who follow many subjects, with separate queues and search by meaning.'
publishDate: 'Apr 14 2026'
lane: apps
archived: true
tags:
  - paused
github: 'https://github.com/tannerbarcelos/seeker'
technologies:
  - Swift
  - SwiftUI
---

**Status:** On the back burner. I have written the product requirements and set up the Xcode project, but no features are built yet.

## The problem

Many podcast apps put every episode in one queue. Playing something new can push out what you had lined up. Search has a similar limit: it matches words in titles, so you can't describe the kind of episode you want.

## What it will do

- **Separate queues:** You will create a queue for each interest, and changes to one will never affect another.
- **Search by meaning:** You will describe an episode in your own words and get matches that use different ones.
- **Saved position:** Each queue will keep its place, and each episode will resume where you stopped.
- **Queue suggestions:** An optional setting will suggest a queue for a new episode, and you will confirm or dismiss it.

## How I plan to build it

- **Native app:** I will use Swift and SwiftUI, Apple's tools for building iPhone apps.
- **Shared progress:** An episode in two queues will have one resume point, while each queue keeps its own order.
- **Local storage:** Queues will be stored on the phone, so the first version will need no account.
- **Embeddings for search:** Episode descriptions will become embeddings, lists of numbers that represent meaning, which can be compared with a request.
