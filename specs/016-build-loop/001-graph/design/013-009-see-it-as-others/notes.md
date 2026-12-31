# See it as others (013/009)

/profile/{id} shows one person as others see them. The edit page gains See it as others do, /profile gains a share button, and a shared list links to its owner.

## What the person can do
- Open /profile/2 to see Ana: cover, picture, name, then only the parts her answer holds.
- See her favourites as poster grids with On server or Not on the server under each.
- Open her shared lists, each row a link to the list page.
- See her totals, her days watched in the last 30 days, and her scores.
- Open your own id for the preview: a banner names who sees it, Close preview goes back.
- Press See it as others do on the edit page. A Kid has no button.
- Press the share button on /profile. It shares or copies the address. A Kid has no button.
- Press the owner name on a shared list to open that profile.

## Parts and what is new
Avatar, PosterCard, Button, IconButton, Skeleton, LoadError, EmptyState, all existing. New: ProfileOther, ProfileLists, profile-other.ts, the /profile/[id] page, the profile.other.* keys. ProfileEdit takes an actions snippet. ProfileView gains the share button. ListHero links the owner name. The list page with its poster grid is a small stand-in for the list page of feature 4.

## Choices the spec leaves open
- One data set feeds every phase, as 013/008 draws it: Maya, Ana (user 2), Ben (user 3).
- The concept grids show no server marks. The spec names them, so each poster carries its mark.
- The nothing state also draws the no display name case: no shown name, so the page heads the person Someone on this server over a blank picture.
- The plan names a large list state. Not drawn: Ana has 5 scores, so the Show all cut never shows, and a longer list would push the cover out of view.
- The banner names the other adults from the people route: Ana and Ben here.
- The share button uses the new share icon of the icon set, not the upload arrow, so sharing looks the same everywhere.
- In the preview the lists block shows your own shared lists, as the spec says.
