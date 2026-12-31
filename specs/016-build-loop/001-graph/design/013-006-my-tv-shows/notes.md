# My TV shows (013/006)

/profile gains a My TV shows section: the shows the person watches, waits on or has finished.

## What the person can do
- See the first 6 shows that are not dropped, with watched counts and the next episode.
- Read On server, Next episode not on server or Not on the server on each row.
- On a phone, a card whose next episode is not here shows Download or the ask pill instead.
- A one-season show reads E3, not S1 E3. One episode left drops the +n.

## Parts and what is new
PosterCard, Shelf, Button, IconButton, Skeleton, LoadError, ProgressBar and QuickAsk, all existing. New: ProfileShows, ProfileShowCard, profile-shows.ts, the profile.shows.* keys.

## Choices the spec leaves open
- One data set feeds every phase: 8 shows, 184 episodes watched, 186 films. The totals of 013/003 count the same plays.
- The note stays full width below the columns. The concept puts it in the right column.
- airDate is a local helper. The app date format always carries the year, and dates read in en-US order.
- No state words are drawn. The up-next phase is unbuilt, so rows carry the server facts only.
- No shows hides the section. Only dropped shows keeps the heading with 0.
- history-off draws the no-plays case. With plays the page would look like filled, because totals count plays with history off.
- The variant states are what-ifs for the word forms. Their undrawn Home Town row takes the difference so the totals stay true.
- airsToday never happens at the fixed clock, so it is not drawn. Tomorrow and a dated day are drawn.
- The Download pill and the heart come from 013/005. The count is a muted number after the heading.
- The two summary cards clear the global card margin of app.css, so their tops sit on one line on desktop. The cards of a shelf start at the top of the row too, so every poster stands on one line.
