# Level and badges (013/010)

/profile gains a level card that links to /profile/badges. That page shows the level, the badges close to earned, the earned badges and all 60 badges. The profile of another person gains a level line under the totals.

## What the person can do
- See the level card on /profile: sign, name, bar, words to the next level, earned count. It links to /profile/badges.
- On /profile/badges see the level card, Almost there with the closest badges, and Earned with the badges won.
- Open All badges to read every family, each badge with its line when earned or its count when not.
- See the level line on another person's profile, under What Ana watched.
- See a skeleton while the level loads, and a LoadError with Try again when it fails.
- A new account sees level 1 with First up and no earned badges. A Kid sees the page with the counts the Kid limit leaves.

## Parts and what is new
ProgressBar, Button, Icon, Skeleton, LoadError, all existing. New: ProfileLevelCard, ProfileBadges, profile-level.ts, the /profile/badges page, the profile.level.* keys. ProfileView puts the card first in its row. ProfileOther gains the level line.

## Choices the spec leaves open
- One data set feeds every phase. Maya has 556 points, level 8 Regular at 48 percent, 23 of 60 badges, and 21 favourites as 013/008 draws them. Ana has 179 points, level 5 Curious eye at 92 percent.
- The Kid is Maya with the TV-14 limit, as 013/003, 013/006 and 013/008 draw her: 16 episodes of Wednesday, 42 films, 2 rewatches, 3 favourites, 75 hours. Level 4 Curious eye at 98 percent, 9 of 60 badges. The counts assume no scores, no own list and one month with a play, which no phase names. Sam, the made-up member of the level 1 state, is assumed the same way.
- The plan names a level 50 state and a long level name state. Not drawn: level 50 needs another made-up account and would stretch the one data set rule. The level1 state covers the long name, Opening scene.
- The concept draws amber bars and medal glyphs. Hard colours are forbidden and the icon set has no medal icon, so the mockup uses the accent colour and the star icon.
- The concept card shows no sign. The spec names a picture sign for each level name, so the card carries the rank sign.
- The concept says Finished a series. The plan says Finished a whole show and the app does not use the word series, so the mockup follows the plan.
- Earned and open badges differ in words, a line against a count, not in colour alone. The badges page card hides the earned count, the Earned heading carries it.
- A partial answer hides the of 60 words and says some badges could not be counted just now.
- The spec gives no words for the totals of another person, so the heading names them: What Ana watched. On desktop the level, totals and download cards stand in one row of equal height.
