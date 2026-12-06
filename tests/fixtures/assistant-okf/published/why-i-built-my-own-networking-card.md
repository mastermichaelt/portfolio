---
title: Why I built my own networking card
tags:
  - ai
  - webdev
  - programming
notion_page: https://app.notion.com/p/4076cffaff9c81e98d83d664e89c03da
format: dev.to
project: General
devto_article_id: 5171339
devto_api_url: https://dev.to/michaeltruong/why-i-built-my-own-networking-card-3jja
last_devto_sync: 2026-12-03T03:15:00.000Z
devto_draft_url: https://dev.to/michaeltruong/why-i-built-my-own-networking-card-1a1p-temp-slug-338801?preview=ef24d05e34a110b6d8fe9197dc225b85d02de02d9e8a35fe4694678ddb1d2301a74ebf75a63badc2eb24a4b3ab85bd6af2fbc280e19f8fce4156e58b
---

# Why I built my own networking card

<!--
Arc: tenure employment-record LinkedIn → deliberate job-search presence → meetup underprepared → Chrome QR adequate → want installed personal app → /connect page + no browser bars (card and profile links) → manifest split → illustrated/standard QR toggle → new-year preparation close.
Do not name former employer; do not claim the card beats Chrome QR; do not imply in-room success.
Evidence trace (mastermichaelt/portfolio): #87 plan (no SW/offline v1), #88 app/(site) shell split, #89 /connect + QR,
#90 connect.webmanifest, #91 illustrated QR toggle, #92 manifest.webmanifest precedence, #93 maskable + icon simplify,
tests/connect-manifest.test.ts, lib/connect.ts.
-->

I spent years at the same company and gave very little thought to how I came across outside work. My LinkedIn profile was basically an employment record: I updated titles as they changed and never got around to filling in the role descriptions.

Since I started looking for my next role, I've put more effort into building my online presence and writing engineering articles on dev.to.

At a previous meetup, four people asked for my contact details. I was spelling URLs and hunting for my profile on LinkedIn while they waited. **I felt underprepared.**

Chrome can already help. Open your profile in the browser, use Share, and generate a QR code you can download as an image. If all you need is a scannable LinkedIn link in your pocket, that may be enough without building anything.

What I had in mind was closer to an installed app I could launch from my Home Screen: personal and seamless.

## Making it feel like an app

I built [`/connect`](https://michaeltruong.ai/connect) as a dedicated route with its own layout, dropping the site navigation and footer so the whole screen could be the card.

From that screen I keep my [LinkedIn](https://www.linkedin.com/in/michael-truong-dev), [GitHub](https://github.com/mastermichaelt), and [portfolio](https://michaeltruong.ai/) links one tap away.

Getting the card to install as its own app took a little more work. I expected `/connect`'s manifest to control the install, but in production the root site manifest still won. The icon picked up portfolio branding and behavior I did not want.

Splitting manifests fixed that. The main site keeps one file; `/connect` ships `connect.webmanifest` with `display: standalone`, `start_url` and `scope` pinned to `/connect`, and launcher icons labeled "Connect."

Once installed on my Android phone, I could launch the card directly from my Home Screen and navigate to my professional profiles without the browser bars reappearing.

## Two QR codes, one tap apart

I wanted the QR code itself to be something personal that could start a conversation. I used ChatGPT to turn my profile picture into a pixel art portrait of me with an owl on my shoulder, then experimented with the settings in an online QR code generator until I was happy with the result.

Most QR codes I run into are flat black and white squares. Letting a phone camera read art woven into the pattern still feels unreal every time I try it.

If the room lighting works against the illustration, I can tap **Having trouble scanning? Show standard QR** to switch to a plain black and white code. One more tap brings the illustrated version back. A printed business card cannot do that, and that flexibility is a large part of why I built a digital networking card instead.

As the year winds down, networking events are thinning out for me. The card sits on my Home Screen anyway, ready for when those conversations pick up again in the new year.

**Takeaway:** A saved QR code would have solved the immediate problem. Building my own networking card gave me a way to feel more prepared for future conversations, with something personal I'd built ready to share.

---

If you're curious about the result, you can explore the [networking card I built](https://michaeltruong.ai/connect), including the illustrated QR code and links to my profiles.
