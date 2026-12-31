# 007/002 Download labels and Check releases
Show: Download seasons 4 to 6 while season 3 downloads. One click keeps each
missing season up to date and searches it, one at a time. Movie: Download when
released opens the add sheet, Check releases the release list. Released movie:
Download. Member: Request in the first slot. More keeps Hide only.
Parts: ActionButton, TitleHero with its afterTrailer place, OneRowChips,
TitleScores as tiles, ActionMenu, FollowButton, TitleInfoMenu.
New: TitleDownloadButton, TitleScoreTiles, title-download-words.ts, title-facts.ts.
Choices the spec leaves open:
- Follow, More and the watch links moved after Trailer, behind the divider.
- The bell stands before More everywhere, in the Library and outside it.
- The divider hides when the controls wrap to a line of their own, so no
  divider starts a line. A small script checks the wrap.
- On desktop the action row uses the full width of the art. The title and
  facts keep their narrow column.
- The age rating chip left the facts line. It stays in the About band.
- The side credits lost the Genres and Network rows. Genres are chips now.
- No TMDB tile in the score row. TMDB stays in the About ratings card.
- A season already downloading is not named missing (SC-007). A phone movie
  keeps no tiles row. Its facts line ends with the IMDb score.
- Trailer cards show the title's own art. Video covers sit on an outside host.
- The spec moves the row into TitleHeroActions.svelte. The mockup keeps it
  inline in the TitlePage copy. The screen does not change.
- The concept draws the actions below the hero on a phone. Spec wins.
All 20 pictures looked at full size again after the repair. Nothing wrong.