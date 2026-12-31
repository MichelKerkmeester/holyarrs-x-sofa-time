# 013/013 Badge moments

A check tells new badges and levels once, in one centered message. Dates stand on the badges page and the level card. A switch on Edit profile turns it all off.

- badge: one new badge over /profile, with the day it was reached.
- level: a new level, with the rank sign and the rank name.
- many: three new badges in one message.
- summary: after an import, one line with the badge count and the level.
- badges: the Level and badges page, with dates, Almost there and Earned, 23 of 60.
- nodate: the badge with no date reads Date unknown under its line.
- levelcard: the level card on /profile carries the day it was reached.
- switch: Edit profile as 013/008 draws it, plus the Levels and badges card below the card of what others see, its switch at the right, saved at once.
- off: the badges page says it is off and links to Edit profile. /profile keeps no card.

New: BadgeNews, level-news.ts, the dates, the off state, the switch card. The badges page and the level card are 013/010's own, with only the dates added. Edit profile stands as 013/008 draws it: picture, name, cover, the switches at the right, Save in a bar at the bottom of the phone, no tab bar there. Reused: Sheet, Button, Icon, ProgressBar, EmptyState, Skeleton, LoadError, SaveBar, Avatar, Field.

Choices the spec leaves open:
- Reduced motion is on in every picture, so the sign stands still.
- The level reached date rides on the level answer. The route is not built.
- The One forms of the badge lines are plain singulars where the table is silent.
- First shelf has no date. The concept's rosettes are not drawn, the icon set has none.
- The dates span the 14 months with a play, November 2025 to December 2026. Andor was the first show finished, on the day of its last play.
- The switch card stands below the card of what others see, its title inside the card and its switch at the right like theirs. Save stays off while nothing changed.
- The cover picker stands in CoverPicker.svelte, because ProfileCover.svelte in this clone draws the cover behind the /profile header.
- The /profile page behind the messages draws as 011 repairs it: cover, equal cards, share icon.
