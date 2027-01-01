# Shared decisions for the ten features

These hold for every feature spec. A spec that finds one of them wrong says so with file and line, and does not work around it.

## 1. Our migrations run in their own series

HolyArrs applies only migrations whose number is higher than the highest one in the database (`app/backend/internal/core/database/migrate.go`, function `plan`). It refuses two files with one number (function `loadMigrations`). Release 1.4.22 ends at 0291, and upstream added nine main migrations between 1.4.12 and 1.4.22.

So our files cannot stand in `migrations/main`:

- With the next free number, a newer release brings the same number. After renumbering, an existing database skips the upstream file or runs ours twice.
- With a high number such as 9001, an existing database skips every later upstream migration.

Decision: our tables get their own folder `migrations/fork/` with its own bookkeeping table, for example `fork_schema_migrations`. That series runs after the main series, on the same `holyarrs.db`, with the same backup and checks. Feature 1 builds this first, as its own phase. Every other feature with a table depends on that phase.

## 2. One feature defines each table

| Tables | Defined by | Read by |
|---|---|---|
| Fork migration series | Feature 1, first phase | 4, 5, 7, 8, 10 |
| Own plays and hidden plays | Feature 1 | 2, 3, 4, 5, 8, 9, 10 |
| Watchlist, lists, list items and list sharing | Feature 4 | 2, 5, 8, 10 |
| Import runs, used for undo | Feature 5 | 1, 4, 7 |
| Personal ratings | Feature 7 | 5, 8, 9, 10 |
| Favourites and profile settings | Feature 8 | 2, 10 |
| Stored month summaries | Feature 9 | 8, 10 |
| Everything for public profiles and following | Feature 10 | none |

A feature that needs a column in the table of another feature names it as a request to that feature.

## 3. Rules that hold everywhere

- A title is keyed by kind and TMDB id, so it can be tracked while it is not in the Library. Shows without a TMDB id need an answer in feature 1, and the others follow it.
- Tracking never starts a download.
- Every table with a person in it is cleared in `accounts/store_delete_person.go`.
- Every route has a permission, a scope, a part owner and a Kid account rule. A route without a permission is for the owner only.
- Every screen works in light and dark, on desktop and phone, and right to left.
- New files are better than edits in upstream files, because each edited upstream file can conflict on a move to a newer release. Each spec lists the upstream files it must edit.
- Our own words avoid the words HolyArrs bans in the app (`app/backend/cmd/holyarrs/words_test.go`), such as Activity, Discover, Collections and Series. The concept page uses some of them, so name the screen differently.

## 4. Who builds the shared screens parts

- **Marking parts:** feature 1 builds the tick, the date sheet, the question about earlier episodes and the Undo toast as parts that can be used again, and uses them on the show cards in the Library and on its own history page.
- **Title page:** feature 2 owns every change to `TitlePage.svelte` and the buttons there. It uses the marking parts of feature 1 and builds no second version. Feature 1 does not touch the title page.
- **Rewatch:** a second play of the same item is a new row in the own plays. Feature 1 offers it in its API from the first version.
- **Lists button and heart:** feature 2 places them, with the routes of features 4 and 8.
- **Menu:** features 3, 4, 8 and 9 each add one entry to the menu. They add it in their own phase and name the order: Up next, Lists, then the profile entries.

## 5. Rows that came from an import

The own plays, list items and ratings each have a nullable `import_run_id`. The feature that defines the table adds that column from the start, without a foreign key, because feature 5 comes later. Undo of an import deletes by that id.

## 6. Decisions after the review of all specs

These win over any spec, over `phases.json` and over a fix that a reviewer proposed.

1. **Feature that defines, wins.** The spec that creates a table, route, function or screen part owns its exact form. Every other spec quotes that form.
2. **Numbers of fork migrations.** Files are named `<next>_<name>.sql`. `<next>` is the first free number in `migrations/fork/` when the phase is built. No spec fixes a number, except `0001` for the first file. A check finds a file by its name, like `*_user_lists.sql`.
3. **Import column.** It is called `import_run_id` everywhere, INTEGER, nullable, without a default and without a foreign key. NULL means added by hand. It exists on `user_plays`, `user_lists`, `user_list_items` and `user_ratings`. Undo deletes the items of the run first, then a list of the run only when it has no items left.
4. **Import functions.** Phase `010/confirmed-import-job` adds the import and undo functions for plays and lists, in new files in the package that owns the table. For ratings it uses the functions of `012/ratings-table-store` as they are.
5. **Import states.** The tables of `010/import-run-ledger` keep their state lists. A run makes one row for each of the four parts, and a part that was not chosen is `skipped`. There is no state `partly_done` and no state `off`. The page works out "partly done" from the parts. The preview answer is defined once, in `010/preview-api`, with `allowed` and an entry per part. The upload answer is the one of `010/sofa-time-reader`.
6. **Play routes.** `POST /api/v1/my/plays` always answers 201 with `ids`, `title_id` and `watched_at`, from its first phase. One episode goes in `season` and `episode`. The list `episodes` comes in phase `006/dates-and-month-api`, and `006/episode-tick` sends one episode. DELETE answers 204 without a body. PUT answers `id` and `watched_at`.
7. **Watch time.** `user_plays` has no `watch_ms`. Hours come from the running time in the Library or from TMDB and are marked as an estimate. The profile, the month and the year show them.
8. **Own and synced plays together.** `006/synced-join-and-dedupe` owns `monthOwnPlays`, `monthEntry` and an exported read for many titles at once that other packages use. Display numbers come from the item numbers in `mediafiles`, because `mediaservers` may not import `shows`.
9. **Marking parts.** `plays.ts`, `plays.svelte.ts` and `PlayTick.svelte` of feature 1 are the only client, state and tick. Feature 1 exports all of them from `lib/mediafiles/index.ts`. Feature 2 and others make no second version.
10. **Files at their limit.** `accounts/scopes.go` and `core/parts/table.go` have exactly 800 lines and the check allows no more. New routes go in new files with their own `init()`, as `core/parts/table_my.go` already does.
11. **Plugins.** The phase that adds a route also adds it to the closed list in `accounts/plugin_scopes.json`, and runs `TestEveryRouteMappedOrClosedForPlugins`.
12. **Release gate in the Calendar.** The API sends no `gate_reason`. The words come from `gate_driver` and the date.
13. **Code skill name.** The folder is `sk-code--holyarrs` and the link `.skilled/skills/local-sk-code--holyarrs`. The `name` inside `SKILL.md` is `sk-code-holyarrs`, with single hyphens, as the skill of the Transcriber does. No phase runs the packaging check that compares the name with the folder. Checks use the scripts of the skill itself and not `compiled-route.cjs`.
14. **Design system check.** The command is `node design-system/scripts/check.mjs` from the repository root. No npm script is added and no file of HolyArrs is edited. The division of parts over layers is the one of `002/part-docs-atoms` and `002/part-docs-organisms`.
15. **One visibility setting.** Feature 8 starts with `profile_settings`. Phase `015/visibility-settings-api` takes those choices over into the parts of feature 10, never wider than they were. From then on the parts decide everywhere, also for `GET /api/v1/users/{id}/profile` and for hidden titles, and the old switches make way for a link to the new page.
16. **Later features hook in themselves.** When a list is deleted, when somebody is blocked or when a title is hidden, the phase of feature 10 that needs it adds the call in the older code, in the same transaction. Older features build nothing for it in advance.
17. **Audiences.** `this_server` means every signed-in person who is not a Kid, also somebody whose follow request waits or was declined. A list leaves the server only when both the lists part and that list are open to everyone. Making something less visible deletes or replaces what was already sent.
18. **Not found.** Every lookup of a handle or a person gives the same 404 for unknown, private, blocked, removed and Kid.
19. **Hosted copy.** `015/hosted-copy-and-outbox` owns the messages to the online service and the routes for preview, publish, delete and public lists, for lists and for profile parts. Publish takes `scope`, `list_id` and `preview_hash` and answers 202 with `state`, `outbox_id` and `preview_hash`. The later blocked phases copy that form.
20. **Copy of a public list.** `POST /api/v1/my/lists/copy` is built in `015/public-lists-screen`, in the package that owns the lists. It copies only a list the person may see.
21. **Picking people for a list.** `GET /api/v1/my/lists/people` gives id, shown name and picture of active adults. It is refused for Kids and never gives a sign-in name.
22. **Existing pictures of people.** `GET /api/v1/users/{id}/avatar` stays as HolyArrs has it. No phase changes it.
23. **Commands.** Checks run from the root of the clone with paths relative to it, and a path with brackets or parentheses is quoted. Pictures are the four PNG files per page that the design system names.
24. **Places on the title page.** `007/download-labels-check-releases`, the first phase of feature 2, adds three named places to `TitlePage.svelte`: `firstScore`, `titleActions` and `titleExtras`, each an optional Snippet. The routes pass content into them, so `lib/discover` imports nothing from a later module. Features 7 and 10 use only these places, add no other one, and name that phase as a dependency.
25. **Tick with other content.** `PlayTick.svelte` of feature 1 has optional `pending` and `ontick`. Without them it uses the store of feature 1. Feature 3 passes them and uses the calls in `plays.ts`, without its own client.
26. **Titles outside the Library.** `TargetPlays.svelte` of `006/marks-outside-library` is placed on the title page by `007/mark-watched-sheet`, which therefore depends on that phase.
27. **Menu under Your stuff.** As the pictures of the concept page show: Watch, Lists, Calendar, Profile. Requests stays where HolyArrs has it. There is no entry for the month: that page is Viewing activity and stands under Profile. Each phase that adds an entry updates `src/routes/(frame)/nav.test.ts`. The number in `appframe.spec.ts` is a count of waiting requests and does not change.
28. **Message keys.** The prefix of a message file is spelled as the phase that creates the file spells it. The import page uses `historyimport.`. A key is added once, by the phase that first shows it.
29. **The concept page wins over a simpler build.** A spec does not turn the behaviour of the concept page around because another way is easier to build.
30. **Download of a movie is one tap.** The tap adds the movie at once with the saved choices, as the concept page says. Then the sheet opens with quality, Start looking and Undo. A change in the sheet saves on the title that now exists. Undo uses the existing route that removes a title, and only while no file and no download exists for it. There is no waiting time before the add.
31. **Manage moves into Profile.** `013/manage-into-profile` builds it. Every entry that stands under Manage today stays reachable in at most one tap more. The phone tab and its sheet go only in that phase, after the entries are on the profile page.
32. **Who sees Viewing activity.** The person only, until that person changes it. The page has the choice "Visible to" and Edit profile has the switch. Both change the same setting.
33. **Exact days.** `014/month-read-api` reads the plays per day from `plex_playbacks` for the linked accounts of the person when playback monitoring is on, next to the own plays. Without monitoring it uses the last watched date, and the page says that rewatches and exact days may be missing. One play that stands in both counts once, with the rule of `006/synced-join-and-dedupe`.
34. **Counting episodes.** New screens count aired episodes outside the specials. The marks on Library cards that HolyArrs shows today keep counting the episodes in the Library. No phase changes them until the owner decides. A new screen that shows such a count says "aired" where the two can differ.
35. **History switch at import.** After a sign-in on the import page the switch "Bring in what I watch elsewhere" of that person goes on, as the concept page says, and the page tells it.
36. **Question about earlier episodes.** It comes at every tick of a later episode, also from `PlayTick.svelte`. `006/mark-controls-and-sheets` wires it. `PlayTick` also has an optional `readonly`, from `006/episode-tick`. `updatePlay` stands in `plays.ts` of feature 1.
37. **Own marks without watch history.** Up next shows the rows it gets, also while watch history is off. The empty screen comes only when there are no rows.
38. **Profile page.** It holds a link to Still to rate with its number and a shelf with favourites, and every poster says whether the title is on the server.
39. **Readers for lists.** `015/visibility-settings-api` adds one exported reader for the lists of a person, `requests.ListsOfPerson`, with its type, in a new file in the package that owns the lists. All phases of topic 015 use it.
40. **Form of the places on the title page.** `firstScore` is `Snippet<['chips' | 'tiles' | 'list' | 'mono']>` and comes first in the score row, also when no other score exists. `titleActions` and `titleExtras` are plain Snippets. The first phase of feature 2 names where each one is drawn.

## 7. Decisions after the review per topic

These win over section 6 where the two differ.

41. **The pictures count.** What a picture of the concept page shows is part of the order, also when no sentence names it. A phase that leaves something out says so with the reason, and only for something that HolyArrs cannot do.
42. **No history gets lost.** Add a rewatch only adds a play. Change date on a synced play adds an own play and hides the synced one with `hidden_before` = now. Unticking a whole show or season with plays asks first, and one Undo brings back every play with its date.
43. **Link at every moment.** A play, hide or list item gets `title_id` when it is saved, and also through a trigger after INSERT and after UPDATE on `titles`. Imports do the same.
44. **Aired.** An episode counts as aired when its air day is known and not after today. Season and show marks, progress and "finished" use aired episodes only. A season is finished for the score question when every episode is watched and no episode is still to come.
45. **One reader for everything a person watched.** `006/synced-join-and-dedupe` exports, next to the read for given titles, a reader that lists all watched titles of a person: own and synced, hidden rows applied, in and out of the Library, and the Kodi plays for the owner. Topics 008, 012, 013, 014 and 015 use it and merge nothing themselves.
46. **Days follow the clock of the viewer.** Month reads take a time zone. No page groups by UTC day.
47. **Backup.** The first run of our own migrations makes a backup when the database already held data, whatever the fork version is.
48. **`PlayTick`** also has an optional `pressed`, and `ontick` gets the chosen episodes after the question about earlier ones. The caller then does the saving, the message and the Undo.
49. **Watchlist.** It is made by itself at the first read of the lists of a person. A watched title is only hidden there and never deleted, so the title page deletes nothing. Its shown name is a message key.
50. **Shared lists.** Picked people can see the list and add titles. Everything else stays with the owner. Kids cannot be picked.
51. **Order with hidden rows.** Saving an order takes the ids the person can see. Hidden rows keep their place.
52. **Import.** Episodes and movies are separate choices and counts. A run can be stopped. The person finds the latest run back. Titles without an id are looked up by name and year: one hit counts, more than one goes to the chooser. The run keeps its missing titles for Download what is missing. The watch history switch only concerns Simkl and Trakt, not a file. Ratings from Simkl are read when its API gives them.
53. **Cover.** The cover is the backdrop of one of the person's favourites, kept as kind and TMDB id in `profile_settings`. There is no upload, no table `user_covers` and no crop screen. Every spec that names those drops them.
54. **What others see.** Edit profile has five switches: Favourites, Shared lists, Totals and level, Viewing activity and Scores. `profile_settings` holds them, all off except Favourites and Shared lists as the picture shows. Topic 015 takes them over once, for everybody, in its own migration.
55. **Going private and blocking.** Going private closes every part for good, ends all follows in both directions and is not undone by the takeover. The block check stands inside the shared functions that decide who sees a part, and works for every person who has a follow row, also a private one.
56. **Imported plays** count in totals and on the profile. They never show as new activity. Titles that left the Library stay visible and are marked as not on the server.
57. **Route for people on a title.** `GET /api/v1/title-people/{kind}/{tmdb_id}`. The old path makes the server stop at the start.
58. **Both title addresses.** `/title/...` and `/library/{id}` draw the same page. Every part that a later feature adds is passed from both.
59. **Recommend** goes only to people who follow each other. The received ones stand under Recommended to you on the Following page.
60. **Hosted people.** Find people shows no Follow, list or copy action for a person on another server unless a phase builds that action for hosted people. A cache of remote profiles never uses `public_copy`.
61. **Playback rows.** A row of `plex_playbacks` counts as watched when at least 80 percent was played, and rows of one person and item that together make one viewing count once. Shows group by `title_id`, else by the part of the stored title before the dot.
62. **Month and year.** The month is worked out live. A stored month is used only when its sources are gone. Finished months are stored by a job, and again before playback is cleared or watch history goes off. A limited view never writes one. Wrapped exists for finished months and for the year.
63. **Every new page** gets a row in the screen owners, and its phase runs `go test ./internal/core/parts`. A new job kind gets a pool. A new upload path gets a row in `ownLimit` in `cmd/holyarrs/httpguard.go`.
64. **Own repository around the fork.** `001/scaffold-surface-detection` makes `fork/` a small local git repository without a remote, that ignores `holyarrs/`. The code skill, `fork/AGENTS.md`, `fork/README.md` and the check scripts are kept there. It is never pushed.
65. **Checks of the code skill** (replaced by decision 143)**.** Only its own scripts. No phase runs `--fix` of a script in `.skilled`, no hub guard and no leaf manifest.
66. **Rule files.** A tool must really load `fork/AGENTS.md`. The phase tests it by starting each tool in the repository root and asking which rule files it loaded.
67. **Keep up to date in the Calendar.** Episodes, albums and movies each use their own route. The phase reads the route first.
68. **Phone tab bar changes once.** The pictures show Explore, Watch, Lists, Calendar and Profile. `013/manage-into-profile` makes that change for all of them at once. Until then new pages stand in the menu sheet, and no other phase touches the bar. Home, Library, Search and Requests then leave the bar and stay one tap away on the profile page. This waits for a yes of the owner. Without it, Profile takes the place of Manage and the rest of the bar stays.
69. **`ProfilePlays`** of `006/synced-join-and-dedupe` is the reader of decision 45: own, synced and Kodi plays, hidden rows applied, in and out of the Library, with the time zone and bounds the caller gives. Topics 008, 012, 013, 014 and 015 call it by that name.
70. **Columns of `profile_settings`:** `user_id`, `show_favourites`, `show_lists`, `show_totals`, `show_activity`, `show_scores`, `cover_kind`, `cover_tmdb_id`, `updated_at`. There is no `visibility`. `013/profile-tables-cleanup` defines them. Favourites and lists are on by default, the rest is off.
71. **"Visible to" on Viewing activity** is built in `014/your-month-screen` and changes `show_activity`. That phase depends on `013/profile-edit-view-api`. Topic 015 turns it into a link to its page.
72. **Import parts are five:** episodes, movies, Watchlist, lists and ratings. A run makes one row for each. This replaces "four" in decision 5.
73. **Two repositories** (replaced by decision 139)**.** The code skill stands in the repository of `fork/`, the app in the repository root. A rule to change them together means in the same piece of work, not in one commit.
74. **Undo keeps the origin.** An Undo of an untick or of a changed score puts back the row as it was, with its `import_run_id`.
75. **Release.** All specs stand on HolyArrs 1.4.26 (decision 130). Its newest migration is 0338. The test results of the release before, 1.4.22, stand in the Git history alone.
76. **No recipe per feature** in the code skill. A feature adds what it teaches to the general recipes and references of topic 001. No spec names a file `feature-NN` there, and none runs `validate_skill_package.py`.
77. **Undo with origin.** The save of a play or a score takes an optional `import_run_id`. The server accepts it only when that run belongs to the same person, else it answers 400. The answers give the id with each own play and score, and every Undo sends it back.
78. **Groundwork first.** The first phases of every feature wait for `001/citation-checker-and-final-pass` and `002/maintenance-release-gate`.
79. **Question about earlier episodes.** `006/mark-controls-and-sheets` owns it. `PlayTick` takes an optional `episodes` with air days, and reads them itself when they are absent. It also has an optional `inlineQuestion` for the title page.
80. **`TargetPlays`** has a form with only the list of seasons. The title page uses that form beside its own Mark watched button.
81. **One check for others.** Every value about a person that another person can see goes through `PartVisible`, the hidden titles and the delay of a day, on every route: totals, days, scores, lists, favourites, cover, title people, recommend and Calendar. A person who looks at the own profile as others do gets the answer of an adult on this server who does not follow. The sign-in name is never shown.
82. **Takeover.** It takes every active adult, also one without a row in `profile_settings`: no row means Favourites and lists on, the rest off.
83. **Cover after a lost favourite.** The settings answer gives no cover when that title is no longer a favourite, and saving then works.
84. **What is sent without a press.** Only the publish route sends something new. Taking something away goes by itself: turning watch history off, hiding a title, narrowing an audience, blocking, going private and a person who is removed. Such a send may only leave things out or mark a title as not on the server. It never adds a title, a play or a score that was not published before. All other changes wait until the person presses Publish again.
85. **One parts file for the fork.** A folder may hold 25 files that are no tests, and `core/parts` has 22. All new routes of all topics go in one file, `core/parts/table_fork.go`, with one `init()` per topic. `006/fork-migration-series` makes it empty, every phase with a route extends it. No spec names another new `table_<name>.go` there. When it nears 800 lines, a second one, `table_fork_2.go`, follows.
86. **Key group per route.** Every phase that adds a route adds its line to `internal/ai/mcpkeys/testdata/route-groups.txt` and says which group and why. Reading is `see`, taking away is `delete`, and marking, rating and list work never falls into the group for settings by accident. It also writes the summary and the answers in `openapi.json`.
87. **Kid and hidden part are two things.** The age limit (`view.Max`) decides what a Kid sees, also for a title without a known rating. A hidden part only hides the kinds of that part. No spec uses `view.Limited()` to mean Kid. Topics 008, 012 and 014 follow topic 006.
88. **`ProfilePlay`** also has `Own` (made in HolyArrs), `Imported`, source numbers for `Season` and `Episode`, and `TitleID` 0 for a title outside the Library or removed. `ProfilePlays` takes an optional title key, so that a title page reads only that title. A nil time zone means UTC and never crashes.
89. **Same tick twice.** The server guards it: a new own play of the same person and the same episode or movie within two minutes answers with the play that exists. "Watched again" with an own date is not held back.
90. **New page, new pictures.** A phase that adds a route to the app adds its folder, pictures and `pages.json` entry as topic 002 describes. A phase that adds a part to `lib/ui` adds its layer line and preview.
91. **Exports.** Topic 009 exports `ListDownload` and `ListCover` from `lib/requests/index.ts`. Others only import them.
92. **Question with yes and no** uses `ask()`. `Confirm.svelte` asks for the password and is only for that.
93. **Kids and shared lists.** A Kid neither shares a list nor sees one shared with them. This completes decision 50.
94. **`upstream`.** The fork has the public repository as `upstream`, only for fetching. Pushing there is switched off. A work copy without it says so and stops.
95. **The takeover never opens more.** `show_activity` showed only the days. It is not mapped to the part `watched`, which starts at only me. A person opens it with an own choice.
96. **Refresh of the design system** is one step that `002/maintenance-release-gate` defines: manifest, part pages, links and pictures, each with `--apply`, then the list of icons by hand, then `check.mjs`. Every phase that changes the interface names that step once in its last tasks. A new icon also goes into `design-system/assets/icons.md`.
97. **Title page of the Library.** `library/[id]/+page.svelte` has 782 of 800 lines. `012/score-tile-and-sheet` moves the call of `TitlePage` with its snippets to an own component beside it. Later phases extend that component, not the page.
98. **One row per play.** `ProfilePlays` gives a row for each play after the merge, so watching something again counts.
99. **Cover of a list for others.** The cover fields are empty when that title is not among the rows the other person gets.
100. **Calendar names and the owner switch.** While public profiles are switched off, the Calendar shows the names of followers as HolyArrs does today, and no rule of topic 015 applies there. While they are switched on, a name shows only after that person opened it. The person who switches public profiles on reads that beside the switch. The refusal "owner switch off" of `PartVisible` does not count for `TitleFollowsVisible`.
101. **Names of scope files.** New files in `accounts/` are called `scopes_<name>.go`.

## 8. CHOICES OF THE OWNER, 2026-12-30

These win over sections 6 and 7.

102. **Phone tabs:** Home, Watch, Lists, Calendar, Profile. Explore, Library, Search and Requests stand on the profile page. This settles decision 68. `013/manage-into-profile` makes the change and no longer waits.
103. **Aired episodes count everywhere,** also on Library cards. `007/aired-count-everywhere` makes the change. A show in the Library with fewer files than aired episodes is not shown as finished.
104. **Names in the Calendar** stay hidden until shared while public profiles are on. Decision 100 stands.
105. **Online service:** `015-f10-public-profiles/context/online-service.md` holds the research and a plan. The four phases of topic 015 stay blocked until the owner chooses from it.
106. **Dropped shows.** `008/dropped-and-rewatched-shows` owns the table `dropped_titles` (`user_id`, `kind`, `tmdb_id`, `ref`, `dropped_at`, `import_run_id`), its routes and the action. A dropped title leaves Up next, "Not watched in a while" and the main groups of My TV shows, where it stands under Dropped. History, scores, lists and downloads stay. Marking an episode by hand brings it back. Playback on a linked server does not.
107. **Watching again.** A finished show returns to Up next when the person watches an episode of it again: the next episode after the newest play, until the end or until the person drops it. The same phase owns this rule.
108. **Day in the month.** A press on a day in `014/your-month-screen` shows what was watched that day.
109. **Month and year picker** in the date sheet of `006/mark-controls-and-sheets`, for every place that uses the sheet.
110. **Question for a score** comes right after the tick of a movie, or of the last aired episode of a finished season, also for people without a linked account. For playback on a linked server it still comes at the next visit. It never comes for a mark of many titles at once, nor during an import.
111. **Request what is missing.** One press on a list requests every movie that is not on the server and may be requested. It first says how many, respects limits and rights, and shows the result per title. `009/watchlist-ui-and-download` or its neighbour owns it.
112. **Messages in the bell** for a follow request, an accepted request and a recommended title: `015/profile-messages`. Each kind can be switched off. No message for a declined request, a block or an unfollow.
113. **Kids may share Wrapped images.** The specs stay as they are on this point.
114. **Sofa Time format** stands in `010-f05-import-history/context/sofa-time-format.md`. `010/sofa-time-reader` is no longer blocked. Parts of the import are now also favourites and dropped shows.
115. **Levels and badges are wanted,** in the way Sofa Time does it: a level with a name and a picture sign, a bar with the percent, and a count of badges out of 60 on the profile. The level grows ever slower: about 5,200 episodes with 540 movies gives level 19 to 20. This replaces the 130 points per level of the mockup numbers, which were only an example. A badge shows the date it was reached. `013/badge-moments` owns the date and a short message when a new badge or level is reached. An import gives one summary, never sixty messages. Each person can switch levels and badges off for themselves. No ranking of people against each other, no loss of level, no streak that punishes a missed day.
116. **HolyArrs CLI and its skill** (topic 005). The program `holyarrs-cli` and the skill `sk-cli--holyarrs` stand in `fork/`, beside the code skill. With them an AI can do everything in HolyArrs that its person and key may do. The program talks only to the HTTP API with a key, never to the database or files. It works on a released HolyArrs too, and learns the routes of the server it talks to, so new fork routes need no new command. Everyday work has its own short commands, every other route goes through one general command. The groups of `route-groups.txt` decide the care: `see` runs at once, `add` and `control` run when the person asked for that thing, `delete`, `settings`, `approve`, `plugins` and `admin` first show a plan and need a yes. The key stands in the keychain or in a private file, and never in output, logs or a command line. The skill for the NAS keeps the server, container and VPN work. This skill does the app.
117. **The CLI is groundwork,** like the code skill and the design system. Topic 005 is built and checked before the first phase of any feature. This widens decision 78: the first phases of topics 006 to 015 also wait for the last phase of topic 005. No phase of topic 005 waits for a feature. From then on, every feature phase that adds or changes a route also brings the CLI and its skill up to date in the same piece of work: the place of the route, a short command when people will use it often, the reference and a test. A check fails when a route has no place.
118. **Goals.** Every topic and every phase has a `goal.md` in the form of `sk-create-goal`. The goal of a topic binds its phases. A criterion of a phase is a command or a named result from its own spec.
119. **Build loop.** One graph loop connects all build phases, in the form of `deep/loop`. A phase starts only when every phase it depends on is verified. At most 3 attempts per phase, then it stops and asks. It waits for a yes of the owner after the groundwork (topics 001 to 005) and after each feature. The blocked phases of the online service are not in it. It starts only when the owner says so.
120. **Public, except private things.** This replaces the privacy part of decisions 64, 73 and 94, and every text that says the fork stays private.
    - The specs, the context and the tools in `fork/` (code skill, CLI skill, rules, `repin.sh`) are part of the public repository that holds them. `fork/` is no repository of its own.
    - the repository root is a public repository of its own, `skilled_app_holyarrs-x-sofatime`, a fork of HolyArrs with its history and its AGPL-3.0 license. It is ignored by the repository around it, which links to it. `upstream` stays for fetching only. `origin` is our own public fork. Nothing is ever pushed to `upstream`, and no pull request or issue is opened there without a yes of the owner.
    - Never public: keys, addresses of a home network, personal history, real names of people, `local/`, `specs/z_personal/`, screens of other apps in `context/library/` and `context/holyarrs` (pictures only, the notes may go), and the pictures in `context/library/other-apps`.
    - Every push first runs a check on private details. The builder commits on the machine. Pushing needs the word of the owner.
121. **Git skill** (topic `holyarrs-git-skill`): `sk-git--holyarrs`, one skill with two modes. It is groundwork and comes before the CLI, because every later phase commits with it.
    - **Mode `fork`** for our own public repository `skilled_app_holyarrs-x-sofatime`: branches, small signed commits per phase, the check on private details before a push, the ruleset of that repository, a repin on a new release with the forced push that only the owner allows, workflows of HolyArrs that stay off, and the order of the two repositories (tools and specs, code).
    - **Mode `contribute`** for HolyArrs itself, after its `.github/CONTRIBUTING.md`: an issue first, `Refs #n`, the OK of the maintainer before a feature or a big change, one small fix per pull request, a clean branch from `upstream/main` with nothing of our fork in it, its tests, its pull request template and its wording rules. It reads those files again each time and stops when they changed.
    - An AI may prepare an issue, a branch and a pull request. Posting anything at HolyArrs needs a yes of the owner for that exact text. Only the person agrees to the licence agreement (CLA) and ticks that box. An AI never does.
    - The skill picks the mode from the remote and the goal of the work, and asks when that is not clear. It never mixes them.
    - It builds on the general `sk-git` skill of the tooling and repeats none of it.
122. **No CLI phase waits for a feature.** `005/fork-feature-commands` becomes the recipe, the check and one worked example for how a feature brings its own commands. The commands themselves move to the features: watched marks to `006/personal-plays-api`, Up next to `008/up-next-backend`, lists to `009/list-items-api`, scores to `012/ratings-api`. Every phase with a route has one task for the CLI: the line in `route-places.txt`, a short command when it is used often, the reference and a test.
123. **Plays without a date.** `user_plays.watched_at` is `''` when no date is known. Such a play counts as watched. It stands in no day, month or feed, is never the newest play, does not end a drop and does not start watching again. It sorts last in the history under "Date unknown". With a synced play of the same item it counts once. Undo writes it back as it was: the write takes `date_unknown: true`, and an absent date still means now.
124. **`ProfilePlay`** also has `Replayed` (a synced row with two or more plays). `ontick` answers `true` after a save, everywhere.
125. **When the score question comes:** a tick of a movie, or of the last aired episode of a season that is then complete. Not for a season tick, and not when an older episode fills the gap.
126. **Finished and files.** A Library card shows the check only when everything aired is watched and is on the server. My TV shows, badges and Up next look only at what was watched.
127. **Drops.** The title page also offers Drop show. A dropped movie leaves Movies to watch. A drop never takes away a badge. `mediaservers` exports `DroppedKeys(ctx, q, userID)`. Playback that another program reports through the watched route does not end a drop, only a press in the app does.
128. **Import and lists.** A list whose name exists already is added beside it, with the source in brackets, never merged and never skipped. `listedAt` becomes `added_at`. Favourites of an import stand in `import_run_favourites`, so Undo removes only those.
129. **Reading is free.** In the CLI every plain read runs at once, also in the groups `settings` and `admin`, and secrets in an answer are hidden. The care of decision 116 is for writes.
130. **Release 1.4.26.** All specs stand on HolyArrs 1.4.26. Its newest migration is 0338. The question for the password now opens as a pop-up where the person presses.
131. **Numbers.** On 2026-12-30 the topics got the order of the build: 001 to 005 are the groundwork, 006 to 015 the features 1 to 10. The research texts still use the old numbers: there 004 to 013 are the features, 014 is the CLI and 015 the Git skill.
132. **Mockups before screens.** No screen is built before the owner approved its mockup.
    - After the stop before a feature, the loop first makes the mockups of all phases of that round that change a screen: phone and desktop, light and dark, with the states that matter (empty, loading, error, filled, Kid when it differs). They use the design system, real parts of HolyArrs and made-up data. The pictures of the concept page and `context/holyarrs/` are the start. A phase without a screen says so and needs none.
    - They stand in one live artifact, private to the owner, with a part per feature and phase. Every proposal has Approve and Decline, a field for notes, its version and its state. Answers are kept in the data of the artifact, so they stay after a reload and the AI can read them.
    - A declined proposal comes back as a new version that says what changed. A note on an approved one is worked in before the build. A changed mockup needs a new answer.
    - The answers are copied to `016-build-loop/001-graph/design/decisions.json`. The loop starts the screens of a feature only when every proposal of that round is approved in its newest version. Phases without a screen do not wait for it.
    - The approved mockup counts as the picture of decision 41. The check after the build compares the screen with it, side by side, on the page of the stop.
133. **Second import.** A list that an earlier import of the same source made is recognised and only gets what is missing. Decision 128 is for a name that the person used for an own list.
134. **Badges after an Undo.** Undoing an import also takes back badges and levels that only that import gave. That is the one exception to "no loss of level".
135. **Own tick during an import.** The question for a score never comes from the import. A tick of the person still asks.
136. **CLI and changed answers.** A phase that only adds fields to an answer has one small task: the CLI shows the field where it helps, and its test knows it.
137. **Switch for the score question.** Each person can turn off the question for a score that comes after a finish. The switch is on by default and stands with the personal settings of that person. Off means no question, neither after a tick nor at the next visit. Still to rate and the score tile stay. While it is off no key is stored as asked. `012/rating-prompt` builds it.
138. **Watched movies in "what is missing".** The press asks first when the list holds movies that are watched and not on the server: it says how many, and offers "Only not watched" as the main choice and "Watched ones too" as the second. Cancel sends nothing. Without such movies there is no extra question. This widens decision 111. `009/watchlist-ui-and-download` builds it.
139. **One repository, one branch.** Code, tools, specs and our mockups stand together in the public repository `skilled_app_holyarrs-x-sofatime`, branch `sofa-time`. This replaces what decisions 73, 120 and 121 say about two repositories.
    - The code of HolyArrs keeps its place at the root: `app/`, `docs/`, `deploy/`, `AGENTS.md` and the rest. Ours are `fork/` (our rules, `repin.sh`, `sk-code--holyarrs/`, `sk-cli--holyarrs/`, `sk-git--holyarrs/`, `holyarrs-cli/`), `design-system/` and `specs/`. There is no folder `fork/holyarrs` any more. Every command runs from the root of the repository.
    - No file of HolyArrs is edited for this. Our ignore rules stand in `fork/.gitignore` and `specs/.gitignore`. Somebody whose own git settings ignore `/specs` adds `!/specs/` to `.git/info/exclude`.
    - A move to a new release replays all our commits, the specs included. Our files stand in folders that HolyArrs does not have, so they do not collide.
    - A contribution to HolyArrs starts from `upstream`, in a work folder of its own, and holds nothing of `fork/`, `specs/` or `design-system/`.
    - `TestCommentHygiene` of HolyArrs reads every tracked `.go`, `.ts`, `.js`, `.mjs`, `.svelte`, `.py`, `.ps1`, `.sh` and `.yml` file, ours too. Such a file names no AI tool anywhere, and has no date, no `#123` and no em dash in a comment. A script that must name an AI tool is a `.cjs` file or reads the names from a data file.
    - Never public, as before: pictures of the Mobbin library, `context/inspiration/`, pictures of other apps in `context/library/other-apps/`, home details and logs of the research tooling. Git ignores them.
    - Research texts and reports keep the old paths. There `fork/holyarrs/` is the root of the repository.
140. **What stands there from the first publication.** `fork/README.md`, `fork/repin.sh` (it works on the root of the repository and stands in `fork/`), `fork/.gitignore`, `specs/.gitignore` and `specs/`. The phases that name these files extend them.
    - `.github/README.md` is ours too. GitHub shows it as the front page, so the README of HolyArrs stays as it is. It is the one file of ours in a folder of HolyArrs.
    - `.skilled` is a link on the machine of a builder and never part of the repository. `/.skilled` stands in `.git/info/exclude`. The skills in `fork/` are the source. A check that needs `.skilled/` runs only on such a machine.
    - `loop-state.jsonl`, `receipts/` and `.detached/` of the build loop hold paths of one machine, so git ignores them. `approvals.md` and `design/` are tracked.
    - `ref/` and `reference/` are example copies of other repositories on the machine of a builder. They are never part of the repository, and `.git/info/exclude` lists them.
141. **The NAS operator lives here too.** On 2026-12-30 the skill `sk-nas-holyarrs` moved from a repository of its own to `sk-nas--holyarrs/`, with its `AGENTS.md`, guides, checks and changelog. It runs a Synology NAS and is no part of the features. Its folder `local/` and the spec folders in `specs/z_personal/` hold details of one home and are ignored by git. The Git skill refuses both in a push. The licence of the skill stays MIT.
    - `.claude`, `.codex`, `.opencode`, `.pi`, `.skilled` and `.vibe` at the root can be links on the machine of a builder, listed in `.git/info/exclude`. Phase `003/skeleton-and-discovery` checks this before it puts a file of ours in such a folder.
    - The public pages link the feature post in the HolyArrs community and the concept.
142. **Folders of the plan.** On 2026-12-30 the topics moved from a track `fork` to `specs/` itself. `specs/context/` leads with `holyarrs/`. A file that serves one topic stands in the `context/` of that topic. `specs/z_personal/` is ignored by git as a whole. Research texts can still describe the older places.
143. **One standard for every skill.** On 2026-12-30 the owner asked that every skill we make follows `sk-create-skill`, `sk-create-feature-catalog` and `sk-create-manual-testing-playbook`. This replaces decision 65 and the part of decision 13 that leaves out the packaging check.
    - `fork/check-skills.sh` runs the strict checks on each skill. Our folders keep the double hyphen, so it checks a copy that carries the name of the skill.
    - It covers `sk-code--holyarrs`, `sk-git--holyarrs`, `sk-cli--holyarrs`, `sk-nas-holyarrs` and every skill that comes later.
    - Each feature of a catalog names the scenario that tries it, or a reason. Each scenario stands in the catalog.
    - A phase that changes what a skill can do updates its catalog and playbook in the same commit. The check of each topic proves it.
144. **The build does not wait at the stops of the features.** The owner chose this on 2026-12-30.
    - The stop after the groundwork still holds back every feature.
    - After it, up to eight phases are built side by side, in the order of their real dependencies. The order stands in `specs/016-build-loop/001-graph/plan.md` section 4.
    - The owner sees each finished feature while the others go on. A change becomes a repair round.
    - Mockups still need a yes before their screens are built, and nothing is pushed without the word of the owner.
145. **Lean work, a check every 15 minutes, and a private guard.** The owner wants efficient setups that go on by themselves.
    - Code, checks and tests cover what happens in normal use. A review finding is repaired only when it can happen there. Findings with one cause get one rule and one case.
    - No layer, option, script or document without a present user. Prefer one process, one read and one place per rule.
    - Measure the time of a suite before and after a phase. A phase that makes it clearly slower makes it faster or smaller again. Existing checks and pinned cases stay whole.
    - While workers run, the lead looks every 15 minutes, also when no worker reports. A session that takes over sets this first.
    - The owner's own guard in `sk-git--holyarrs/local/`, which Git ignores, runs before each commit, push or post. Its stop wins.
146. **The components are designed one at a time, together with the owner.** The owner chose this on 2026-12-31. It ends the batch of phase 016/004.
    - One component on its screen is open at a time. The next one starts after the owner said yes to it or put it aside.
    - Each one is shown as three: how HolyArrs does it today, the best of the forms drawn so far, and the new design. When HolyArrs has nothing like it, the page says so and shows the screen where it will stand.
    - The new design starts from Apple TV and the other large streaming apps. Before drawing, the lead names the reference pictures used and what is taken from each. Everything drawn before is looked at again this way, also the finished ones.
    - No designer works in the background on other components meanwhile.
147. **Four form rules for every design.** The owner chose them on 2026-12-31.
    - Pictures of the desktop are taken at 1650 by 1050.
    - Text wraps with `balance` nearly everywhere, no longer with `pretty`. Text a person types and code keep the plain wrapping.
    - An icon beside text stays level with the first line when the text wraps.
    - A button has even sides and a normal gap between icon and word. The shared button does this, so no part changes its inside.
148. **Untitled UI and HeroUI are the base of the shared parts.** The owner chose them on 2026-12-31 and asked for better parts, styling and balance and a wider palette.
    - Untitled UI gives spacing, fine borders and the order between buttons. HeroUI gives deep black surfaces, soft round shapes and the pill switch. No third library is mixed in.
    - Both are written for React, so their form is written again in Svelte with our tokens. No React code or package comes into the app.
    - A design improves the shared part first and the page is drawn from it. A page never recolours a part.
    - Each colour has one meaning, as a solid and a soft form in light and dark. Red gets something and soft green is for watching now (decision 157). Download is never white.
    - The new parts keep the names and settings of the parts they replace, so every page improves at once and few pages need a change.
    - `approved-designs/parts-guide.md` holds the map from each library part to ours, the meaning of each colour and the steps for the next part. Every redrawn part gets its row there. The owner asked for this reference for building the app and the design system.
149. **Phosphor is the icon set of the whole app.** The owner chose it on 2026-12-31 and asked to update every icon, except shapes of HolyArrs without an equal. All of them use the bold weight, by the owner's word of the same day: thin, thick and solid icons stood beside each other. An icon that is set has the fill weight (decision 158).
    - All icons come from `app/frontend/src/lib/ui/Icon.svelte`, in the bold weight of Phosphor 2.1.1. The names stay, so no caller changes. Form errors, select arrows and loose drawings in pages use the set too.
    - Own shapes are the bell with a tick and the folder with an arrow. Both are built from Phosphor shapes. The HolyArrs mark, logos of other apps, flags, score marks, progress rings and charts stay.
    - This is the first own change under `app/`. It ends the rule of the groundwork that `app/` stays equal to the released version, for this change only.
    - `design-system/assets/icons.md` maps every name to its Phosphor name and says how to add one.
150. **A mockup shows the whole page, and its source is in Git.** The owner asked for both on 2026-12-31.
    - The new design of a component is photographed on its whole page, from top to end, on desktop and phone.
    - The source of every mockup stands in `specs/016-build-loop/001-graph/design/`, with `status.md` as its list. Pictures come along for the component that is open.
151. **Download looks the same everywhere.** The owner asked for it on 2026-12-31. The button is solid red in every place. Its icon shows in the large card only, and the buttons in a list have the word alone. A menu of dots in a row has the same round field as the button beside it. A card with rows has the same space on all four sides.
152. **Spacing and dates on a page with sections.** The owner's words of 2026-12-31. A heading stands 1.25rem above its content, also when a section has no second heading. On a phone a new section starts well clear of the one above, and icons with a word stand clear of the leading button. A movie shows its full release date, such as 23 February, 2026.
153. **Every size is in rem.** The owner chose it on 2026-12-31, except for line widths and corners.
    - Our own files, the mockups and `tokens.css` are written in rem. 1rem is 16px, so nothing changes at the normal text size.
    - Files of HolyArrs keep their px in the source. The build rewrites them (`app/frontend/px-to-rem.ts`). Rewriting 489 of their files would make every update of HolyArrs collide with ours.
    - Widths in media queries stay in px, because the scripts compare them with the window. Sizes a script measures on the screen stay in px too.
    - `node design-system/scripts/px-to-rem.mjs --check` names a size that is still in px. After an update of HolyArrs it runs on `tokens.css`.
154. **The head of the Watch page.** The owner's words of 2026-12-31. The picture of the large card runs from edge to edge. On a phone the card fills about four fifths of the window. A choice between two views, such as posters or list, shows icons alone with the picked one in a bright circle. Panels beside a list start level with the list, not with its heading.
155. **An approved design is kept 1:1.** The owner asked for it on 2026-12-31. `design-system/approved/` holds the page as presented, its pictures and its source, with a list of checksums. Nobody edits it afterwards. Screens of other apps are left out there, and the full page stands in the private folder.
156. **The approved parts live in the design system first.** The owner's words of 2026-12-31: use the components we made, build them properly in the design system, and do not use them in live pages yet. They stand in `design-system/library/`, and every new mockup is drawn from there. `app/` changes only when a page is built.
157. **Watch it now is soft green with a solid play icon.** The owner's words of 2026-12-31: a filled icon, another colour than white, in the style of the label On server and not a hard green. It is the variant `watch` of `Button` and `ActionButton`. This is the second use of a solid icon, next to the star of a rating. White marks the picked one of a few.
158. **Not set is bold, set is filled.** The owner's words of 2026-12-31 for lists and favourites: "Not set is bold weight icon, set is fill icon". Watched uses a check in a circle, so it can fill too. Download uses the cloud with an arrow.
159. **Sizes, gaps and sides follow Untitled UI, in rem.** The owner's words of 2026-12-31, with some freedom allowed. The table stands in `approved-designs/parts-guide.md`.
160. **Watched stays white, and a round button starts with a plain check.** The owner's words of 2026-12-31: watched can stay white when set or filled, and in a row a normal check changes to the filled check in a circle when it is ticked. So a circle never stands inside a circle. An icon with its word under it has no field, so it keeps the check in a circle in both states. Green stays for On server and Watch it now. The pictures of the large card show Watched as set, with the filled check in a circle.
161. **The state of a title is a button in a list.** The owner's words of 2026-12-31: downloading and waiting should be buttons, because you should be able to cancel them, all of them look better as buttons, and they keep the colours of the labels. The part is `StateButton`. A state that runs or waits opens a menu, so cancelling takes a second press. On the server the button reads Watch and plays the title.
    - Cancel download uses `POST /downloads/{id}/remove`, Pause uses `/pause` and Try another release uses `/mark-failed`.
    - Cancel waiting uses `DELETE /held/{id}`. That call alone sends the episode back to looking, so cancelling also turns off looking for that episode.
    - Cancel search needs a new route in the server. A search has none today.
162. **A play icon on a button is always filled.** The owner's words of 2026-12-31: "Plex play button should also have fill weight". `Button` and `ActionButton` do this by themselves, so Plex, Jellyfin, Emby and Trailer match. A play icon in the menu at the side keeps the bold weight, because it opens a page and plays nothing.
163. **The poster card follows the list row.** Drawn on 2026-12-31 from the shared parts, with one bar and the same button. The owner corrected these points on the same day:
    - The panels beside the posters start level with the posters, and Movies to watch runs down to the bottom of the list.
    - On a phone the running downloads stand first, in the middle between the large card and the first heading.
    - The check on a poster is one large circle: a ring of 50 percent white until it is set, solid white after. The dark field inside the ring blurs the poster slightly.
    - The owner approved the poster view with these points on 2026-12-31.
164. **The library is one folder per approved part, and nothing more.** The owner's words of 2026-12-31: a design system like that of the Transcriber and Skilled Bots, "each folder has readme each componenet has screenshot", "Nothing else than that tho we keep designing proposals bit by bit" and "Just set up the folders properly". So `design-system/library/` holds a README, pictures and a link to the approved code for each part. A part joins after its yes. There is no overlay in the picture tool, no library check and no second token export.
165. **Our pictures are JPG, and the approved folder holds approved screens only.** The owner's words of 2027-01-01: "we have screenshots in webp but you cant open those on github make sure they are jpg or png" and "Make sure only the approved screens live here". JPG won, because the pictures are full of posters and a PNG is about four times as large. Older drafts, the released app and sheets that show old beside new are gone. The owner then asked to make it "more clear to repo users when they open our repo where to check the approved design concepts", so the screens stand in `approved-designs/` at the root, with a picture and a link in `.github/README.md`, the page GitHub shows first. Decision 166 says where the source went. The webp files that the app itself uses stay.
166. **Concepts stand in `approved-designs/`, the design system describes what is developed.** The owner's words of 2027-01-01: "Concepts will be different from whats in design system as design system shows the def developed things and we are still in concepting phase", "Regarding components and screens". It replaces the places named in decisions 155, 156, 164 and 165: screens stand in `approved-designs/screens/`, components in `approved-designs/components/` and the code behind them in `approved-designs/source/`. A design moves to the design system when it is built in the app.
167. **The NAS skill is `sk-nas-holyarrs`.** The owner asked on 2027-01-01 to rename the skill. Its folder is `sk-nas--holyarrs/`, named like `sk-git--holyarrs`, `sk-code--holyarrs` and `sk-cli--holyarrs`. The privacy rules moved with it. The rules for the old folder stay, because past commits and old clones still hold that path.
168. **The filter of the Watch page is a searchable list on a wide screen and a sheet with folding groups on the phone.** The owner picked both on 2027-01-01 out of four dropdowns and four sheets, and said yes to the result.
    - The dropdown follows its longest text. The owner's words: "should be less wide or base width on max content width of longest text of dropdown". It never goes over 20rem, and it keeps its width while someone searches or picks.
    - The owner asked "What if desktop vh is small like 1280 x 520". With too little room over and under the button, the panel opens beside it and keeps its height.
    - "Watching recently" means the last 30 days. The owner's words: "30 days is fine".
169. **Dropped shows are one line under the Watch list, which folds open onto the rows of that list.** The owner chose it on 2027-01-01 out of six forms and approved it with the point below where a show stopped.
    - The owner's words: "1 looks good but make sure we reuse existing components and or make it look more concisstent with existing list". The show row and a dropped show share one frame, so posters, bars and buttons stand in line.
    - Bring back is as wide as the buttons of the list together, and on a phone as wide as the line. The owner's words: "On mobile makenthose buttons full width (bring back) dont keep white space on right." and for the desktop "design alternative so you dont have thst akward empty space without fucking alignment".
    - A row says where you stopped, such as "Stopped at S2 E2". The server has to supply three things per dropped show: the episodes watched, the total and the episode watched last. Phase `008-f03-up-next/011-dropped-and-rewatched-shows` builds that. A row leaves out what it does not get.
    - The line replaces the link on `/watch` to the dropped section. `/watch/up-next` gets the same line when it is drawn again.
    - The panels Downloading and Movies to watch stay as they stand on the approved page.
170. **Every menu is one shared part: a dropdown in the look of the filter, and on a phone a sheet that you pull down to close.** The owner approved the menus, the sheets and the movie card on 2027-01-01.
    - The owner's words: "On mobile it should open sheet, also the dripdown menu, make sure we make a proper component or reuse one of recent spproved designs also use rems and phosphor icons". The dots, the state of a download and the sort all use it, so they change together.
    - The dots of a row, a poster and a movie hold Check releases, Add to a list, Favourite and last, in rose, Drop show or Remove from Watchlist. The large card leaves out what stands beside its dots.
    - A bottom sheet on a phone shows no close button. The owner's words: "No close buttons on sheets", "Just drag handler", "And make sure drag handler works flawlessly", "With big touch / interaction area". The whole sheet gives way to a pull down, and its content does so once it stands at its top. A screen reader still finds a close button. This goes for every bottom sheet, the filter too.
    - The bar with the clock goes dark with the page. The owner's words: "the ios status bar should not have a bg if sheet is open but also look blurred darkened like oage ideally", "But idk whats possible". The app asks for the colour the page has under the dark layer. A real blur behind the clock needs the page to run under the bar, and that is up to iOS.
    - Movies use the card of the shows. The owner's words: "movie poster cards should use same component as tv shownposters but excluding episodes left part". A movie that is not out yet has no check.
    - The pull was checked with real touches in Chromium. The build has to try the pull and the colour of the bar on an iPhone, in Safari and as an app on the home screen.
171. **The Watched button asks what you watched and when, and afterwards it opens what you can still change.** The owner saw six forms and approved the first one with its later steps on 2027-01-01: "Yes, save it".
    - Two short lists and one button that names what it will mark. The lists are the next episode, the season or the whole show, and just now, on the release date or a day you pick. Nothing is saved before the button is pressed. A movie has only the question when.
    - After a movie or a whole show is marked, the icon of the button is filled. The same panel or sheet then holds Change date, Watched again and, last, Not watched, which asks first. A show with episodes left keeps asking about the next one.
    - The check on a row or a poster still marks one episode at once. Bingers does the same for an episode, and it asks for a season. The later steps follow Sofa Time. Its panel for a score and feelings is left out.
    - No line stands above the buttons at the bottom of a sheet or a dropdown. The owner's words: "Dont put dividsrs above button container in sheet and dropdowns". A long list fades out above them.
    - Quiet buttons are grey on a light page. The owner's words: "Btw the white buttons on light mode are not really good contrast should be grayish or different better color". The values stand in `ui/controls.css`, so every quiet button changed.
    - The owner wants to look at all approved designs again beside the phone screens of Bingers and Sofa Time: "i wanted to revisit all approved thus far and revusit based on bingers and sofatime mobile screenshots". New features get the same comparison from the start: "Also for all upcoming features".
172. **The Watch list gets more views, chosen with one View button.** The owner picked them on 2027-01-01 from six drawn views, after the wish "Regarding list and posters we might want more views like sofatime has". The choice covers which views there are. The drawings still need a yes after the corrections below.
    - The views are List, Posters, Compact, Small posters and Pictures. Shelves comes on a phone only. The owner's words: "Also I like shelves but thats mostly nice for Mobile not desktop". Picture list and Details were not chosen.
    - Compact and Small posters have no room for the Download button. Download stands first in the menu behind the dots there, and the state of the episode is a coloured word.
    - The switch is form A: a View button of its own beside the sort, which lists the views by name with a check.
    - The groups "Watching recently" and "Haven't watched in a while" show in every view, on the phone too.
    - Correction for the desktop, in the owner's words: "that button container should be right aligned with the list container underneath, it now has bit too much right spacing".
    - Correction for the phone: "this header where you can select views, sort etc has bad ux and is not properly optimized for mobile. Maybe make it normal buttons icon or with text that has a fill."
    - Phase `008-f03-up-next/012-more-watch-views` builds it.
173. **The chosen view stays, also after logging out.** The owner's words of 2027-01-01: "Also I want the user to be able to set a default view AND/OR that his setting persists even after logging out or something."
    - The last chosen view and order are kept on the account of the person, in the table `user_views` of HolyArrs. They come back after logging out, on another browser and in the installed app. Nobody has to press save.
    - A phone and a wide screen each keep their own view, because Shelves exists on a phone only and a small screen asks for another view than a large one. This split is a proposal that the owner has not confirmed.
    - A setting for a default view comes on top of that as a proposal: "Open Watch with", either the last used view or one fixed view. The owner has not confirmed it.
174. **Frosted glass for buttons is a test first.** The owner's words of 2027-01-01: "Also Check if we can implement glass button styling for our mobile and desktop app" and "i dont want to brute force glass everywhere directly but we should test it and show me in concept for all approved etc".
    - The example is a frosted glass the owner uses in another product. Its values and pictures stand in the private library, in `context/library/glass/`.
    - The concept shows every approved design with glass beside the approved one. No approved design and no part changes before the owner says yes.
    - The test answers four things: how it looks over pictures and over a plain page, whether the words stay readable in light and dark, what it costs while scrolling on a phone, and what someone sees who asked their system for less transparency.
175. **One planner writes the orders, and the workers draw.** The owner's words of 2027-01-01: "use mistral 5 flash high as needed properly prompted by a opus low prompter / design planner, 1 opus low max tho, persist it, you act as orchestrator (main one)". One Opus at low effort plans and writes the orders, never two at once. Mistral 5 Flash at high draws and builds. The main session leads, judges and lands.
176. **The phone gets four tabs and a Search button, in frosted glass.** The owner's words of 2027-01-01: "watch should be part of library imo same for calendar", "Manag should become profile with access to management tpye features, settings etc. but also lists", "for mobile also add dedicated settings page", "for nav go for 8 but make it frosted glass" and "Nav glass bit more transparent and high end / subtle".
    - The bar holds Home, Explore, Library and Profile, with Search as a round button beside it. Library opens on Watch and also holds Movies, TV shows, Music and Calendar. This takes the place of the tabs in decision 102.
    - Profile takes the place of Manage. Settings is a page of its own on the phone.
    - Windows are calm, and their buttons share the full width: "Modal choose calm but buttons full width like. Floating card".
    - The owner approved the bar on 2027-01-01 with "Perfect", after its border came back "more subtle" and lost a quarter of its strength.
    - The way through Library is a line of separate pills: "Left ine seperate buttons but make visual button element more compact (less top and bot padding) but keep tap area large". The tap areas touch, so there is no dead space between two pills.
    - The owner approved the pills on 2027-01-01 and asked for the screens and the push: "Approbed, update screens and publish all remote".
    - Sheets and menus stay solid. The bar and the pills keep their glass. A chosen row has the same field in dark and light: "Looks good".
    - Still open for the owner: the form of Profile and the phone Settings.
177. **Every page under Library is redesigned, page by page and component by component.** The owner's words of 2027-01-01: "we need to redesign page by page, watch is at good point but every other page under library needs full redesign similarly component per component".
    - Watch is the measure. Its parts are used again wherever they fit, so the pages read as one app.
    - The order is a proposal: Movies and TV shows first, because they share one page, then Calendar, Music and Lists. One page is open at a time.
    - Nothing is built into the app before the owner said yes to the page (shared decision 132).
    - The owner sees one component or topic at a time: "Dont spam so many designs to review in a artifact again", "Less at a time", "Page per page".
    - Watch is locked first: "before we move to new designs we need to lock in watch page and all components we touched and make proper coded components from it for design system". No page under Library starts before that is done.
178. **The sidebar of the desktop gets a redesign later.** The owner's words of 2027-01-01: "we also want to redesign the desktop sidebar nav at some point redesigned from untitlled and other ds reference base". It starts from Untitled UI and the other design systems in the references. It waits until the Watch page is locked.
179. **Every yes is locked at once: component, screen, push.** The owner's words of 2027-01-01: "Lock it in, component, screen, push" and "Add to loop, goal state that we do that each time".
180. **Profile on the phone is one page from the chosen parts, with designed empty states.** The owner turned down the two menu forms on 2027-01-01: "Nah this needs a proper redesign, based on mobile binggers, sofatime, appletv etc". Of the three new forms he chose "Hero of 1 but place attached below hero , and than the list carousels you have". Attached was the running download with the grouped list. He also wants the page "with empry states, no avatar set, no cover set, no favorites, etc". It is a draft until he says yes.
181. **Profile on the desktop gets its own design, after a new look at the references.** The owner's words of 2027-01-01: "Also let it design desktop version after itvlooking at screenshot inspi again".
    - With these words the owner approved the whole Watch page.
    - After each yes the design gets its final names in the code, its component folders and the approved screens are brought up to date, and the result is pushed.
    - The checks before a push stay. A design without a yes is never shown as approved.
