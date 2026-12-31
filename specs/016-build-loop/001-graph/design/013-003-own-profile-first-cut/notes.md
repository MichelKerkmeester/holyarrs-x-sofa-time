# Own profile first cut (013/003)

The signed-in person opens /profile and sees their name, picture, role, watched totals, the current download and the Still to rate link.

## What the person can do
- See their display name (or sign-in name), picture with an accent ring, and role line.
- Open the alerts panel from the bell. Open Settings (owner) or Account (member) from the gear.
- Read three totals: Episodes, Movies, Total time (marked as an estimate).
- Open Downloads from the download card, which names the season of a one-season download.
- Follow the Still to rate link with its count, and read the privacy note under the page.

## Parts and what is new
Avatar, IconButton, Icon, ProgressBar, Skeleton, LoadError, EmptyState, all existing. The page draws its own header because PageHeader cannot hold the bell and gear on a phone. New: the /profile route, lib/profile (ProfileView, profile-totals, profile-download), profile.json, the Profile row in the sidebar, frame.nav.profile.

## Choices the spec leaves open
- The display name Maya is made up. The demo account has none.
- Totals are made up and agree with 013/006: 184 episodes over 8 shows, 186 films, 18 d 16 h.
- The download card shows Squid Game season 1 at 40%, as the demo server holds it.
- The Still to rate count (31) is stubbed. The route belongs to feature 7. A complete answer shows its total, including 0, so the empty state reads 0.
- The phone top bar after scrolling is not shown: the page is too short to scroll here.
- The shield icon next to the role line is 16px and exists in the icon set.
- Kid state: the auth answer is stubbed with max_rating TV-14 and role member. Totals are lower (16 episodes, 42 films, 3 d 3 h) and agree with 013/006.
- The two summary cards clear the global card margin of app.css, so their tops sit on one line on desktop and the phone gap stays even.
