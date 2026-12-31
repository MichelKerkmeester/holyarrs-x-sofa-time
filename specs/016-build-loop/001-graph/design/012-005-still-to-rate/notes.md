# Still to rate, phase 012/005

## What the person can do
- /profile/ratings lists finished titles with no own score, newest watched first, with Show {n} more.
- Desktop rows keep ten score buttons. One press saves, the row leaves and the count drops.
- Phone rows keep Rate, which opens the score sheet on that season.
- The toast after a save offers Undo, which puts the row back.
- The phone top bar holds back, the title and a list button that opens Rating history.
- Rating history lists own scores, newest rated first. A row opens the score sheet on its season.
- The score sheet on a title page gained a Still to rate link under the note.
- Empty screens say nothing left to rate, watch history off, or no watch history yet.
- While the server checks, the page says Checking what you finished. A failed read offers Try again.

## Parts
- New: StillToRateList.svelte, RatingHistory.svelte, routes/profile/ratings/+page.svelte.
- Changed: RatingSheet.svelte, YourScore.svelte, ratings.ts, ratings.svelte.ts, index.ts, requests.json.
- Reused: Sheet, Button, IconButton, Poster, EmptyState, LoadError, PageHeader, PageLoader.

## Choices the spec leaves open
- Desktop keeps a Rating history button in the header. The spec decision says desktop has none and the owner may want it in the profile page later. The plan asks for history pictures on desktop, so I drew the button. Say no and it goes.
- The date line and the Not on the server mark sit inside the one row link, so the whole left block opens the title.
- Empty screens use the clock, info, check and heart icons, which the spec does not name.
- The Kid picture mocks the sign-in answer with an age rating and a filtered list, because the filter is server work.
- Mocked picture addresses are protocol-relative, because Poster draws only https or root-relative sources and the demo picture server is plain http.
