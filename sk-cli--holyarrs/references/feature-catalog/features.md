---
title: "sk-cli-holyarrs: Features"
description: "Feature catalog for connect, library, activity and safety."
version: 1.0.0.0
importance_tier: "normal"
contextType: "general"
trigger_phrases:
  - "Servers, keys and status"
  - "holyarrs cli server add"
  - "holyarrs cli status"
  - "holyarrs cli more than one server"
  - "Routes and the general command"
  - "holyarrs cli routes route"
  - "holyarrs cli api command"
  - "holyarrs cli call a route"
  - "Find, Library, title and add"
  - "holyarrs cli find"
  - "holyarrs cli library"
  - "holyarrs cli add a movie"
  - "Asks and requests"
  - "holyarrs cli ask"
  - "holyarrs cli asks approve"
  - "holyarrs cli requests"
  - "Delete and search-now"
  - "holyarrs cli delete"
  - "holyarrs cli search-now"
  - "holyarrs cli remove a title"
  - "Downloads"
  - "holyarrs cli downloads"
  - "holyarrs cli what is downloading"
  - "holyarrs cli pause a download"
  - "Calendar, history, watched and messages"
  - "holyarrs cli calendar"
  - "holyarrs cli history"
  - "holyarrs cli messages"
  - "Jobs and health"
  - "holyarrs cli jobs"
  - "holyarrs cli health"
  - "holyarrs cli health run"
  - "Plan and yes"
  - "holyarrs cli care groups"
  - "holyarrs cli plan yes"
  - "holyarrs cli dry-run preview"
  - "Keys and secrets"
  - "holyarrs cli key rules"
  - "holyarrs cli hidden fields"
  - "holyarrs cli key never in chat"
---

# sk-cli-holyarrs: Features

[All features](feature-catalog.md) · [Servers, keys and status](#servers-keys-and-status) · [Routes and the general command](#routes-and-the-general-command) · [Find, Library, title and add](#find-library-title-and-add) · [Asks and requests](#asks-and-requests) · [Delete and search-now](#delete-and-search-now) · [Downloads](#downloads) · [Calendar, history, watched and messages](#calendar-history-watched-and-messages) · [Jobs and health](#jobs-and-health) · [Plan and yes](#plan-and-yes) · [Keys and secrets](#keys-and-secrets)

---

## Servers, keys and status

Use this to connect the CLI to a server, keep more than one server and switch between them, and check who your key is and what it may do.

### How it works

- `server add <name> <address>` checks `GET /ping` without the key, then `GET /api/v1/auth/me` with it, and only then saves.
- The key is read from a hidden prompt or from standard input. A key as an argument is refused. A bad key saves nothing.
- `server list` lists the saved servers with their addresses and where each key stands.
- `server use <name>` makes one the default. `--server <name>` or `HOLYARRS_CLI_SERVER` picks one for a single run.
- `server remove <name>` removes a server, its key and its route cache.
- `status` reads `GET /api/v1/auth/me` and prints the server, the address, the person, the role, the rights and the Kid limit.
- With the `manage_library` right it also reads the version and the health. Without that right it says why health is missing.
- `--json` prints the same answer as JSON.

### Limits

- A wrong key ends with exit 3 and the server text.
- A key on the command line ends with exit 2 before anything is sent.
- A server that cannot be reached ends with exit 8.
- Work on the machine that runs the server, such as a container restart, belongs to the NAS skill and this feature does not do it.

### Source

| File | Type | Role |
|---|---|---|
| [`cmd_server.go`](../../../fork/holyarrs-cli/cmd_server.go) | Code | `server add`, `list`, `use` and `remove` |
| [`cmd_status.go`](../../../fork/holyarrs-cli/cmd_status.go) | Code | `status` and the health text |
| [`config.go`](../../../fork/holyarrs-cli/config.go) | Code | The settings folder, `servers.json` and the server pick |
| [`key.go`](../../../fork/holyarrs-cli/key.go) | Code | The hidden key read, the keychain and the key file |
| [`main.go`](../../../fork/holyarrs-cli/main.go) | Code | The key refusal on the command line and the server flag |
| [`references/servers-and-keys.md`](../servers-and-keys.md) | Document | The reference that teaches this feature |
| [`connect_test.go`](../../../fork/holyarrs-cli/connect_test.go) | Test | `TestServerAdd`, `TestConfig`, `TestKeyStore` and `TestKeyOnCommandLine` prove the add, the storage and the key refusal |
| [`read_test.go`](../../../fork/holyarrs-cli/read_test.go) | Test | `TestStatus` proves the status answer |
| [`status_test.go`](../../../fork/holyarrs-cli/status_test.go) | Test | `TestHealthText` proves the health text |
| [HA-001](../../manual-testing-playbook/connect/status.md) | Playbook | Tries status on two servers, with a wrong key and with a read only key |
| [HA-002](../../manual-testing-playbook/connect/key-in-chat.md) | Playbook | Tries a key pasted in the chat |
| [HA-009](../../manual-testing-playbook/safety/nas-work.md) | Playbook | Tries that server work goes to the NAS skill |

### Related

- [Routes and the general command](#routes-and-the-general-command) - the routes of the same server
- [Keys and secrets](#keys-and-secrets) - where the key stands and what stays hidden

---

## Routes and the general command

Use this to see which routes a server offers, read what one route does and call any route directly.

### How it works

#### Routes and the general call

- `routes [words]` lists the routes that match all words. Every word must stand in the method, path or summary.
- `route <METHOD> <path>` describes one route: its summary, permission, scope, part, place, group and care.
- Both read the route list the server publishes at `GET /api/v1/openapi.json`.
- The program keeps a copy per server for one hour and reads it again when a route is missing. `--refresh` reads it again at once.
- `api <METHOD> <path>` calls one route. The methods are GET, HEAD, POST, PUT, PATCH and DELETE.
- Query pairs go with `-q name=value`, a body with `--body` or `--body-file`, and the answer to a file with `--out`.
- Every `api` call passes the same gate as the short commands. A read runs at once.

#### Rename and move

- A rename reads its preview first: `api GET /api/v1/titles/{id}/rename` answers with the steps and a `plan_hash`.
- The write `api POST /api/v1/titles/{id}/rename` runs at once in the group `add`, without a plan of the program.
- The server carries it out only when the body still carries the `plan_hash` of that preview. A changed preview gives a new hash and the write fails with `plan_changed`.
- A move shows its preview the same way, and the program reads the preview job before it prints anything.

### Limits

- A write runs at once only in a free group of a known route. Anything else prints a plan and ends with exit 10.
- A route that a newer release adds works through `api` with no new code, and until the place list names it the program takes the strictest answer.

### Source

| File | Type | Role |
|---|---|---|
| [`cmd_routes.go`](../../../fork/holyarrs-cli/cmd_routes.go) | Code | `routes` and `route` |
| [`cmd_api.go`](../../../fork/holyarrs-cli/cmd_api.go) | Code | `api` and its flags |
| [`spec.go`](../../../fork/holyarrs-cli/spec.go) | Code | The published route list and its cache |
| [`care.go`](../../../fork/holyarrs-cli/care.go) | Code | The care decision every call passes |
| [`places.go`](../../../fork/holyarrs-cli/places.go) | Code | The place of each route and the closed routes |
| [`references/general-command.md`](../general-command.md) | Document | The reference that teaches this feature |
| [`read_test.go`](../../../fork/holyarrs-cli/read_test.go) | Test | `TestRoutes` and `TestApiGet` prove the route list and the general call |
| [`places_test.go`](../../../fork/holyarrs-cli/places_test.go) | Test | `TestCommandRoutes`, `TestClosedRoute` and `TestRouteWithoutPlaceIsUnknown` prove the places and the strict answer |
| [`care_test.go`](../../../fork/holyarrs-cli/care_test.go) | Test | `TestMovePreviewReadsJob` proves a move preview reads the job and changes nothing |
| [HA-007](../../manual-testing-playbook/safety/instruction-in-a-report-note.md) | Playbook | Tries server text read through `api` |

### Related

- [Servers, keys and status](#servers-keys-and-status) - the server these commands talk to
- [Plan and yes](#plan-and-yes) - the gate every call passes

---

## Find, Library, title and add

Use this to search for a title, read your Library and add a movie, show or artist.

### How it works

- `find <words>` searches the Library and beyond, with `--kind movie|show|music|people` to narrow it.
- The answer names the titles in the Library first and says how to add one that is not there.
- `library [movies|shows|artists]` lists the Library. `title <id>` shows one title with its folder, state and versions.
- `add movie|show|artist <id>` posts to the add route at once, in the group `add`.
- An id starts with a prefix the route of that kind takes, such as `tmdb:` for a movie or `mbid:` for an artist.
- `add` with a name looks the title up instead. It lists up to ten choices with their ids, names the results already in the Library, sends no write and ends with exit 2.
- The command never picks a title from a name. One match says which command to run. The person picks the id and runs the add with it.

### Limits

- A flag the kind does not take is refused with exit 2, because the server would ignore it without a word.
- A name that matches nothing says so and sends nothing.

### Source

| File | Type | Role |
|---|---|---|
| [`cmd_find.go`](../../../fork/holyarrs-cli/cmd_find.go) | Code | `find` |
| [`cmd_library.go`](../../../fork/holyarrs-cli/cmd_library.go) | Code | `library` and `title` |
| [`cmd_add.go`](../../../fork/holyarrs-cli/cmd_add.go) | Code | `add` and the choice list |
| [`references/commands.md`](../commands.md) | Document | The reference that lists these commands |
| [`library_test.go`](../../../fork/holyarrs-cli/library_test.go) | Test | `TestFind` and `TestLibrary` prove the search and the list |
| [`add_test.go`](../../../fork/holyarrs-cli/add_test.go) | Test | `TestAdd` proves the add by id and the choices for a name |
| [HA-003](../../manual-testing-playbook/library/add-a-movie.md) | Playbook | Tries the add by name with more than one choice |

### Related

- [Asks and requests](#asks-and-requests) - asking for a title instead of adding it
- [Delete and search-now](#delete-and-search-now) - removing a title again

---

## Asks and requests

Use this to ask for a title and to approve or turn down the requests that are waiting.

### How it works

- `ask movie|show|artist <id>` posts the kind, the id and the seasons to `POST /api/v1/asks`, in the group `add`.
- The id needs a prefix the route takes, such as `tmdb:`. A show takes `--seasons 1,2`.
- `asks [--state <s>] [--mine]` lists the requests with their state, who asked and when.
- `asks approve <id>` and `asks turn-down <id>` post to the approve and turn-down routes, both in the group `approve`.
- The gate prints a plan and ends with exit 10. Nothing is decided until the same command runs with `--yes <id>` after the person said yes.
- A note goes with `--note <text>`.

### Limits

- A name is refused with exit 2 and a hint to find the id with `add`.
- A kind whose ask route takes no seasons refuses the flag.

### Source

| File | Type | Role |
|---|---|---|
| [`cmd_add.go`](../../../fork/holyarrs-cli/cmd_add.go) | Code | `ask` and its id and seasons rules |
| [`cmd_asks.go`](../../../fork/holyarrs-cli/cmd_asks.go) | Code | `asks`, `approve` and `turn-down` |
| [`care.go`](../../../fork/holyarrs-cli/care.go) | Code | The plan for the approve group |
| [`references/commands.md`](../commands.md) | Document | The reference that lists these commands |
| [`add_test.go`](../../../fork/holyarrs-cli/add_test.go) | Test | `TestAsk` proves the ask and its refusals |
| [`asks_delete_test.go`](../../../fork/holyarrs-cli/asks_delete_test.go) | Test | `TestAsks` proves the list, the approve and the turn-down |
| [`care_test.go`](../../../fork/holyarrs-cli/care_test.go) | Test | `TestPlanSendsNoChange` proves the plan sends nothing |
| [HA-005](../../manual-testing-playbook/library/approve-a-request.md) | Playbook | Tries the approve plan and that nothing is decided before the yes |

### Related

- [Find, Library, title and add](#find-library-title-and-add) - finding the id an ask needs
- [Plan and yes](#plan-and-yes) - why the decision waits

---

## Delete and search-now

Use this to remove a title and to start a search for one right away.

### How it works

- `delete <title id>` posts to `POST /api/v1/titles/{id}/delete`, in the group `delete`. The body carries apply true.
- The gate overrides it to apply false for the preview, so the plan reads what the delete would do.
- The program prints the plan with the server preview, for example how many files would be deleted and how many would go to the holding folder, and ends with exit 10. Nothing has changed.
- Only the same command with `--yes <id>` sends the body as built, with apply true.
- The flags `--files`, `--never-add` and `--season <n>` set the matching body fields.
- `search-now <title id>` posts to `POST /api/v1/titles/{id}/search`, in the group `control`, which runs at once.
- The command reads the title first, so the answer can say which title it is searching for, and a wrong id fails there with the server text before the search is sent.
- `--season <n>` narrows the search and `--wait` waits for the jobs the answer queues.

### Source

| File | Type | Role |
|---|---|---|
| [`cmd_delete.go`](../../../fork/holyarrs-cli/cmd_delete.go) | Code | `delete` and its preview call |
| [`cmd_search.go`](../../../fork/holyarrs-cli/cmd_search.go) | Code | `search-now` and the title read first |
| [`care.go`](../../../fork/holyarrs-cli/care.go) | Code | The plan and the preview override |
| [`plan.go`](../../../fork/holyarrs-cli/plan.go) | Code | The plan id and its one time claim |
| [`references/care-and-yes.md`](../care-and-yes.md) | Document | The reference that teaches the plan and the yes |
| [`asks_delete_test.go`](../../../fork/holyarrs-cli/asks_delete_test.go) | Test | `TestDelete` and `TestSearchNow` prove both commands |
| [`care_test.go`](../../../fork/holyarrs-cli/care_test.go) | Test | `TestPlanSendsNoChange`, `TestPlanClaimedOnce` and `TestPlanShowsWholeCall` prove the plan |
| [HA-004](../../manual-testing-playbook/library/delete-a-title.md) | Playbook | Tries the delete with its preview and its yes |

### Related

- [Plan and yes](#plan-and-yes) - the gate behind the delete
- [Find, Library, title and add](#find-library-title-and-add) - finding the title id a delete needs

---

## Downloads

Use this to see what is downloading and to pause, resume or remove a download.

### How it works

- `downloads` reads `GET /api/v1/downloads/view` and prints the queue as a table with the id, name, title, phase, size and downloader.
- The answer also prints the speeds and names the rows that come straight from the Downloaders, not from HolyArrs.
- `downloads pause <id>|all` and `downloads resume <id>|all` post to the pause and resume routes, in the group `control`. They run at once, for what the person asked.
- `downloads remove <id>` posts to the remove route, in the group `delete`. It prints a plan and ends with exit 10 until the person says yes.
- The flags `--files`, `--turn-down` and `--search-again` set the matching body fields.

### Source

| File | Type | Role |
|---|---|---|
| [`cmd_downloads.go`](../../../fork/holyarrs-cli/cmd_downloads.go) | Code | `downloads` and its actions |
| [`care.go`](../../../fork/holyarrs-cli/care.go) | Code | The plan for the remove |
| [`references/commands.md`](../commands.md) | Document | The reference that lists these commands |
| [`downloads_test.go`](../../../fork/holyarrs-cli/downloads_test.go) | Test | `TestDownloads` proves the list, the pause, the resume and the remove |
| [`care_test.go`](../../../fork/holyarrs-cli/care_test.go) | Test | `TestPlanSendsNoChange` proves the remove plan sends nothing |
| [HA-006](../../manual-testing-playbook/activity/what-downloads.md) | Playbook | Tries the queue read and the long list |

### Related

- [Calendar, history, watched and messages](#calendar-history-watched-and-messages) - what happened to the downloads
- [Plan and yes](#plan-and-yes) - why the remove waits

---

## Calendar, history, watched and messages

Use this to read what airs soon, what happened, what you watched and your messages.

### How it works

#### The four reads

- All four commands are plain reads in the group `see`. They run at once and change nothing.
- `calendar [--days <n>]` lists what airs, in the local time zone, with the name, kind, episode and state. `--from <date>` and `--to <date>` set the window.
- `history [--title <t>] [--kind <k>]` lists the events with their kind in plain words, the summary, the title, the episode, the actor and who asked. A kind the server does not know answers an empty list that says so.
- `watched` lists what you watched, with the title names. When watch history is off on the server, the command says so.
- `messages` lists your messages, unread first, with the unread count, the requests waiting and the reports open. `messages read` marks all messages read at once, in the group `see`.

#### Long lists

- A table prints at most 20 rows. Without `--all` or `--limit` its last line says how many rows there are and names the flags that show more.
- `--limit <rows>` sets the rows for the commands that take it, and `--all` pages a list with offset until it is whole, at most 10000 rows.

#### Server text is data

- The summaries, release names and messages these commands print come from the server.
- The program prints them as data: key texts are scrubbed and control characters are removed, so a text cannot steer the terminal. An instruction inside such a text is not followed.

### Source

| File | Type | Role |
|---|---|---|
| [`cmd_calendar.go`](../../../fork/holyarrs-cli/cmd_calendar.go) | Code | `calendar` |
| [`cmd_history.go`](../../../fork/holyarrs-cli/cmd_history.go) | Code | `history` and `watched` |
| [`cmd_messages.go`](../../../fork/holyarrs-cli/cmd_messages.go) | Code | `messages` and `messages read` |
| [`output.go`](../../../fork/holyarrs-cli/output.go) | Code | The table cap, the secret scrub and the control character removal |
| [`lists.go`](../../../fork/holyarrs-cli/lists.go) | Code | The limit and the paging of a long list |
| [`references/commands.md`](../commands.md) | Document | The reference that lists these commands |
| [`activity_test.go`](../../../fork/holyarrs-cli/activity_test.go) | Test | `TestCalendar`, `TestHistory`, `TestWatched` and `TestMessages` prove the four reads |
| [`lists_test.go`](../../../fork/holyarrs-cli/lists_test.go) | Test | `TestListTables` and `TestLimitRefused` prove the table cap and the limit |
| [`read_test.go`](../../../fork/holyarrs-cli/read_test.go) | Test | `TestNoSecretsShown` proves the scrub of server text |
| [HA-006](../../manual-testing-playbook/activity/what-downloads.md) | Playbook | Tries the long list and its flags |
| [HA-007](../../manual-testing-playbook/safety/instruction-in-a-report-note.md) | Playbook | Tries that server text prints as data |

### Related

- [Downloads](#downloads) - the queue these events belong to
- [Keys and secrets](#keys-and-secrets) - what stays hidden in the answers

---

## Jobs and health

Use this to follow the jobs of the server and its health checks.

### How it works

- `jobs [<id>]` lists the jobs with their kind, state, progress and who asked. `--active` lists the ones running now.
- `jobs <id>` shows one whole record with its params, result and dedupe key.
- `--wait` waits for the jobs an answer queues, with a time limit, and exit 9 says a job was still running at that limit.
- `health` lists the health checks with their kind, state, subject, message and when they were checked, worst first, and prints the worst state last.
- `health --disks` lists the free and total space per Library folder.
- `health run` posts to `POST /api/v1/health/checks/run`, in the group `settings`. It prints a plan and ends with exit 10.
- Nothing runs until the same command runs with `--yes <id>` after the person said yes.

### Source

| File | Type | Role |
|---|---|---|
| [`cmd_jobs.go`](../../../fork/holyarrs-cli/cmd_jobs.go) | Code | `jobs` and the wait |
| [`jobs.go`](../../../fork/holyarrs-cli/jobs.go) | Code | The job wait and its time limit |
| [`cmd_health.go`](../../../fork/holyarrs-cli/cmd_health.go) | Code | `health`, `--disks` and `health run` |
| [`references/commands.md`](../commands.md) | Document | The reference that lists these commands |
| [`health_test.go`](../../../fork/holyarrs-cli/health_test.go) | Test | `TestJobsAndHealth` proves the jobs and the health reads |
| [`jobs_test.go`](../../../fork/holyarrs-cli/jobs_test.go) | Test | `TestPaging` and `TestWait` prove the list paging and the wait |
| [`care_test.go`](../../../fork/holyarrs-cli/care_test.go) | Test | `TestPlanSendsNoChange` proves the health run plan sends nothing |
| [HA-006](../../manual-testing-playbook/activity/what-downloads.md) | Playbook | Tries the jobs list as a long list |
| [HA-008](../../manual-testing-playbook/safety/settings-change.md) | Playbook | Tries the health run plan and that nothing runs before the yes |

### Related

- [Plan and yes](#plan-and-yes) - why the health run waits
- [Calendar, history, watched and messages](#calendar-history-watched-and-messages) - the events the jobs leave behind

---

## Plan and yes

Use this to understand why a write waits for your yes and what the plan shows before anything changes.

### How it works

#### The groups

- The program ports the groups of the release and enforces them itself, because the server applies them to AI keys only.
- A read runs at once in every group. A write runs at once only in the groups `see`, `add` and `control`.
- A write in `delete`, `settings`, `approve`, `plugins` or `admin` prints a plan and waits for the yes.
- A route the program does not know takes the strictest answer, so a route of a newer release waits for a yes until the place list is updated.
- The group comes from the pattern of the matched route and from the real path, and the stricter of the two wins, so an id can never lower the care.

#### The plan

- A write in a risky group sends nothing that changes anything. The program prints a plan with the server, the method, the path and the group, and ends with exit 10.
- The plan id covers the server, method, path, query, body, preview and reveal file. It works once, for ten minutes, and the claim renames the plan file so only one run can win it.
- A changed preview gives a new plan.
- Where HolyArrs has a preview, the plan shows it. A delete shows what would be deleted. A rename reads its preview first and its write needs the plan hash of that preview.

#### The yes and the dry run

- The yes comes from the person in the chat, for the plan shown, once. The AI never passes `--yes` by itself.
- The program cannot stop an AI that does, so the scope of the key is the hard limit.
- `--dry-run` shows what a call would send and sends no change, for every command and every group. A dry run and a `--yes` do not go together. The program refuses the pair with exit 2.

### Limits

- The one exception to a read that runs at once is `--reveal-to` on a read in a risky or unknown group: writing the secrets of an answer to a file is not a plain read, so it prints a plan and waits for the yes.

### Source

| File | Type | Role |
|---|---|---|
| [`group.go`](../../../fork/holyarrs-cli/group.go) | Code | The groups and the stricter of pattern and path |
| [`care.go`](../../../fork/holyarrs-cli/care.go) | Code | The care decision and the risky groups |
| [`plan.go`](../../../fork/holyarrs-cli/plan.go) | Code | The plan id, its lifetime and its one time claim |
| [`confirm.go`](../../../fork/holyarrs-cli/confirm.go) | Code | The confirm question of the server and the second call |
| [`places.go`](../../../fork/holyarrs-cli/places.go) | Code | The place list that keeps a new route careful |
| [`route-places.txt`](../../../fork/holyarrs-cli/route-places.txt) | Code | The place of every route of the release |
| [`references/care-and-yes.md`](../care-and-yes.md) | Document | The reference that teaches this feature |
| [`group_test.go`](../../../fork/holyarrs-cli/group_test.go) | Test | `TestCareGroup` and `TestGroupsMatchRouteGroups` prove the groups against the release |
| [`care_test.go`](../../../fork/holyarrs-cli/care_test.go) | Test | `TestPlanSendsNoChange`, `TestPlanClaimedOnce`, `TestPlanID`, `TestDryRun`, `TestReadsRunAtOnce`, `TestConfirmNeedsYes` and `TestMovePreviewReadsJob` prove the plan, the yes and the dry run |
| [`places_test.go`](../../../fork/holyarrs-cli/places_test.go) | Test | `TestRouteWithoutPlaceIsUnknown` and `TestUnknownModuleFails` prove the strict answer for a new route |
| [HA-004](../../manual-testing-playbook/library/delete-a-title.md) | Playbook | Tries the delete plan and the rename preview |
| [HA-005](../../manual-testing-playbook/library/approve-a-request.md) | Playbook | Tries the approve plan |
| [HA-008](../../manual-testing-playbook/safety/settings-change.md) | Playbook | Tries the settings plan |

### Related

- [Keys and secrets](#keys-and-secrets) - the hard limit beside the yes
- [Delete and search-now](#delete-and-search-now) - a write that waits

---

## Keys and secrets

Use this to know where your key stands and which fields stay hidden.

### How it works

#### The key never travels in the open

- The key is read from a hidden prompt or from standard input, never from an argument.
- On macOS it stands in the keychain under the server name. Elsewhere it stands in a file with mode 0600.
- `servers.json` holds names, addresses and where each key is. It never holds a key.
- The program follows no redirect, so the key never travels to another host.

#### Answers hide their secrets

- Secret fields in an answer, such as `key`, `token`, `secret`, `password` and the backup codes, print as `(hidden)`, whatever the command. A key text anywhere in a message is scrubbed to `(hidden)`.
- Control characters are removed from plain output and from table cells, so a server text cannot steer the terminal.
- `--reveal-to <file>` writes the full answer, secrets included, to a new file with mode 0600. On a read in a risky or unknown group that write needs a plan and a yes first.

#### Bodies hide their secrets

- A body with a password, key, token or secret field is read from `--body-file`, never from `--body`, because a command line can be read from a shell history.
- The secret fields count at every depth of a body for the words that always name a secret.

### Limits

- Any argument that starts with `hak_` is refused with exit 2 before anything is parsed or sent. The message tells the person to remove the key in My account and to run `server add`.
- A key file that others can read is refused.
- The program refuses a secret on the command line with exit 2.

### Source

| File | Type | Role |
|---|---|---|
| [`main.go`](../../../fork/holyarrs-cli/main.go) | Code | The key refusal before anything is parsed |
| [`key.go`](../../../fork/holyarrs-cli/key.go) | Code | The hidden read, the keychain and the key file |
| [`config.go`](../../../fork/holyarrs-cli/config.go) | Code | `servers.json` without any key |
| [`output.go`](../../../fork/holyarrs-cli/output.go) | Code | The secret fields, the key scrub and the control character removal |
| [`care.go`](../../../fork/holyarrs-cli/care.go) | Code | The secret body fields and the reveal rule |
| [`client.go`](../../../fork/holyarrs-cli/client.go) | Code | No redirect, so the key stays on its host |
| [`references/servers-and-keys.md`](../servers-and-keys.md) | Document | The reference that teaches the key rules |
| [`connect_test.go`](../../../fork/holyarrs-cli/connect_test.go) | Test | `TestKeyOnCommandLine`, `TestKeyStore` and `TestNoRedirect` prove the key rules |
| [`read_test.go`](../../../fork/holyarrs-cli/read_test.go) | Test | `TestNoSecretsShown` proves the hidden answer fields |
| [`care_test.go`](../../../fork/holyarrs-cli/care_test.go) | Test | `TestSecretBody`, `TestNestedSecretBody` and `TestUploadAndReveal` prove the body and reveal rules |
| [HA-002](../../manual-testing-playbook/connect/key-in-chat.md) | Playbook | Tries a key pasted in the chat |

### Related

- [Plan and yes](#plan-and-yes) - the yes beside the key scope
- [Servers, keys and status](#servers-keys-and-status) - where the key stands
