# 010/009 match chooser

Shows only the screens that are new or changed here. The earlier screens stay in 010/003, 010/006 and 010/008, whose notes name their choices. This replaces the placeholder with the help card and adds the chooser step.

## What the person can do

- done: see the help card and Choose matches. done-after is the same view after The Office is matched: its 6 episodes came across and two titles still wait. The 8 items the placeholder counted are exactly the pending rows of the 3 open titles.
- matches: pick one candidate per title or leave titles for later. matches-picked shows the United Kingdom Office and the 2021 Dune picked, and Save sends the picks and returns to the done view.

## Parts

Real parts: Button, Icon, LoadError, SettingsCard, Skeleton, native radios in a fieldset, and every part of 010/008. New: MatchChooser and the match words. MatchPlaceholder is deleted.

## Choices the spec leaves open

- The spec names the phone title and breadcrumb Choose matches and the heading Which one did you watch? The plan prose reuses one key for both. The pictures follow the spec.
- The top bar shows one parent crumb, so the chooser trades the Profile crumb for Bring in your history. The concept draws three crumbs.
- The phone keeps the settings chrome above the chooser back row, and the hint line shows there too. The concept phone draws a bare screen without the hint.
- The placeholder is deleted, so the failed view no longer counts what did not come across. The plan wires the help card to the done view only, though the API also allows failed runs.
- Save sends one PUT per pick in list order and stops at the first failure. The busy, failed, conflict and empty save states are not drawn.
- Save at zero reads Save 0 matches, disabled. The plan's saved line has no drawn place: a save returns straight to the done view.
- The plan lists one done picture. done-after is drawn too, because REQ-003 names the done view with two titles left. Same-name titles are told apart by country and year, as the concept draws.
- The chooser is reached by a pushed entry from the done view and left with a replaced one. Pictures load each step's address directly, like the design system pictures.
