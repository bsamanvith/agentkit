---
id: E25
title: "Farm app: a farmer's land, crops and money, with agents on top"
status: in-progress
---

# E25: farm app

Owner request (2026-10-31): a second app in this repository, built on
agentkit, for farmers: a Go backend and a web frontend. Start from the
farmer's lifecycle and product ideas, then let farmers define their plots
(boundary and location, by GPS or coordinates) and verify them. The product
notes are in [apps/farm/docs/PRODUCT.md](../apps/farm/docs/PRODUCT.md).
What farmers can do today, what is being built and what is most needed
next: [apps/farm/docs/FEATURES.md](../apps/farm/docs/FEATURES.md).

## Decisions

| Question | Decision |
|---|---|
| Where | Go in `apps/farm/` (this module, so it imports agentkit packages directly); the web client in the pnpm workspace as `web/apps/farm`, as [PRODUCT.md](../docs/PRODUCT.md) plans for consumer apps, on `@agentkit/ui`. Its build is embedded in the `farm` binary like the console's. |
| Frontend | React + TypeScript + Vite (the console's stack, shared components and tooling), Leaflet for the map. Not Next.js (wants a Node server; the server is Go) nor SvelteKit (a second ecosystem). |
| Geometry | Our own, dependency-free (`apps/farm/geo`): an equal-area projection of the WGS84 ellipsoid, checked against GeographicLib. |
| Agents | The app's numbers come from Go; agents get them as agentkit tools (`apps/farm/farmagent`). |
| Accounts | One workspace first; farmers' accounts with `pkg/auth` later. |
| Land and layout | OpenStreetMap features (Overpass, then the OSM API) and Copernicus heights (Open-Meteo); rules suggest and check the layout; the app draws its own picture (SVG), not map tiles. |
| Web research | The farmer's own Exa or Parallel key, sealed in a `pkg/credentials` vault; no shared keys. |
| Outside data | Every kind behind `feeds.Provider` with more than one provider, picked by the `farm` binary's flags; free sources first. Prices: Agmarknet (data.gov.in), price files, a saved history. |
| Crop planning | Rules first (`apps/farm/agro`, deterministic, every score with its reasons); the agent gathers inputs and explains. Crops from abroad are scored on climate, flagged as analogs. Climate from NASA POWER; soil from the farmer until SoilGrids is reliable. |

## Tasks

- [ ] [T133](T133-farm-boundaries.md) Plots: boundary by map, GPS walk or coordinates; verification; the farm assistant
- [ ] [T134](T134-crop-planning.md) Crop planning: soil and crop libraries, climate, what to plant and when, plot layouts, plan checks, skills, the handbook ([design](../apps/farm/docs/CROP-PLANNING.md))
- [ ] [T135](T135-farm-land.md) The land: shape and surroundings from OpenStreetMap and elevation, the animated land view, farm layout (gate, path, shed, pond, border trees), map tools over MCP, web research with the farmer's own key, the plants knowledge base ([design](../apps/farm/docs/LAND.md))
- [ ] [T136](T136-plot-groups.md) Plot groups, plant groups spread over them with their effects (shade, edges, spacing, water, neighbours, wind), the distribute-plants skill, a responsive layout UX ([design](../apps/farm/docs/GROUPS.md))
- [ ] [T137](T137-sun-and-seasons.md) The sun, the slope and the seasons: sunlight, day length and the noon sun in the recommender and in shade, the slope's light, crop research month by month, the Sun and seasons tab ([design](../apps/farm/docs/SUN.md))
- [ ] [T138](T138-backup-elevation.md) A backup elevation source (Open Topo Data, SRTM 30 m) when Open-Meteo cannot answer, and heights cached in a file
- [ ] [T139](T139-weather-and-automations.md) Weather per plot from several providers, care advice only when there is something to do, crop calendars, an automation engine (schedule, event and weather triggers; fixed rules and agent skills) and the alerts inbox ([design](../apps/farm/docs/AUTOMATIONS.md))
- [ ] [T140](T140-crop-prices.md) Crop prices: mandi prices from several providers (Agmarknet on data.gov.in, price files) on a shared provider layer (`apps/farm/feeds`), a price history, estimates with the MSP, the sell-or-hold skill, the Prices tab ([design](../apps/farm/docs/PRICES.md))
- [ ] [T142](T142-farm-model-lane.md) The model lane: a list of models (Claude, OpenAI, OpenRouter, Gemini) tried in order, each used only after `make farm-eval` passes on it, a request handed on when a model fails
- [ ] [T141](T141-season-roadmap.md) Season roadmap: a plot's tasks from its plan with stable IDs, what the farmer did as append-only events (offline queue, resend-safe, first close wins), the real sowing date moving the season, farmer tasks, the Season work tab, get_roadmap and record_work ([design](../apps/farm/docs/ROADMAP.md))
- [ ] [T143](T143-farm-message-lanes.md) Message lanes: web push, Telegram, email, WhatsApp and SMS behind one interface, composed as a tree (fan-out, chain, router), with consent and STOP, quiet hours, idempotency, retries, delivery status and cost caps ([design](../apps/farm/docs/MESSAGES.md))
- [ ] [T144](T144-farm-accounts.md) Farmer accounts: sign-in lanes (Google, password, invite and one-time codes) on agentkit's own OAuth core, farms with members and roles, assisted sign-up by a partner ([design](../apps/farm/docs/ACCOUNTS.md))
- [ ] [T145](T145-crop-cycles.md) Crop cycles: a suggested line and the farmer's own per plot, linked, three at most ([design](../apps/farm/docs/CYCLES.md))
- [ ] [T146](T146-drawing-and-onboarding.md) Drawing by pencil, lines or rectangle, areas inside a plot, the first-run path
- [ ] [T147](T147-sell-window.md) Seasonal price index, harvest-month advice and its backtest
- [ ] [T148](T148-inputs-and-sprays.md) Inputs and sprays: a shopping list and a spray schedule from crop, area and method
  - T145 to T148 joined in branch `wt-join` (2026-11-15): the addons on each cycle, the plan's tasks in Season work, `get_inputs`, the first run ending on Cycles; all four in review until it merges
- [ ] [T149](T149-region-packs.md) Region packs: the crop library, inputs, cycle rules, storage and schemes by country, state and district, as data with sources ([design](../apps/farm/docs/REGIONS.md))
- [ ] [T150](T150-ask-before-drawing.md) Ask before drawing: what to sow at a village with no plot yet (planner, `recommend_for_place`, `POST /api/recommend`, the first run's "What can I sow here now?"), by the rules a saved plot gets, with named assumptions
- [ ] [T152](T152-farm-data-updates-skill.md) Assistant and cycle fixes from a live test, "I already sowed" in one step, and the `farm-data-updates` skill
- [ ] [T153](T153-more-crops-and-language-names.md) More crops (castor, horse gram, vegetables, small fruit: 39 to 75) and crop names in Kannada, Tamil and Marathi
- [ ] [T154](T154-experimental-tier-and-varieties.md) A wide experimental tier (1,282 plants from FAO ECOCROP, answered only when asked) and varieties under a crop (266 from TNAU horticulture, Kadapa's own from its district plan)
- [ ] [T155](T155-idea-check.md) The idea check: usual, new and unrealistic crop ideas with a verdict and its reason, growing methods (mulch and drip, tunnel, shade net, polyhouse, hydroponics) scored by the recommender's rules with the horticulture mission's cost norms, prices and where to sell; `check_ideas`, `/api/farms/{id}/ideas`, the Ideas tab
- [x] [T156](T156-simple-phone-screens.md) Simple phone screens: "Where is your land?" first, water, big crop cards before drawing, the field's home (warning, this week, your crop, "More about this field"), Telugu and English ([design](../apps/farm/docs/DESIGN.md))
- [x] [T157](T157-crop-suggestion-order.md) Crop suggestions ordered by what the place grows when scores are close: the district's calendar, fewer risks, fit to the water
- [ ] [T151](T151-insurance-on-season-work.md) Crop insurance on season work: enrolment cut-offs and the 72-hour loss rule from the region's schemes, on the roadmap and the cycle, an alert two weeks ahead, `get_schemes` and `/api/farms/{id}/schemes`
- [ ] Field watch: satellite greenness and weather per plot, a weekly background agent (to plan)
- [ ] Land-cover cross-check: is the plot cropland (ESA WorldCover / Dynamic World) (to plan)
- [ ] Offline (PWA) capture (to plan)
