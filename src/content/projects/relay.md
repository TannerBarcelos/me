---
title: 'Relay'
description: 'A planned Mac app for developers who run several coding agents: one inbox that shows which sessions need a person now.'
publishDate: 'Aug 04 2026'
lane: apps
archived: true
tags:
  - paused
github: 'https://github.com/tannerbarcelos/relay'
technologies:
  - Swift
  - SwiftUI
---

**Status:** On the back burner. The repository holds the product documents I wrote. There is no code yet.

## The problem

Coding agents are AI tools that write and change code. Their work is spread across terminal windows, editor extensions and separate repositories. A developer who runs several at once has to remember which ones finished, failed or stopped to wait for an answer.

## What it will do

- **Inbox:** Relay will list only the sessions that need a person now, not every event.
- **Context:** Each item will say what happened, which project it belongs to and why it needs attention.
- **Actions:** The developer will be able to approve, reject, retry or continue work from an item.
- **Grouping:** Related events from one task will become one item where possible.

## How I plan to build it

- **Native Mac app:** I plan to use Swift and SwiftUI, Apple's language and interface toolkit, so the app follows Mac conventions.
- **Fixed priority rules:** Simple rules, not an AI model, will order the inbox, so people can see why an item comes first.
- **Local first:** Code and session history will stay on the Mac unless the user turns on a remote feature.
- **One agent first:** The first version will support a single coding agent, to prove the whole workflow before adding more.
