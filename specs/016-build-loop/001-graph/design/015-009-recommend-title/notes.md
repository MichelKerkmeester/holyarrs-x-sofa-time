# Recommend a title (phase 015/009)

A round Recommend button sits with the title actions. It opens a sheet that
lists the people who follow me back, each with a status and a checkbox. The
send button names the number picked. Sending closes the sheet and toasts the
count. The Following page gains a "Recommended to you" shelf whose count opens
a sheet with all rows. Unseen rows carry a dot.

Parts: the title page of phase 008, ActionButton, Sheet, Button, Avatar,
EmptyState, LoadError, Skeleton, Shelf, PosterCard. New: RecommendButton,
RecommendSheet, Recommended.

Choices the spec leaves open:
- River, Ada and Milo follow me back. Night Owl's request is still open, so
  Night Owl is not in the sheet.
- Drawn on Dune. River has not watched it, Ada has it on the watchlist, Milo
  already watched it. The people row shows Night Owl and Milo.
- The button icon is arrowUpRight. The plan names no icon.
- fail draws the 404 case. Milo stopped following back, so the reloaded list
  drops him and the ticks stay.
- The sheet footer shows only when it holds buttons. The shelf count reads
  "3" ("3+" with more pages) and opens the sheet.
- unseen draws one unseen row with a dot. No route marks a row seen here.
- A Kid sees no button and no shelf. The Kid state answers the member role
  with a max rating, so the page shows the member view with the More tab.
- The 21st tick (at most 20) is not drawn. Its words stand in profiles.json.
- The sheet uses the real Sheet header with its close button. The send button
  reads "Recommend" while nobody is picked, and "Recommend to n people" after.
- The Recommended to you shelf starts at the same left edge as the day rows
  below it. The people row on the title page starts at the left edge too,
  with the people beside each other as pills.
