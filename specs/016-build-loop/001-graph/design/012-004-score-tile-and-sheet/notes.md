# Score tile and sheet, phase 012/004

The title and Library pages carry a Your score tile first in the score row. Without a
score: outline heart, ?, /10, Rate. With a score: filled heart, number, /10, You. A press
opens the sheet, a bottom sheet on phone, a dialog on desktop. Ten score buttons, a Note
field with a lock and Only you see it, Save score, Delete score when a row exists, Cancel.
A show with a season row adds a Score for choice. Save and delete answer with a toast and
Undo. Parts used: Sheet, Button, Icon, Skeleton, TitleScores, the facts row, the About
card. New parts: YourScore, RatingSheet, the ratings store, the lock icon.

Choices the spec leaves open:
- Score row directly under the facts line, not after the story, where the tile fell below
  the fold on phone and desktop.
- Sheet titled Your score. A route snippet cannot see the title name.
- Note field is a textarea that grows with a long note up to a cap, then scrolls.
- Read still out: placeholder shapes and no Save. Failed read: error and Try again.
- Offline is drawn as a failed read. This page has no global offline mark.
- A Kid sees the same tile and sheet, so no Kid picture. Hidden titles never reach the page.
- Show pages show no TMDB tile next to You. The demo server gives shows no votes.
- The lock icon is new and needs a row in design-system/assets/icons.md at build time.
- The Library route change will live in LibraryTitlePage.svelte at build time. The tiles
  stand in for the firstScore place of feature 2 phase 002, not built yet.
- Data set: Blade Runner 2049 has 8 with a note, Severance season 1 has 8 with a note,
  Dune has 9 with a long note. Hostiles has no other score.
