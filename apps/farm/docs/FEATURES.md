# Farm: what farmers can do, and what comes next

> The product list, kept up to date. Last updated 2026-11-29.
> Every PR that adds, changes or removes something a farmer can see
> updates this file (the `farm-features` skill says how). Why the app
> exists and the farmer's year: [PRODUCT.md](PRODUCT.md). Epic:
> [E25](../../../tasks/E25-farm-app.md).

Status words: **live** (merged on main, a farmer can use it), **building**
(a branch or a thread is on it now), **planned** (decided, not started),
**idea** (not decided).

## The list

| # | Feature | Status | Farmer's year | Since |
|---|---|---|---|---|
| 1 | [My plots](#1-my-plots) | live | land | T133, T146, T156 |
| 2 | [The land and its surroundings](#2-the-land-and-its-surroundings) | live | land | T135, T138 |
| 3 | [Farm layout](#3-farm-layout) | live | land | T135 |
| 4 | [What to plant and when](#4-what-to-plant-and-when) | live | plan | T134, T137, T150, T157 |
| 5 | [Sun and seasons](#5-sun-and-seasons) | live | plan | T137 |
| 6 | [Season plan for a plot](#6-season-plan-for-a-plot) | live | plan | T134 |
| 7 | [Plot groups and how plants are spread](#7-plot-groups-and-how-plants-are-spread) | live | plan | T136 |
| 8 | [The farm assistant](#8-the-farm-assistant) | live | all | T133 onward, T142 |
| 9 | [Web research with the farmer's own key](#9-web-research-with-the-farmers-own-key) | live | plan, sell | T135 |
| 10 | [Farm tools for other agents (MCP)](#10-farm-tools-for-other-agents-mcp) | live | all | T135 |
| 11 | [Weather alerts and weekly crop work](#11-weather-alerts-and-weekly-crop-work) | live | grow | T139 |
| 12 | [Crop prices: estimates and mandi prices](#12-crop-prices-estimates-and-mandi-prices) | live | sell | T140 |
| 13 | [Farmer accounts and phone sign-in](#13-farmer-accounts-and-phone-sign-in) | live | all | T144 |
| 14 | [Alerts on the phone: push, Telegram, email, WhatsApp, SMS](#14-alerts-on-the-phone-push-telegram-email-whatsapp-sms) | live | grow | T143 |
| 15 | [Crop doctor](#15-crop-doctor) | planned | grow | |
| 16 | [Ledger by voice](#16-ledger-by-voice) | planned | money | |
| 17 | [Offline and voice in the field](#17-offline-and-voice-in-the-field) | planned | all | |
| 18 | [Field watch from satellites](#18-field-watch-from-satellites) | idea | grow | |
| 19 | [Soil Health Card and land papers from a photo](#19-soil-health-card-and-land-papers-from-a-photo) | idea | land | |
| 20 | [Schemes, insurance and paperwork](#20-schemes-insurance-and-paperwork) | live: insurance dates; idea: the rest | plan, grow, money | T151 |
| 21 | [For FPOs, dealers and lenders](#21-for-fpos-dealers-and-lenders) | idea | all | |
| 22 | [Season roadmap](#22-season-roadmap) | live | grow | T141 |
| 23 | [Crop cycles](#23-crop-cycles) | building | plan, grow | T145, T146 |
| 24 | [What to buy, and feeding and sprays](#24-what-to-buy-and-feeding-and-sprays) | building | grow | T148 |
| 25 | [When to sell](#25-when-to-sell) | building | sell | T147 |
| 26 | [Idea check](#26-idea-check) | live | plan, sell | T155 |

## Live

### 1. My plots

**The farmer** adds a plot: a name, how big they think it is (acres,
guntas, cents, hectares or m²), and its boundary. They draw it on a
satellite map with the **pencil** (round the field with a finger; the
line becomes a few corners), with **lines** (a tap on each corner) or
with a **rectangle** (drag corner to corner, then turn it and stretch its
length or width by its handles); or they walk to each corner and tap
"add my position", or paste coordinates. Any corner can be dragged, and
*Undo* steps back one change at a time. To draw, they type their village
or town and the map flies there; zoomed out, a tap zooms in. While the
pencil or rectangle is on, one finger draws and two fingers move the map
(or *Move map* frees one finger to pan).

**First run** (T156). A farmer with no plots gets one question a
screen, in big type, in Telugu or English (one tap; the phone's language
picks the start): *Where is your land?* (*I am at my field now* takes the
phone's GPS; or they type the village and tap it in a short list), then
*Do you have water besides rain?* (rain only, borewell, open well, canal,
tank, farm pond), then *Good to sow near (village)*: three big crop
cards, each with a picture, the name in Telugu and English, when to sow
and when it comes off, before anything is drawn. A tap on a crop shows
its dates and *Get the plan for my field*; then *Mark your field*: trace
round it with one finger on the satellite map (the size shows as soon as
it is checked; *Undo* and *Start again*; walking, lines, a rectangle or
typed corners under *Other ways to mark*). *Save my field* saves it as
"(village) field" with the water and the chosen crop, and opens it on
its crop with this week's work. A refused GPS opens the search; crops
that fail to load offer *Try again*; nothing to sow now is said plainly
with the next time. Rules for these screens: [DESIGN.md](DESIGN.md).

**A field's home** (T156). A farmer with one field opens straight on
it: a warning when a cut-off is near (insurance), *This week*, *Your
crop*; everything else is a row under *More about this field* (weather,
the season's work, prices, map, season plan, other crops to try, land
and layout, sun and seasons, edit field), each a page with a way back.
The header has a word under every icon: *Menu*, *Alerts*, *Ask*.

**Areas.** On the *Season plan* tab the farmer can divide a plot into
areas: cut it with a line drawn across it, or draw a shape (pencil or
rectangle) over part of it. Each area gets its own crop and sowing date
and becomes a zone of the plan as drawn; an area left without a crop
stays unplanned. One area is the default.

**The app** checks it before saving: a valid shape, the true area on the
ground in every unit, whether it matches the size the farmer said (a big
miss usually means a wrong corner or the wrong unit), slivers and GPS
jumps, poor GPS accuracy while walking, where it is (village, district,
state) and overlaps with the farmer's other plots. The result is
*verified*, *needs review* (warnings the farmer can accept) or *invalid*.
A drawn boundary goes through the same check however it was drawn. Areas
always cover the plot without overlapping or holes (a shape drawn
inside an area cuts the rest of it in two), and the plan check checks
them again as zones.

**Behind it:** `apps/farm/geo` (geodesic area, shape checks),
`apps/farm/farm` (verifier, store), `apps/farm/nominatim` (place),
`agro` (plan check). Web: `editor.tsx`, `sketch.ts` (drawing tools and
undo), `draw.ts` (simplifying a stroke, the rectangle, cutting and
clipping areas), `map.tsx`, `report.tsx`, `areas.tsx`, `firstrun.tsx`, `big.tsx`,
`words.ts`.
Details: [PRODUCT.md, first feature](PRODUCT.md#first-feature-my-land),
[CYCLES.md, onboarding](CYCLES.md#onboarding-t146).

### 2. The land and its surroundings

**The farmer** opens *Land and layout* on a plot and sees its shape, which
way each side faces, how it slopes and which way water runs off, and
what is near: roads, canals, rivers, wells, buildings, the village, power
lines, with distances and directions. An animated picture (the *land
view*) draws the plot and its surroundings, and the crop zones growing
through the season.

**Behind it:** map features from OpenStreetMap, ground heights from
Copernicus (Open-Meteo) or SRTM (Open Topo Data) when the first cannot
answer; `apps/farm/land`, `osm`, `elevation`, `surveyor`. Web:
`land.tsx`, `landpicture.tsx`. Details: [LAND.md](LAND.md).

### 3. Farm layout

**The farmer** asks for a layout and gets a gate on the side nearest the
road, a path, a shed, a farm pond at the low corner and border trees, each
with its reason. They can move things and the app checks the result
(the pond in the low corner, the path reaching the gate, nothing outside
the plot).

**Behind it:** `land.Suggest`, `land.CheckDesign`; tools `suggest_design`,
`check_design`, `save_design`; skill `shape-farm`. Details:
[LAND.md](LAND.md).

### 4. What to plant and when

**The farmer** tells the app the soil (picked from a list of eleven soils
with the signs they can see: colour, cracks, stickiness), the water
sources (rain, canal, borewell, drip, ...) and last season's crop. The app
scores 75 crops for the plot (grains, millets, pulses, oilseeds,
vegetables, spices and fruit trees, each named in Telugu, Hindi, Kannada,
Tamil and Marathi), each with its next good sowing window, a
score from 0 to 100, the reasons and the risks, and how much water rain
will not cover. Crops from similar climates abroad (dragon fruit,
avocado, quinoa) are scored too and marked as *climate analogs*.

Many crops score near the top on a good plot, so crops within the same
ten points are ordered by what the place grows: first a crop in the
district's own sowing calendar, then one with fewer risks, then one that
fits the water (a drought crop on rain-only land, a crop that needs water
where there is a borewell or canal), and only then the exact score. With
a borewell near Kadapa in late November, groundnut now leads, not horse
gram; on rain-only land horse gram still does.

*What else could grow here?* asks a second, **experimental** tier: 1,282
more plants from FAO's ECOCROP database (cashew, jackfruit, pineapple,
cassava, dates, lentil, coffee, ...), scored on climate and soil alone
(ECOCROP's yearly rainfall turned into a season's water for an annual:
its share of the year)
and marked experimental, to try on a small area. They are never offered
unless asked for, and cannot go into a season plan. A plant ECOCROP does
not know from the plot's kind of climate is marked down. The 33 of them
recorded as invasive in India (Prosopis juliflora, for one) are never
offered; asked for by name, they score nothing and say not to plant them.
An experimental annual says its sowing date is only the best match of
rain and temperature, not a local season.

A suggestion lists the crop's **varieties** where a document names them:
266 on 32 fruit and vegetable crops from Tamil Nadu's horticulture guide,
and in YSR Kadapa the district plan's own for groundnut, red gram,
cotton, sunflower, castor and horse gram.

**Before any plot is drawn** (T150), the farmer can ask the same for a
village: the first run shows the top three as big cards right after the
place and the water (T156), or they ask the assistant "what should I sow in Pulivendula in
June". The answer uses the village's district rules (its sowing windows)
and says what it assumed when the farmer did not say: rain only, no
irrigation, and the soil not known. Giving the water and soil changes it.

**Behind it:** rules, not the model: `apps/farm/agro` (soil and crop
libraries in `agro/data`, the recommender), climate normals from NASA
POWER (`apps/farm/nasapower`); a place with no plot by `planner.RecommendAt`
(the village found with Nominatim, its district from the same lookup the
plots use), `POST /api/recommend`, web `firstrun.tsx`. Tools
`recommend_crops`, `recommend_for_place`, `compare_crops`; skills
`plan-season`, `research-crops`. The rule values are starter values
that need an agronomist's review. Details:
[CROP-PLANNING.md](CROP-PLANNING.md).

### 5. Sun and seasons

**The farmer** sees, month by month for their plot, how much sunlight it
gets, the day length, where the noon sun is, what the slope does to the
light, and a crop calendar: when each crop would be sown and harvested
through the year, kharif, rabi and summer.

**Behind it:** `apps/farm/sun` (FAO-56 astronomy, light on a slope), NASA
POWER sunlight; tool `get_sun`. Web: *Sun and seasons* tab
(`seasons.tsx`). Details: [SUN.md](SUN.md).

### 6. Season plan for a plot

**The farmer** picks one crop or a mix ("60% cotton, 40% green gram",
"4 rows soybean : 1 row maize"), and the app cuts the plot into strips to
scale (or uses the areas the farmer drew, feature 1), with row and plant spacing, plant counts and seed needed. The plan
check warns before it costs a season: sowing outside the window, a
thirsty crop on rain alone, a crop that rots in waterlogged clay, spacing
out of range.

**Behind it:** `agro` (strips, plan checker), `apps/farm/planner`; tools
`suggest_layout`, `check_plan`, `save_plan`; skill `check-plan`. Web:
*Season plan* tab (`planning.tsx`, `plan.ts`).

### 7. Plot groups and how plants are spread

**The farmer** keeps plots in groups (the home farm, the fields by the
river) and, per group, chooses plant groups and where they go: blocks, a
border band, or tree rows with crops between (alley cropping). The app
draws it to scale and says what it does: shade on the shorter crops
through the year, edges, whether trees fit, water, neighbours, wind.

**Behind it:** `apps/farm/planting`; tools `list_groups`, `save_group`,
`distribute_plants`, `save_distribution`; skill `distribute-plants`. Web:
groups sidebar and group page (`groups.tsx`, `grouppicture.tsx`).
Details: [GROUPS.md](GROUPS.md).

### 8. The farm assistant

**The farmer** asks in their own language and script (Telugu, Hindi,
Kannada, Marathi, English) on a phone: "what should I sow on the east
plot after Dasara", "what can I sow in my village now" (before drawing
any plot), "how far is the canal", "convert 2 acres 10 guntas to
cents". The assistant answers short and plain, and every number in the
answer comes from a tool, so it is the same however the question is
asked. It is told the day with every question, so "I sowed groundnut
last Monday" is noted as that crop on that day in one step, and it says
something was saved only after it was.

**Behind it:** the agentkit harness (`apps/farm/farmagent`) on the model
lane (`apps/farm/models`, T142): a list of models tried in order, by
default Claude then Gemini, where OpenAI and OpenRouter models can be
listed too. A model joins the lane only after it passes `make farm-eval`;
when one is down, rate limited or its key is refused, the next answers the
same question, so the farmer sees no gap. With the farm, planning and map tools,
seven skills, and a handbook on farming in India it can search
(`apps/farm/handbook`, keyword or meaning search). `make farm-eval` runs
its scenarios on a real model. Web: `assistant.tsx`.

### 9. Web research with the farmer's own key

**The farmer** connects their own Exa or Parallel key once in settings;
the assistant can then search the web and read pages (a product, a seed
variety, a scheme) and cite them. Keys are sealed in a vault, never
shared between farmers.

**Behind it:** `apps/farm/research`, `connectors/exa`,
`connectors/parallel`, `pkg/credentials`; skill `research-products`. Web:
`research.tsx`.

### 10. Farm tools for other agents (MCP)

The farm, planning and map tools are served over MCP at `/mcp/<toolset>`,
so another agent (an FPO's, an agronomist's) can use the same numbers.
Not farmer-facing; it is how partners plug in.

### 11. Weather alerts and weekly crop work

**The farmer** opens *Weather and care* on a plot and sees the week's
forecast, the advice for their crops (or "Nothing to do because of the
weather this week."), the week's work with each crop's stage, and the
season's calendar. The bell in the header is the inbox across plots; an
alert comes **only when there is something to do**: heavy rain (clear
drains, hold irrigation), rain at harvest, a wet spell before sowing,
strong wind, heat or cold for the crop, a dry week on rainfed land,
fertiliser due on a wet day, weather that brings blight and mildew. Each
says what to do, by when and why.

**The app** checks every plot each Monday morning, watches for heavy rain
every six hours, and checks a plot when its plan is saved; the same alert
is not sent twice in a week. The farmer (or an adviser) can turn
automations on and off, run one now, see recent runs, and add their own:
a schedule, an event or a weather threshold, running a fixed rule or an
assistant skill.

**Behind it:** `apps/farm/weather` (Open-Meteo, then MET Norway),
`calendar` (crop stages and care tasks), `advise` (the rules, IMD
thresholds, starter values for an agronomist to review), `automation`
(the engine, runs, the inbox), `watch` (the built-in automations); tools
`get_week`, `crop_calendar`, `list_alerts`, `notify_farmer`; skills
`weather-check`, `draw-crop-plan`, `manage-crop`. From the inbox, alerts go
out by the message lanes of
[14](#14-alerts-on-the-phone-push-telegram-email-whatsapp-sms). Details:
[AUTOMATIONS.md](AUTOMATIONS.md).

### 12. Crop prices: estimates and mandi prices

**The farmer** opens a plot's *Prices* tab and picks a crop (the plan's
crops come first): today's mandi prices in the plot's district and the
rest of the state, the last year month by month, and what the crop may
fetch in the month they plan to sell, with the minimum support price.
With their expected yield in quintals an acre it says what the plot's
harvest may bring. Or they ask the assistant "what is kandulu selling
for, should I hold till March?".

**The app** asks the price providers in order (Agmarknet's all-India
daily prices on data.gov.in, then downloaded price files), saves every
price it gets so the history grows day by day, and answers from the
saved prices when every provider is down, saying how old they are. A
district with no prices widens to the state and says so. The estimate is
arithmetic on that history (recent level, the crop's usual swing by
month, the spread, how far ahead), a low to high range with a confidence
and its reasons, never a model's guess. Prices are rupees a quintal.

**Behind it:** `apps/farm/feeds` (the provider layer: chain, pause on a
rate limit, cache, pick by name), `apps/farm/prices` (providers
`DataGov` and `Files`, history, `pricesqlite`, MSP, estimate); tools
`mandi_prices`, `price_estimate`; skill `sell-or-hold`; routes
`/api/prices*`. Web: `prices.tsx`. Design: [PRICES.md](PRICES.md).

### 22. Season roadmap

**The farmer** opens *Season work* on a plot with a saved plan and sees what
is due in the next two weeks and what is past its date, or the whole
season, by phase (prepare, sowing, growing, harvest). They tap **Done**
(**Sown** for the sowing) with the day it happened, how many workers and
what it cost, **Skip** with why, or **Undo**, and add tasks of their own
("repair the motor on Friday"). It works without a connection: changes
wait on the phone and are sent when it is back. Or they tell the
assistant "weeded the east plot yesterday, 4 women, 1,400 rupees" and it
records that once they agree.

**The app** makes the tasks from the plan's crop calendar every time, and
keeps only what happened. The real sowing day moves every later task;
the app never closes a task by itself, it asks ("Past its date: did you
do it?"); when two people tick the same task the first one counts; a
change sent twice counts once. The weekly work notice leaves out what is
done and includes the farmer's own tasks.

**With the inputs plan** ([24](#24-what-to-buy-and-feeding-and-sprays)),
the feeding tasks name the products and amounts for the plot ("Urea
22 kg (8.8 kg an acre)"), on the day the sources give; jeevamrutham and
preventive sprays are tasks of their own. A feeding the calendar already
has is that task, never a second one, and its tick survives a moved
sowing or a change of method.

**Behind it:** `apps/farm/work` (roadmap, events, `Store` with
`worktest.RunStore`, `work/sqlite`, `WithTasks` for other sources of
tasks), calendar rule keys in `apps/farm/calendar`; routes `/api/farms/{id}/roadmap*`; tools
`get_roadmap`, `record_work`. Web: `roadmap.tsx`, `roadmap-data.ts` (the
offline queue). Design: [ROADMAP.md](ROADMAP.md).

### 20. Schemes, insurance and paperwork

**Live: crop insurance dates (T151).** **The farmer** opens *Insurance*
under this cycle (closed until tapped): each crop insurance scheme of
their region (PMFBY everywhere; Andhra Pradesh's kharif 2026 notice
there), whether it covers the crop ("covers your crop", "covers the
crops the state notifies: ask whether yours is one", or "your crop is not
among the crops it names: ask"), the last date to enrol and the days
left, or that it has passed, or "last year's dates, not yet announced for
this season", the 72-hour rule for reporting damage, and the source with
the day it was read, with "confirm before you rely on this" at the bank,
the Rythu Seva Kendra or the insurer. *Season work* has an "Enrol for
crop insurance by 15 July" task (once the date is gone it shows as
passed, not overdue) and a standing "If the crop is damaged: report
within 72 hours" entry with nothing to tick. Two weeks before a last
date that is not ticked, one alert goes to the bell and by the message
lanes of [14](#14-alerts-on-the-phone-push-telegram-email-whatsapp-sms).
Or they ask the assistant "is my crop insured, what is the last date".
Where the scheme names no crops (PMFBY), the assistant says it cannot
tell whether the crop is covered and to ask whether it is notified this
season; it never says "yes, it is covered" (eval scenario "insurance for
a crop the state notifies").

**The app** reads the schemes of the plot's region pack (no model, no
date of its own): the cycle's crops and first sowing fix the season and
its year, the scheme's cut-off for that season gives the date. A notice
for an earlier season is never shown as a live deadline.

**Behind it:** `apps/farm/schemes` (the rules), `region.Scheme` (data,
with `season` and `year` for a one-season notice), `cycle/addon`
(`Schemes`: the cycle addon and the roadmap's task source), `work`
(`Task.Deadline`, `Task.Standing`), `watch` (`insurance_cutoffs`, the
`weekly-insurance` automation); route `/api/farms/{id}/schemes`; tool
`get_schemes`, skill `manage-crop`. Web: `cycle-extras.tsx`,
`roadmap.tsx`. Design: [REGIONS.md](REGIONS.md),
[ROADMAP.md](ROADMAP.md). **Still to come:** this season's notices as
they are published (only PMFBY's normal cut-offs and AP's kharif 2026
notice are in the data), district cut-offs.

**Still an idea:** which other schemes a farmer qualifies for (PM-KISAN,
Rythu Bharosa, Raitha Siri and other state schemes), the documents; an
insurance claim drafted with geo-tagged photos, submitted only with the
farmer's approval.

### 14. Alerts on the phone: push, Telegram, email, WhatsApp, SMS

**The farmer** gets the plot's alerts where they already look: a
notification from the installed app, a Telegram message, an email, and,
once the business is registered, WhatsApp with SMS as the fallback. On
the Messages page (from Alerts) they add the people who should hear (themselves, a son, the FPO
field worker), each with the plots they care about, tick the ways they
agree to be reached, link Telegram with one tap, and send a test. STOP on
WhatsApp, SMS or Telegram (or ఆపు) stops that way at once; nothing comes
between 9 pm and 6 am unless it is urgent.

**The app** sends each notice through a tree of lanes the owner sets,
for example urgent alerts to push and Telegram and to WhatsApp, falling
back to SMS; warnings to push and Telegram; the rest by push. Each lane
sends a message at most once, tries again when a provider is down for a
while, records delivered and read, and stops at its daily and monthly
cost cap so a paid lane falls back to a free one. A lane without its keys
is skipped, so adding keys later switches it on.

**Behind it:** `apps/farm/notify` (lanes, guard, fan-out, chain, router,
the outbox), lanes `webpush`, `telegram`, `email`, `whatsapp`, `sms`
(MSG91, Twilio), `notify/sqlite`; `watch.Messages`; routes
`/api/notify/*`, webhooks `/hooks/*`; in the web app the Messages page
(`messages.tsx`, from Alerts, "Alerts on phones") and the service worker
(`public/sw.js`), which shows a push and opens its plot (`/?farm=`).
**Still to come:** a test on a real phone with each lane's keys (push
needs the app on https); WhatsApp and SMS need Meta's business
verification and DLT registration first; escalating along a chain when a
message is sent but not delivered. Design: [MESSAGES.md](MESSAGES.md).

### 13. Farmer accounts and phone sign-in

**The farmer** signs in with Google (free), or with a username and
password, or with a code a partner gave them, or with a one-time code sent
to their phone or email. They can add more ways later (Google and a phone,
say) on the *Account* page, and stay signed in on their phone for months.
Each farmer sees only their own farm: its plots, groups, plans, alerts
and assistant chats. The owner of a farm invites family or a worker with a
join code and picks their role: family and partners can change things, a
worker can only look. A partner (an FPO field worker or a dealer) can sign
up a farmer who has no smartphone or email, by name and phone number, and
hand them a sign-in code on paper; when the farmer loses their way in, the
partner makes them a new code.

**The app** keeps one account per person with as many sign-in ways as
they link, never joining two accounts because their emails match. A
session is a long random key kept only as a hash, in a cookie the page's
scripts cannot read, with a separate token on every change so another
site cannot act for the farmer. Wrong passwords and codes are slowed per
phone and per network; one-time codes last 10 minutes and five tries. The
admin's first farm takes the plots made before sign-in was turned on. Without sign-in turned on (`-signin`), the app works as before, for
one farmer on their own machine.

**Behind it:** `pkg/auth/accounts` (lanes, accounts, sessions, codes;
`oidc` for Google, `sqlite` store), `apps/farm/members` (farms, members,
roles, invites, assisted sign-up), `apps/farm/farmauth` (the routes and
the guard on `/api` and `/mcp`), `farm.WithHolding` (each farm sees only
its plots); flags `-signin`, `-signup`, `-public-url`, `-code-sender`.
Web: `signin.tsx`, `account.tsx`, `session.ts`. Design:
[ACCOUNTS.md](ACCOUNTS.md). The phone and email codes go by the message
lanes of [14](#14-alerts-on-the-phone-push-telegram-email-whatsapp-sms)
that `-code-sender` lists (default SMS, then WhatsApp, then email), at
once and under the paid lanes' caps; WhatsApp needs an authentication
template for codes and MSG91 a DLT OTP template. With no lane keys yet,
`-code-sender log` writes the codes to the server's log, for trying it out.

### 26. Idea check

**The farmer** opens *Ideas* on a plot and sees four lists: the usual
crops here, new things that could work, crops possible with a growing
method, and popular ideas that are not realistic here. Every idea carries
one verdict (**Realistic**, **A stretch**, **Unrealistic**) and the reason
in a sentence: saffron at Kadapa is unrealistic because it is too hot, and
the app says so. They can type any crop's name to check it. A method (mulch
with drip, raised beds, a low tunnel, a shade net house, a polyhouse,
hydroponics) shows how the crop scores under it, whether it opens
off-season sowing or gets past a soil the crop dislikes, and what it costs by the horticulture
mission's norm with the subsidy taken off. Each idea shows a price where
the app has one (the mandi estimate, the support price, the district's
markets) and the ways to sell it: support-price purchase, the market yard,
e-NAM, Rythu Bazaar, a producer organisation, a processor. The assistant
answers the same questions ("can I grow strawberries in a polyhouse?").

**The app** changes what the crop sees under a method (temperature,
light, rain, water need, drainage, soil) and scores it again with the
recommender's own rules. A usual crop of the place stays in the usual
list even when the plot holds it back, and its reason then names what
holds it back (rice on red sandy soil: short of water) instead of saying
the plot suits it. It does **not** estimate yield, running cost or
profit: there are no reviewed figures yet, and the screen says so.

**Behind it:** `apps/farm/ideas` (`Service.For`, `Method.Apply`,
`data/ideas.json`), `agro.Score`, `prices`. API
`GET /api/farms/{id}/ideas`; tool `check_ideas`; web `ideas.tsx`.
**Starter values:** what a method does to heat, light and water is set
from general practice and needs an agronomist's review; the selling
routes' text is general guidance. **Still to come:** yield, cost and
profit an acre from cited sources; nearest markets by distance.

## Building now

### 23. Crop cycles

**The farmer** opens a field and sees *Your crop* (once called this
cycle) under *This week*:
the crop (ours, or theirs), when to sow, when it comes off and this
week's work. Every field opens on it. One tap takes our
suggestion; *My own crop* changes the crop or the dates; *I have sown
it* records the real day (one far from the plan saves the plan
again with it). *How you grow it: With fertiliser / Organic* is one tap.
When nothing suits sowing soon, the card says so first ("Nothing suits
sowing on rainfed land before May"), then what to do meanwhile (a soil
test, the land preparation with its date) and what comes next. While the
plot's water and soil were never given, one line says what the
suggestion assumes ("Assuming rain only, no irrigation") with one tap to
set them; irrigation changes the answer completely in rabi. Once the
sowing is recorded, what we would have suggested no longer shows, the
work from before the sowing stops nagging (not overdue, not in this
week), and *What to buy* leads with what is still to buy. Under it,
closed until tapped: *What to buy*, *Feeding and sprays*
([24](#24-what-to-buy-and-feeding-and-sprays)) and *When to sell*
([25](#25-when-to-sell)). One more tap (*What comes after*) shows the
next two cycles, our suggestion beside their own, with a strip of the
months, and the switch to stop planning them. None of it is
asked for: a farmer who only says the crop still gets the dates and the
week's work.

**The app** works out the suggested line by rules: each cycle starts
after the one before comes off plus 15 days to prepare the land, and is
chosen with that crop as the last one (not the same family twice, a
legume after a cereal), with the crop recommender. A crop that suits
sowing (scores `SoonScore`, the recommender's good) within six weeks
(`SoonDays`) is preferred to a better one months later, and says why;
this cycle's sowing leaves a week (`ReadyDays`) to get seed and ready
the land when it can. The farmer's own
cycle wins where there is one; the cycles after it are suggested from
it, so changing a crop or a date moves them. Their own later cycles are
never changed, only checked: "Cotton now ends 2 January 2027; your
Groundnut sowing of 1 October 2026 is before that." A real sowing day
(the *Sown* tick of the season roadmap, or typed here) moves what
follows. The current cycle is the saved season plan, so the roadmap,
weather advice and prices work as before. Three cycles at most; the
later ones can be turned off; *Harvested: start the next cycle* moves
the line on, from two weeks before the harvest, after the farmer
confirms in the page what will happen. With the climate down, nothing is suggested and their own
cycles still show.

**Behind it:** `apps/farm/cycle` (the rules in `Compute`, `Service`,
`Store` with `cycletest.RunStore`, `cycle/sqlite`, `Addon`; the addons in
`cycle/addon`, picked in `cmd/farm`); routes `/api/farms/{id}/cycles*`;
tools `get_cycles`, `set_cycle`. Web: `cycles.tsx`, `cycles-data.ts`
(a lazy chunk), `plot.tsx` (the plot page and its tabs, a lazy chunk).
Design: [CYCLES.md](CYCLES.md). The cycle-0 plan and the cycle record
are two writes: the record wins first and carries the farm writes until
they are made, so a lost race or a crash never leaves half a change.

### 24. What to buy, and feeding and sprays

**The farmer** opens *What to buy* under this cycle: what to buy before
sowing and what later, in the units the shop sells (a 45 kg bag of urea,
13 tonnes of manure, seed in kg), for the plot's own area, and apart from
it a list of what to buy only if a pest or disease shows up, with when
to look. *Feeding and sprays* lists each step by date: the products and
how much for the plot and per acre, the water per acre, the days to wait
before harvest and the cautions; each feeding says what and why ("First
nitrogen feed: urea, 21.7 kg", "Sulphur feed: gypsum, 400 kg"). A
quantity is one number everywhere (one decimal under 100): the
shopping list shows what to buy, rounded up to what is sold, with the
need beside it ("11 kg · 10.3 kg needed"). Organic or conventional changes both
lists at once. Or they ask the assistant "what should I buy for the east
plot". Both notes show wherever a dose does: these are starter values for
an agronomist to review, and the product label wins.

**The app** works it out by rules from the crop, the area of each part
of the plot (an intercrop by its rows), the method, rainfed or irrigated
(from the plot's water source) and the sowing day: the sources' rates,
rounded up to whole packs, nothing banned or restricted in India, no
synthetic product on the organic route, nor anywhere an organic farmer
reads (the crop calendar names what to feed, not a product). The feeding steps are also
Season work's tasks ([22](#22-season-roadmap)). The model never makes up
a number: `get_inputs` gives the plan.

**Behind it:** `apps/farm/inputs` (the book, `data/inputs.json`,
`data/banned.json`), `cycle/addon` (`Inputs`, `Roadmap`); tool
`get_inputs`. Web: `cycle-extras.tsx` (a lazy chunk). Design:
[INPUTS.md](INPUTS.md). **Still to come:** an agronomist's review of the
values.

### 25. When to sell

**The farmer** sees *When to sell* under this cycle only when there is
advice: which harvest month has paid best in their district (while the
sowing is ahead), or whether to sell at harvest or hold and until when,
with the storage cost counted. Where there is not enough price history,
one quiet line says so, inside the cycle, never as an error.

**The app** builds a seasonal index of the crop's prices from the saved
mandi history of the district (or the state) and backtests it walk-forward
against simply selling at harvest; advice shows only where it beat that
on past years. Before sowing it weighs the harvest months reachable from
the recommender's safe sowing window. It is arithmetic, kept for 30
minutes; the `sell-or-hold` skill reads it from `get_cycles`.

**Behind it:** `apps/farm/prices` (`AdviseTiming`, the index, the
backtest, `ScanFiles` for India Data Portal and CEDA files,
`make farm-price-backtest`), `cycle/addon` (`Timing`). Web:
`cycle-extras.tsx`. Design: [PRICES.md](PRICES.md),
[CYCLES.md](CYCLES.md#when-to-harvest-and-sell-t147). **Still to come:**
validation on 10 years or more of real prices (only 5 were reachable);
most districts have too little saved history today, so it is mostly
quiet until the history grows or files are loaded.

## Planned

### 15. Crop doctor

A photo of a sick leaf or plant, the likely problem (pest, disease,
deficiency), what to do now in the farmer's language, and when to ask a
person. Uses the model's image input with the plot's crop and stage and
the weather; answers from the handbook's package of practices, and says
"not sure, show an agronomist" rather than guess.

### 16. Ledger by voice

"Spent 2,000 on urea for the east plot" becomes an entry; yield and sale
price at harvest; profit per plot and per season, with the price
estimates from [12](#12-crop-prices-estimates-and-mandi-prices) before
harvest. The numbers are Go, the model only turns speech into entries
the farmer confirms.

### 17. Offline and voice in the field

The app installs on the phone (PWA), opens without data, lets the farmer
walk a boundary or add a ledger entry offline and syncs later; voice in
and out in the local language for farmers who prefer not to type.

## Ideas

### 18. Field watch from satellites

Weekly greenness (Sentinel-2 NDVI, 10 m, free) per plot; an alert when a
plot browns faster than its neighbours. Also a cross-check that the plot
is cropland (ESA WorldCover).

### 19. Soil Health Card and land papers from a photo

The farmer photographs the Soil Health Card and the app fills the plot's
soil (pH, N, P, K, organic carbon) instead of guessing from colour; the
pattadar passbook or RoR gives the survey number and recorded area to
check against the drawn boundary.

### 21. For FPOs, dealers and lenders

Many farmers' verified plots in one view: crop area and expected harvest
across members, input demand for a dealer, a lender's check against a
verified boundary. Needs accounts and consent.

## What is most needed next

Ranked 2026-11-15, after crop cycles (23) with what to buy (24) and
when to sell (25) were joined into one path:

1. **Real farmers on the basic path, and an agronomist's review.** The
   draw, crop, dates and week's work path is ready to try in one
   district; the input doses (24) are starter values until an
   agronomist signs them off. Neither is code, both decide whether the
   rest is trusted.
2. **Price history for When to sell (25).** Load India Data Portal's
   Agmarknet files (ODC-By) for the pilot states so the advice can speak;
   CEDA's longer history is non-commercial only.
3. **Alerts on the phone (14), live; keys next.** Farmers will not open
   an app every day to look for an alert; the lanes and the Messages page
   are in. Next: a Telegram bot and an SMTP account (free), then WhatsApp
   and SMS once registered. The same lanes carry the phone and email
   sign-in codes of 13 (wired; an SMTP account gives free email codes).
4. **Crop doctor (15).** The question farmers ask most in season; it
   fills the "only if you see" list of 24 with a photo.
5. **Ledger by voice (16)**, with prices (12) and the inputs plan (24)
   giving cost and profit per plot.
6. **Offline and voice (17)** before field use at scale.
7. **Soil Health Card from a photo (19)**: better soil means better
   recommendations and doses; small once the model reads images for 15.

## Data providers

Farm data comes from a fragmented, changing set of sources, so every kind
of data is behind an interface with more than one provider, and the
provider is picked in one place (the `farm` binary's flags), never by a
switch inside a feature. A provider can fetch by API, by downloading a
file, or by reading a page; a fallback provider answers when the first
cannot; every number keeps the source it came from; one answer never
mixes two providers' numbers of the same kind.

**Free first** (owner, 2026-11-08). Pick free sources and free tiers; a
paid provider needs a free one beside it, or a line here on why there is
none. Anything not free, or free only for non-commercial use, is marked
in the *Cost* column and named in the PR that adds it.

| Data | Interface | Providers today | Fallback | Cost |
|---|---|---|---|---|
| Place of a point | `farm.Locator` | Nominatim (OpenStreetMap) | none (off) | Free; 1 request a second, attribution |
| Climate normals and sunlight | `agro.ClimateSource` | NASA POWER | none (off: no recommendations) | Free, no key |
| Map features | `osm.Source` | Overpass | OSM API (small boxes) | Free, fair use, attribution (ODbL) |
| Ground heights | `elevation.Source` | Open-Meteo (Copernicus GLO-90) | Open Topo Data (SRTM 30 m) | Open-Meteo: **free for non-commercial use only**, paid plan for commercial; Open Topo Data public API: free, 1,000 a day |
| Web research | `research.Providers` | Exa, Parallel (the farmer's key) | the other one, if the farmer connected it | **Paid per call** after their free credits; the farmer's own key, so it costs us nothing |
| Model | `models.Lane` | the first model of `-models` that answers: Claude (default) | the rest of the list, in order: Gemini (default), OpenAI, OpenRouter; only models that passed `make farm-eval` | Claude and OpenAI: **paid** per token; Gemini: free tier (daily limits, prompts may be used to improve Google's models); OpenRouter: **paid** per token, except `:free` models (daily limits, often slow, providers may log prompts) |
| Handbook search | `pkg/knowledge` | Gemini embeddings plus keywords | keywords only | Gemini free tier, 100 texts a minute; keywords free |
| Weather forecast | `weather.Source` | Open-Meteo, then MET Norway (`-weather`, tried in order) | the next in the list | Open-Meteo: **free for non-commercial use only** (under 10,000 a day), paid plan or self-hosting for commercial; MET Norway: free, CC BY 4.0, commercial use allowed with credit |
| Mandi prices | `prices.Source` (on `feeds.Provider`) | Agmarknet on data.gov.in (`datagov`, all India, daily; needs `FARM_DATAGOV_KEY`), price files (`files`: Agmarknet, data.gov.in or CEDA CSVs in `FARM_PRICE_FILES`) | the next provider, then every price saved before | data.gov.in: **free**, key on registration; files: free; CEDA: free with registration, check its terms before commercial use |
| Price history for sell timing | `prices.History` (filled by the mandi providers, or loaded with `ScanFiles`) | India Data Portal's Agmarknet files (2021 on), CEDA Agri Market's (2000 to 2023), as files | the saved history; with too little, no advice | India Data Portal: **free**, Open Data Commons Attribution (cite it); CEDA: free with registration, **non-commercial use only** |
| Experimental plants and varieties | `agro.Wide`, `Crop.Varieties` (embedded data) | FAO ECOCROP (the whole table, 1,282 plants kept); the invasive plants of the Global Register of Introduced and Invasive Species for India (GRIIS, CC BY 4.0); TNAU horticulture guide (2020) and the district contingency plans for varieties | none: the library alone | Free public documents. **ECOCROP states no licence**: FAO's database terms (CC BY 4.0, credit FAO) name its statistical databases and bar promoting a commercial enterprise with them, which a free app that credits FAO does not do. The data is not under the repo's Apache licence ([NOTICE](../../../NOTICE)); anyone using it commercially checks FAO's terms first |
| Growing methods (idea check) | `ideas.Book` (embedded data) | MIDH Operational Guidelines 2025, Annexure V (cost norms and assistance for mulching, tunnels, shade net houses, polyhouses, hydroponics) | none: the book alone | Free public document. The methods' effects on heat, light and water are starter values, not from it |
| Fertiliser, seed and spray values | `inputs.Book` (embedded data) | TNAU crop production guides (2020) and crop protection pages, the CIB&RC list, India's banned list (PPQS) | kind defaults for crops without values | Free public documents; starter values for an agronomist to review |
| Region data: what differs by place | `region.Set` (embedded base and overlays, plus the `-regions` folder) | ICAR-CRIDA district contingency plans (sowing windows), the PMFBY operational guidelines (insurance cut-offs and loss notice), state announcements as reported | the base pack | Free public documents |
| Message lanes | `notify.Lane` | web push, Telegram, email (SMTP), WhatsApp (Meta Cloud API), SMS (MSG91 or Twilio), each on when its keys are set; `-notify-routes` composes them | the next lane in a chain; at a lane's cost cap, the next | Web push, Telegram: free; email: free tiers of most SMTP providers (flag the one chosen); WhatsApp: **paid** per template message, needs Meta business verification; SMS: **paid** per message, needs DLT registration |
| Sign-in | `accounts.Lane` (redirect, secret or code lanes, `-signin`) | Google (`google`, OpenID Connect; needs `FARM_GOOGLE_CLIENT_ID` and `_SECRET`), password, invite codes, phone and email one-time codes | the other lanes turned on: a farmer can link several | Google, password, invite: **free**; phone and email codes: by the message lanes (14), at their cost: email free tiers, SMS and WhatsApp **paid** per code |
| News and knowledge | to plan, on `feeds.Provider` as prices are (weather can move onto it) | | | |

**Regions** ([REGIONS.md](REGIONS.md), T149). The crop library, the
inputs book, the crop cycle rules, storage values, support prices and
schemes (crop insurance first, as data) come from the region pack of the
plot's place: the base set with overlays for its country, state and
district laid on, the most specific winning field by field, every value
with its source and the layer it came from. Overlays are JSON files, the
built-in ones plus a folder (`-regions`, `FARM_REGIONS`), checked at
startup: an unknown key, an unknown crop or a banned product stops the
start, naming the file and the key. Built in today: Andhra Pradesh (its
kharif 2026 crop insurance), YSR Kadapa, Anantapur and Sri Sathya Sai (local
sowing windows from the ICAR-CRIDA district contingency plans; Sri
Sathya Sai, split from Anantapur in 2022, uses the undivided plan). A place with no
overlay gets the base, unchanged.

Paid things in the plans above, and the free way to start:

| Planned | Paid option | Free way first |
|---|---|---|
| Phone sign-in codes (13) | SMS or WhatsApp one-time codes (per message) | Google, a password, or a partner's sign-in code (all live, free) |
| Alerts on the phone (14) | WhatsApp Cloud API (per template message), SMS (per message), both capped by `-notify-caps` | Web push from the installed app, a Telegram bot, email on a free tier |
| Crop doctor (15) | Claude with images | Gemini's free tier reads images |
| Field watch (18) | Commercial imagery | Sentinel-2 (Copernicus, free) |

When a provider is added, changed or dropped, update this table in the
same PR.
