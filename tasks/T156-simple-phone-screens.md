---
id: T156
title: Simple phone screens for the farm app: one question a screen, big cards, Telugu
epic: E25
status: done
depends_on: [T146, T150, T145]
---

# T156: Simple phone screens for the farm app

## Context

The owner (2026-11-29): the app felt like "a small website": small grey
type, nine tabs, four unlabelled icons, a map of India as the first
thing, and the useful answer ("what can I sow here") hidden behind a
small button. The first and simplest question has to be *where is your
land*, then suggestions in big, clear cards. A designer's critique and
the rules that came out of it are in
[apps/farm/docs/DESIGN.md](../apps/farm/docs/DESIGN.md).

## Scope

- First run, one question a screen: *Where is your land?* (GPS or the
  village's name), *Do you have water besides rain?*, *Good to sow near
  (village)* in big crop cards, the crop's dates, then *Mark your field*
  (pencil only; the other ways one tap away). The field is saved with the
  water and the chosen crop and opens on its crop.
- The field's home: a cut-off in the next three weeks (insurance) as a
  warning, *This week*, *Your crop*; every other page under *More about
  this field*, each with a way back. No tab bar.
- Header with a word under every icon (Menu, Alerts, Ask); web research,
  account and the language in the menu. A farmer with one field opens on it.
- Telugu and English for the first run and the home's labels; crop names
  in Telugu whatever the phone's language.
- Phones: the whole app a size up; 48 px map zoom buttons.

## Out of scope

- Translating the deeper pages (what to buy, weather, prices, ideas).
- Crop photos (emoji stand in); the tie-break in crop suggestions.

## Acceptance criteria

- [x] Where, then water, then crop cards before any drawing; the chosen
  crop and water saved with the field — test: `firstrun.test.tsx` "asks where, then water…"
- [x] The place from GPS, the field named after the village found —
  test: `firstrun.test.tsx` "takes the place from the phone's GPS…"
- [x] GPS refused opens the village search — test: `firstrun.test.tsx` "opens the village search…"
- [x] Nothing to sow now is said plainly, with the next time — test: `firstrun.test.tsx` "says plainly…"
- [x] Crops that fail to load never dead-end — test: `firstrun.test.tsx` "never dead-ends…"
- [x] Without crop planning, place then map — test: `firstrun.test.tsx` "goes straight from the place…"
- [x] Telugu on a tap, Telugu crop name first — test: `firstrun.test.tsx` "speaks Telugu…"
- [x] The field opens on its crop, the rest one row away with a way back,
  delete behind *Edit field* — test: `plot.test.tsx`

## Notes

- The Telugu strings in `web/apps/farm/src/words.ts` need a native
  speaker's review.
