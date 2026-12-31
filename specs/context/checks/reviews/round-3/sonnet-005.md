REPAIR

Synthesis: largely right on the existing code (title page layout, routes, soft delete, owner-only watched write, line cap). It missed two existing tests tied to the hero and More menu, and it speaks of "server progress" without saying the title page has no such element. The specs carried that gap on.

Specs: not ready. 002 breaks existing tests. 003's Undo and sheet run into TitlePage.added(), which navigates away. 004 to 007 do not fit what feature 1 has already put in SeasonFolds, and they hide or misstate own marks on shows. 008 deletes Watchlist rows that feature 4 only filters. Several concept elements have no phase.

Biggest risk: data loss in 008 (S005-01), then the unbuildable one-tap flow (S005-02).

Shared decisions: I found none that is harmful for this topic by itself.

Not checked:
- No build, test or browser run; all findings come from reading.
- Screens: I opened only t-show-d, t-after-d, t-magain-d and t-mark-d. No phone shots.
- Plans and tasks of 009 and tasks of 007 and 008 were read in part or only through their spec requirements.
- Phase files of other topics were read only where this topic uses them. Feature 8's favourites store form was not compared.
- phases.json file lists, research lineages (none seen), design system and code skill steps, validate.sh.
- Kid and permission rules of routes owned by features 1, 4 and 8 were taken from their plans, not tested.
