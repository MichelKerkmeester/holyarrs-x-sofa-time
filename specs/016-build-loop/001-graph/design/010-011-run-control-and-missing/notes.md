# 010/011 run control and missing

Shows only the screens that are new or changed here. The earlier screens stay in 010/003, 010/006, 010/008 and 010/009, whose notes name their choices. This adds Stop, the stopped run, the latest run on the plain address, and the Watchlist choice.

## What the person can do

- run: watch the import and Stop it. run-stopping shows the button busy while the stop request runs, so a second press sends nothing.
- stopped: see Import stopped, the tiles of what came across and Undo import. A stopped run that wrote nothing shows the same heading without tiles.
- latest: open the plain page address and land on the newest run that is not undone, here the done run that downloads. done-ask shows the member's sentence and the missing titles that failed. A running latest opens the run view, and a failed list read opens step 1.
- check-ask, check-no-missing and check-download: choose what happens to watchlist titles that are not on the server. The second card is disabled when nothing is missing, and its line asks or downloads by what the account may do.

## Parts

Real parts: Button, Icon, Skeleton, SettingsCard, native radios in a radiogroup, and every part of 010/009. New: the Stop button, the Watchlist block with its two radio cards, and the stopped heading. No part is redrawn.

## Choices the spec leaves open

- Stop has no confirm sheet, as the spec says. The button is busy while the request runs, which also disables it.
- The stopped view shows Undo import alone, without Go to Up next, because the spec names only the tiles and Undo.
- A stopped run keeps the tile of the part that was mid read, because its rows were written. Parts that never started show no tile.
- The stopped and latest tiles sit in one grid with equal heights, the same repair as 010/006. The last odd tile takes the full width on phone.
- The plain address opens the done view of the newest run. Step 1 keeps its own address, ?step=source, and Import something else leads there.
- On the phone the block shows the count next to the heading instead of the note, and the first card drops the number, as the spec words say.
- The second card is disabled here because nothing is missing, and it shows no sub line, because there is nothing to start on. The other trigger, the Watchlist switch off, cannot happen on the phone, which hides that row.
- The asking pictures answer the session read with the made-up member account, because the demo sign-in is the owner.
