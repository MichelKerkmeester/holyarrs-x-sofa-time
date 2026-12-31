---
title: "Find, Library, title and add"
description: "find searches the Library and beyond, library and title read what is there, and add adds a title by id or lists the choices for a name."
trigger_phrases:
  - "Find, Library, title and add"
  - "holyarrs cli find"
  - "holyarrs cli library"
  - "holyarrs cli add a movie"
version: 1.0.0.0
---

# Find, Library, title and add

## 1. OVERVIEW

`find` searches the Library and beyond, `library` and `title` read what is there, and `add` adds a title by id or lists the choices for a name.

The playbook scenario [HA-003](../../manual-testing-playbook/library/add-a-movie.md) tries this feature.

---

## 2. HOW IT WORKS

### Core Behavior

`find <words>` searches the Library and beyond, with `--kind movie|show|music|people` to narrow it. The answer names the titles in the Library first and says how to add one that is not there. `library [movies|shows|artists]` lists the Library. `title <id>` shows one title with its folder, state and versions.

### Add by Id and by Name

`add movie|show|artist <id>` posts to the add route at once, in the group `add`. An id starts with a prefix the route of that kind takes, such as `tmdb:` for a movie or `mbid:` for an artist.

`add` with a name looks the title up instead. It lists up to ten choices with their ids, names the results already in the Library, sends no write and ends with exit 2. The command never picks a title from a name. One match says which command to run. The person picks the id and runs the add with it.

### Edge Cases

A flag the kind does not take is refused with exit 2, because the server would ignore it without a word. A name that matches nothing says so and sends nothing.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`cmd_find.go`](../../../fork/holyarrs-cli/cmd_find.go) | Command | `find` |
| [`cmd_library.go`](../../../fork/holyarrs-cli/cmd_library.go) | Command | `library` and `title` |
| [`cmd_add.go`](../../../fork/holyarrs-cli/cmd_add.go) | Command | `add` and the choice list |
| [`references/commands.md`](../../references/commands.md) | Skill | The reference that lists these commands |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`library_test.go`](../../../fork/holyarrs-cli/library_test.go) | Automated test | `TestFind` and `TestLibrary` prove the search and the list |
| [`add_test.go`](../../../fork/holyarrs-cli/add_test.go) | Automated test | `TestAdd` proves the add by id and the choices for a name |
| [HA-003](../../manual-testing-playbook/library/add-a-movie.md) | Manual playbook | Tries the add by name with more than one choice |

---

## 4. SOURCE METADATA

- Group: Library
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `library/find-and-add.md`

Related references:
- [requests.md](requests.md) - asking for a title instead of adding it
- [delete.md](delete.md) - removing a title again
