# 007/009 phone bar and polish

Screens, named as the pictures:
- phone-top: the person can download seasons 4 to 6 from the full width bottom bar. The tab bar is gone.
- phone-past: after the hero actions scroll past, the bar adds watched, lists and favourite controls.
- phone-toast: Blade Runner 2049 shows a mark toast with Undo above the bar.
- downloading: Severance downloads season 2 at 40 percent. The button fill and word come from titlePercent().
- on-server: all 19 Severance episodes are on the server and watched. The bar keeps the accent On server action.
- desktop-side: Apple TV appears with Subscription. The person can open See all and Related links beside the real cast.
- phone-side: the phone shows Where to watch, then real cast names and roles above the shelves.
- rows: the person can open Related titles and Videos. Related links form a scrolling row on the phone.
- no-action: demo.member has no first action. No phone bar appears and the tab bar stays.
- rtl: the finished Severance page mirrors the bar, actions and shelves in right to left.

Parts: TitlePhoneBar and TitleSidePanel are new. The bar reuses the earlier buttons. TitleHero marks the action row. AppShell hides the tab bar. ToastList lifts toasts. TitleRows and TitleTrailers supply the shelves.

Choices and limits:
- The accepted 007-004 season cards replace the old chips and episode shelf. Drop show stays quiet after More. The dropped line keeps Bring back.
- Severance supplies the cast-visible states. Its real cast names and roles come from titles.json. UNKNOWN: the source has no crew or cast portraits, so initials show and no Crew tab appears.
- Only Murders keeps 13 of 55 watched and 22 of 55 on the server. Blade Runner 2049 carries the toast state so those counts do not change.
- The four related titles are demo shelf choices. UNKNOWN: the source does not verify their relationship to Severance.
- The Simkl card is absent because no stable TMDB address form was verified. Letterboxd stays a movie link only.
- Related cards keep the green library check instead of the spec's On server badge. See all stays on desktop. The main bar slot keeps the accent pill in every state.
- The spec adds three icons after scroll. The concept shows the earlier bar only. The mockup follows the spec.
All 40 pictures were checked at full size. No unrepaired defect remains.
