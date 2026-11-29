---
id: T157
title: Crop suggestions ordered by what the place grows, not by name
epic: E25
status: done
depends_on: [T134, T149, T156]
---

# T157: Crop suggestions ordered by what the place grows

## Context

Since T156 the first crop cards are the first answer a farmer sees. On a
good plot many crops score 100 (24 of 75 with a borewell near Kadapa),
and ties were broken by name, so horse gram, a rain-only crop, led on
irrigated land while groundnut, the district's rabi crop, came lower at 90.

## Scope

- Crops whose scores fall in the same band of ten (90 to 100 is one band)
  are ordered by: a sowing window from the district's own plan first,
  then fewer risks, then fit to the water (a drought crop on rain-only
  land, a crop that is not drought-hardy on watered land), then score,
  then the familiar crop, the sowing date and the name.
- `agro.Band` names the band, so callers and tests agree on it.

## Acceptance criteria

- [x] Within a band, a crop with the district's window comes before one
  without (`planner.TestRecommendAtLeadsWithWhatThePlaceGrows`).
- [x] Within a band and window, a drought crop leads on rain-only land and
  follows on borewell land (same test, kharif rain-only and rabi borewell).
- [x] Bands never go out of order (`agro.TestResultShape`,
  `planner.TestExperimentalTierOnlyWhenAsked`).
- [x] Live, Kadapa, borewell, 29 November: groundnut first (was horse
  gram); rain-only: horse gram first.
