# Follow requests and privacy (phase 015/007)

On a profile page the person follows someone, withdraws a request, or
unfollows after a sheet. The Followers page lists the people who want to
follow (Accept or Decline) and the current followers, each with a menu:
Remove follower, Block, Report profile. Block and report ask in a sheet.
Blocked people show under Blocked with Unblock. The settings page gains a
Followers row with the number of waiting requests.

Parts: the profile page of phase 004, Button, Menu, Sheet, Avatar, Badge,
PageHeader, EmptyState, LoadError, Skeleton. New: PersonFollowButton.svelte,
BlockReportMenu.svelte, routes/settings/profile-visibility/requests/+page.svelte
and the Followers row on the settings page.

Choices the spec leaves open:
- Phase 003 used the handle nightowl for my own page. Here Night Owl is
  another person, as in phase 004. No picture shows my own handle.
- The settings picture answers the handle demo-owner for me. It is not shown.
- A Kid viewer is refused with 404 on the profile route, so there is no Kid
  screen to draw beyond the not-found page.
- On a phone the row menu opens as a bottom sheet with the person on top. On
  desktop it is a popover menu. Both are drawn.
- Decline keeps the plan word "Let them ask again" as the toast action.
- The in-common posters share the row width, so the fifth poster fits the card
  on the phone. On the settings page the Always shown mark keeps its own width
  on the phone instead of stretching over the row.
