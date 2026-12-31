# The following feed (phase 015/008)

The Following page lists what the people I follow watched, grouped by day.
The tabs switch between You and Following. The Lists tab shows their shared
lists. A title page shows who I follow there, with their status. The page
keeps the hide button of phase 006.

Parts: PageHeader, EmptyState, LoadError, Skeleton, Button, Avatar, Badge.
New: ProfileTabs.svelte, ListsTabs.svelte, FollowingFeed.svelte,
PeopleOnTitle.svelte, the following and following/lists pages, and the
titleExtras place.

Choices the spec leaves open:
- I follow Night Owl, River, Ada and Milo. The feed answer carries a
  followed count so "follow nobody" and "no news" stay apart. The plan
  does not name that field.
- The row word counts the episodes the answer holds. Episodes beyond my
  reach stay hidden, so the two feed states differ only in data no
  picture shows.
- The plan names routes/library/[id]/LibraryTitlePage.svelte as the second
  title address. That file does not exist, so only /title/ is drawn.
- The tab targets /profile and /lists do not exist yet. The tabs are drawn.
  The targets are not clicked.
- A Kid viewer gets 404 on the feed routes, so no Kid screen is drawn.
- The people row on the title page starts at the left edge, like the other
  sections. The people stand beside each other as pills, as Cast and crew
  does. The class names avoid the title page's own tp classes.
- The sample posters of a list share the width of the card in four equal
  columns, so the fourth never sticks out. Three samples leave the fourth
  column empty.
