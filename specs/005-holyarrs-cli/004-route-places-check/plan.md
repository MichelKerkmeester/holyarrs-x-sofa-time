---
title: "Implementation Plan: Phase 4: route-places-check"
description: "Give every route of the source a place in one embedded list, refuse closed routes with a reason, and add a check to run after each release move."
trigger_phrases:
  - "route places check plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 4: route-places-check

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5 standard library only, `CGO_ENABLED=0` |
| **Framework** | None. Own module `holyarrs-cli` in `fork/holyarrs-cli/` |
| **Storage** | The settings folder of section Servers and keys |
| **Testing** | go test with `net/http/httptest` as the stand-in server |

### Overview
The list was drawn from the source in the research. A test reads the 920 lines and fails on any route without a place.

### Upstream Edits and Newer Release Conflicts

No file of HolyArrs is changed. All new files stand in `fork/`, a folder that HolyArrs does not have (shared decision 139). A move to a newer release with `fork/repin.sh` cannot conflict with them.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `bash fork/holyarrs-cli/check-release.sh` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
A table and its test.

### Key Components
- **`route-places.txt`**: Lines `api <module>` and `closed:<class> <METHOD> <path>  # <file:line>`. A closed line wins over a module line. Routes outside `/api/v1` are listed by their first path word.
- **`commandroutes.go`**: Phases 005 and 006 add their rows here, phase 009 adds the mark of a fork route, and each feature phase adds its own rows.

### Data Flow
`api` looks up the place. A closed place prints its text. Else the call goes on to the gate of phase 003.

### Screens, Kid and Rights

This is a terminal program. It has no screens, so there is no phone or desktop layout, no light or dark and no right to left work. Kid and rights: the server applies the age limit, hidden parts, permission and key scope to every call. The program adds no filter of its own and never hides a refusal.

### Places

| Place | Routes | Text for the person |
|---|---|---|
| `api` | 646 | none |
| `closed:browser` | 59 | This needs a signed-in browser. Do it in the web app. |
| `closed:plugin` | 37 | Only a plugin can call this. |
| `closed:signin` | 25 | This is part of signing in. Do it in the browser. |
| `closed:arr` | 136 | This is the old app API. It takes its own keys. |
| `closed:ai` | 10 | This is the AI connection. It takes an AI key. |
| `closed:page` | 7 | This is part of the web app. |

### closed:browser routes

`POST /api/v1/system/key-kit`, `POST|DELETE /api/v1/my/calendar-feed`, `POST /api/v1/auth/two-factor/setup|enable`, `POST /api/v1/auth/password`, `DELETE /api/v1/auth/sessions`, `GET /api/v1/ai/approvals`, `POST /api/v1/ai/approvals/{token}`, `POST /api/v1/auth/ai-connect`, `POST /api/v1/my/plugin-links`, `POST /api/v1/auth/app-tokens`, `PUT /api/v1/auth/setup/account`, `POST /api/v1/auth/setup/link/{kind}`, `POST /api/v1/auth/setup/done`, `POST /api/v1/auth/reauth`, `GET /api/v1/auth/plex/servers`, `GET /api/v1/media-servers/playback-sources`, `GET|PUT|DELETE /api/v1/media-servers/{id}/playback`, `GET .../playback/{play}/poster`, `POST .../playback/tautulli`, `GET|PUT /api/v1/auth/sso`, `POST /api/v1/auth/sso/test`, `POST /api/v1/auth/sso/unlink`, `POST /api/v1/users/{id}/sso/unlink`, `POST /api/v1/auth/oidc/link`, `POST /api/v1/auth/oidc/link-finish`, `POST /api/v1/auth/forward/link`, `POST /api/v1/auth/plex/my-link/start|finish`, `DELETE /api/v1/auth/plex/my-link`, `POST /api/v1/auth/media-link/{server}`, `DELETE /api/v1/auth/media-link/{kind}`, `PUT /api/v1/auth/keys/{id}`, `GET /api/v1/plugin-stream/{token}`. The source lines stand in section 5 of the research. The trial on a real server added 21 routes: the 19 plugin routes behind `sessionOnly` in `app/backend/internal/plugins/routes.go`, and `POST /api/v1/plugin-pages/{plugin}/call|play`.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup counts the routes. Implementation writes the list, the refusal and the tests, then the script. Verification runs the script.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these from the root of the repository:
- `bash fork/holyarrs-cli/check-release.sh` exits 0.
- After a move with `fork/repin.sh`, run it again. A failure names the routes to place or the group to change.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Phase `003-care-and-writes`.
- `route-groups.txt` and `openapi.json` of HolyArrs in this repository.
- Go 1.27.5 and git. No module outside the standard library.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: `api` refuses a route that works with a key. Revert the commit of this phase with `git revert --no-edit <commit>`. The program then sends closed routes and shows the server's refusal.
<!-- /ANCHOR:rollback -->

---
