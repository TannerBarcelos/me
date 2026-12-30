---
title: 'RoamReady'
description: 'A camping trip planner for iPhone, iPad and Mac that keeps bookings, checklists and manuals available without a signal.'
publishDate: '2026-10-27'
isFeatured: true
featuredOrder: 1
lane: apps
github: 'https://github.com/TannerBarcelos/RoamReady'
technologies:
  - Swift
  - SwiftUI
  - SwiftData
  - CloudKit
  - Foundation Models
  - SQLite
tags:
  - beta
seo:
  image:
    src: '/roamready-home.webp'
    alt: Home screen showing a Big Sur camping trip and progress on the setup and teardown checklists
---

<div style="display: flex; flex-wrap: wrap; gap: 1rem; justify-content: center;">
<img src="/roamready-home.webp" alt="Home screen showing a Big Sur camping trip and progress on the setup and teardown checklists" width="720" height="1565" style="width: 30%; min-width: 140px; height: auto; margin: 0;" />
<img src="/roamready-checklist.webp" alt="Setup checklist with five steps marked complete and a tab for teardown" width="720" height="1565" style="width: 30%; min-width: 140px; height: auto; margin: 0;" />
<img src="/roamready-assistant.webp" alt="Assistant answering a question about a water heater and showing the cited passage from page 2 of the manual" width="720" height="1564" style="width: 30%; min-width: 140px; height: auto; margin: 0;" />
</div>

_Shown with sample data._

**Status:** RoamReady is in beta on TestFlight, Apple's app for testing, and testers are using it now. It will be a free download on the App Store, with no ads. RoamReady Pro unlocks the Assistant and lets you add and edit your own trips, as a monthly or yearly subscription with a one-week free trial or a one-time Lifetime purchase. To try it now, [get in touch](/contact/) for an invite.

## The problem

On my first trip with a new trailer, I arrived at dusk with no signal. My booking confirmation and the trailer's manual were in an inbox that wouldn't load, so I set up from memory. I started to unhitch before I had chocked the wheels (blocked them so they can't roll), and the trailer moved. On the way home, I wrote down every step I had missed. That list became the app's first checklist.

## What it does

- **Trips and bookings:** Stores the campground, dates, site number and confirmation.
- **Checklists:** Gives each trip setup and teardown lists that match your trailer or RV.
- **Documents:** Keeps manuals, insurance and registration on your device.
- **Assistant:** Answers questions from your own manuals and shows the page each answer came from.
- **Camp Finder and weather:** Finds campgrounds and shows the forecast for your trip.
- **Memories:** Saves photos, site notes and whether you would go back.

![RoamReady on an unfolded iPhone Duo, with the trip list beside the booking and checklist details](/roamready-duo.webp)

## How it's built

- **Native Apple app:** I wrote it in Swift and SwiftUI. It has no server and needs no account.
- **Offline first:** Your data is stored on the device. If iCloud is on, it also syncs to your private iCloud storage.
- **Private AI:** The Assistant runs on Apple's on-device model. It doesn't send your questions or documents to an outside AI service.
- **Document search:** The app searches by exact words and by meaning, and checks that a document hasn't changed before citing it.
- **Tests:** Automated tests cover the main rules and measure how well the Assistant finds answers in documents.
