# Farm app: how its screens are designed

> The rules the farmer's screens follow (T156, 2026-11-29). Who uses it:
> small farmers in Andhra Pradesh (Kadapa, Anantapur, Sri Sathya Sai),
> on cheap Android phones, in the sun, many reading little English.
> Code: `web/apps/farm/src/big.tsx` (the pieces), `words.ts` (the words),
> `firstrun.tsx`, `plot.tsx`, `cycles.tsx`.

## The rules

1. **One question a screen.** The first run asks, in order: *Where is
   your land?*, *Do you have water besides rain?*, then shows what is
   good to sow, then asks to *Mark your field*. No step counter, no menu,
   no map until the last screen.
2. **Value before work.** The crops and their dates come before any
   drawing. Drawing the field is what turns them into a plan for that
   field, and the screen says so.
3. **Basics on the home, the rest one row away.** A field's home is: a
   cut-off soon (the insurance) as a warning, *This week*, *Your crop*.
   Everything else (weather, the season's work, prices, map, plan, other
   crops, land, sun, edit) is a row under *More about this field*, a page
   with a way back. No tab bars on phones.
4. **No icon alone.** Every icon has its word beside or under it (Menu,
   Alerts, Ask). Crops get a picture, so a farmer who reads little still
   knows them.
5. **Plain words.** "Mark your field", not "draw the plot boundary";
   "Your crop", not "this cycle"; "I have sown it". Dates as the farmer
   says them ("14 Mar"; the year only when it is most of a year away);
   a sowing window open now reads "Now, until 31 Jan", one longer than a
   season "From 6 Jun".
6. **Telugu and English, one tap.** The language pill is on every first
   screen and in the menu; the phone's language picks the start. Crop
   names show in Telugu whatever the phone is set to (the pilot's
   language); the farmer's language comes first. The Telugu strings need
   a native speaker's review.
7. **Never a dead end.** A refused GPS opens the village search; crops
   that fail to load offer *Try again* and *Mark your field*; nothing to
   sow now is said plainly, with the next time.

## Sizes and colours

| | |
|---|---|
| Body text | 18 px (phones: the app's root is 112.5 %); never under 16 px |
| Headings | the question 28 px bold; card titles 20 px; the crop 24 px bold |
| Buttons | 56 px tall, full width, 12 px corners, 18 px semibold; second choice outlined; third a plain link 48 px tall |
| Touch targets | 48 px or more, 8 px apart; map zoom buttons 48 px |
| Cards | white, 2 px border `#d6d3d1`, 16 px corners, no shadow; the whole card is the target |
| Text | `#1c1917` on white; quiet text `#44403c` or `#57534e`, never lighter |
| Primary | `#3f6212` with white text (about 7:1) |
| Warning | `#fef3c7` with `#78350f` text and a 4 px `#d97706` left edge, and an icon |
| Focus | a 3 px `#3f6212` outline, 2 px out; a new screen moves focus to its question |

Status is never colour alone: a warning has its icon and its words.
