# Phase 015/004: Same-server profiles

## What the person can do

- Open `/profiles/nightowl` and see the profile header: cover, picture, name, @handle and bio.
- See the In common with you block with both counts, five posters and a View all link. The label says Compared on your server.
- See Watching now with progress bars, Recently watched with days, Favourites, Public lists and Totals, each only when that part is open.
- Get a not-found state when the handle is unknown or the person went private.

## Parts used

Skeleton (loading), LoadError (error), EmptyState (not found), Avatar (header), Icon, Button (View all, Go back). Posters are plain img tags with demo server addresses. Sections use page-level layout with existing tokens.

## New parts

No new shared part. The profile header, in-common block and section rows are page-level layout.

## Choices the spec leaves open

- The cover uses the Dune backdrop, because Dune is in the favourites list. The spec says the cover is the favourite backdrop feature 8 stores.
- The avatar falls back to the generated placeholder (initials NO), because no avatar URL is set in the mock data.
- Days read "26 Dec" and similar. The spec says day-only labels in the viewer's time zone, at least a day old. The clock stands at 28 Dec 2026 12:00 UTC, so 27 Dec and earlier are old enough.
- Interstellar shows as not on the server, to draw the off-server mark the spec names.
- The in-common block shows 6 titles with 5 posters and a View all (6) link. The posters share the row width, so they fit the card on the phone and fill it on the desktop.
- Severance shows Season 2, Episode 3 of 10. Season 2 really has 10 episodes. The Last of Us shows Season 1, Episode 5 of 9. Season 1 really has 9 episodes.
- The nothingopen state draws a profile with only the profile part open. The in-common block shows one line, "This person shares nothing more.", instead of zero counts.
- The loading state draws skeletons in the form of the page: cover, header, and two cards.

## Picture check

- found: all four clean. Desktop shows header, in-common, Watching now and the start of Recently watched. Phone centers the header and stacks sections. The five posters fit the card on both.
- nothingopen: all four clean. Header and the one-line in-common block only.
- notfound: all four clean. EmptyState with Go back.
- error: all four clean. LoadError with Try again.
- loading: all four clean. Skeletons in the form of the page.
