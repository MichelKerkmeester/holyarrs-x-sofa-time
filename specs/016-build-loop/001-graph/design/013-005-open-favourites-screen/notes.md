# Open favourites screen (013/005)

Builds on 013/003. /profile gains two favourite shelves, and /profile/favourites lists every hearted title.

## What the person can do
- See Favourite TV shows and Favourite movies on /profile, newest first, each with View all (n).
- Open /profile/favourites, switch TV shows (n) and Movies (n), and press a heart to take a title off. The toast holds Undo.
- Read On server on a card that is here, or press Download on one that is not. A manager gets the add sheet, a member who may only ask the ask sheet.

## Parts and what is new
PosterCard, Shelf, FilterChips, IconButton, Button, Skeleton, LoadError, EmptyState and the requests sheets through QuickAsk, all existing parts. New: ProfileFavourites (page and shelf variants), ProfileDownload, profile-favourites.ts, the /profile/favourites route, the profile.favourites.* keys.

## Choices the spec leaves open
- One made-up list in every phase: 9 shows, 12 movies. Dark and Blade Runner 2049 are the newest and not on the server, so both marks show in the first row.
- The heart sits bottom right, where PosterCard puts every card action. The plan says top right, but that corner carries the on-server check. Every title here is a favourite, so the heart draws filled and red as the pressed heart, with its pressed state kept for screen readers. A style rule fills the existing heart path, because the icon set draws outlines only. Only the undo state takes the heart off.
- In the empty state, Back to profile sits on one line with the button, centred. Under the button was the other choice.
- The two summary cards clear the global card margin of app.css, so their tops sit on one line on desktop. The cards of a shelf start at the top of the row too, so every poster stands on one line.
- The chips hug the start edge as the concept shows. FilterChips itself is unchanged.
- The Download pill has no icon: with one, the word truncates on the narrow phone card.
- The manager add sheet is not drawn. Its one-tap mode is feature 2 work, and the demo folders would name this machine's paths. The ask sheet is drawn with the real QuickAsk.
- The Kid list keeps only titles at or below TV-14: Wednesday, Spirited Away, Toy Story.
- filled scrolls to the shelves so they are visible on a phone.

## Picture check
- All 40 pictures were checked at full size in both modes. The four filled pictures were shot again after the shelf cards were aligned to the top of the row: nothing cut, nothing overlapping, counts and marks agree.
