---
title: "Backend Jobs and Events"
description: "Job kinds, queue helpers, module registration, part checks, event rules and match clearing for the HolyArrs 1.4.26 Go backend."
trigger_phrases:
  - "holyarrs backend jobs"
  - "holyarrs job queue"
  - "holyarrs events"
  - "holyarrs ForgetMatchTx"
importance_tier: important
contextType: implementation
version: 1.0.0.0
---

# Backend Jobs and Events

Open this file when the jobs or events backend changes on HolyArrs 1.4.26.

---

## 1. OVERVIEW

### Purpose

The file states the job kinds, the queue helpers, the module registration, the part checks, the event rules and the match clearing, so a queue or history change keeps every worker and hook intact.

### When to Use

- A job kind is added or the queue changes.
- An event is written or a hook is registered.
- Match data is cleared.
- A job kind or a loop needs a part row.

---

## 2. JOB KINDS

Job kind strings are stored in the jobs table. The first three also name a schedules row. They never change. Add new kinds, never rename old ones. [SOURCE: app/backend/internal/core/jobs/kinds.go:3-18]

Built-in kinds include `feed_check`, `grab_held`, `search_missing`, `search_album`, `search_slot`, `search_season`, `release_check`, `send_group` and `grab`. [SOURCE: app/backend/internal/core/jobs/kinds.go:3-18]

---

## 3. QUEUE HELPERS

The queue is `jobs.Queue`. Its main helpers are:

- `Handle` registers the handler for a job kind. [SOURCE: app/backend/internal/core/jobs/jobs.go:146-151]
- `ProbeSchedule` registers a read-only no-work check for one scheduled kind. Jobs started by hand bypass it. [SOURCE: app/backend/internal/core/jobs/jobs.go:153-164]
- `Enqueue` adds a job. With a dedupe key, an existing queued or running job with that key is returned instead. [SOURCE: app/backend/internal/core/jobs/jobs.go:185-188]
- `EnqueueAt` is `Enqueue` for a job that may not start before a given time. [SOURCE: app/backend/internal/core/jobs/jobs.go:191-194]
- `EnqueueIdleAt` is `EnqueueAt` for bulk follow-up work. The job runs after every normal one. [SOURCE: app/backend/internal/core/jobs/jobs.go:198-203]
- `Start` puts jobs left running by a crash back in the queue and starts the workers. [SOURCE: app/backend/internal/core/jobs/jobs.go:206-220]

A handler returns an error to retry the job with backoff until it runs out of attempts. [SOURCE: app/backend/internal/core/jobs/jobs.go:28-30]

The retry defaults are 5 attempts, a 5 second base backoff that doubles each failed attempt, and a 1 hour max backoff. [SOURCE: app/backend/internal/core/jobs/jobs.go:51-53]

The backoff function doubles the base backoff per attempt up to the max. [SOURCE: app/backend/internal/core/jobs/jobs.go:614-619]

---

## 4. MODULE REGISTRATION

A module registers its job handlers on the queue through its service. The library module is the example: its `Register` method calls `q.Handle` for each kind it owns. [SOURCE: app/backend/internal/library/service.go:135-153]

The program wiring in `cmd/holyarrs/main.go` calls `ProbeSchedule` and `Handle` for the kinds the wiring owns. [SOURCE: app/backend/cmd/holyarrs/main.go:385-391]

---

## 5. PART CHECKS

Every job kind with a handler and every supervised loop must belong to a part or be marked core in the parts table. `TestEveryLoopAndJobKindHasAPart` walks all registered kinds and loops and fails when one has no part. [SOURCE: app/backend/cmd/holyarrs/parts_test.go:64-81]

A new job kind needs a row in the parts table. A new loop needs one too.

---

## 6. EVENTS

An `Event` is one history row. It carries a kind, an actor, optional title, slot, download and job ids, a summary, a data map and a group key. [SOURCE: app/backend/internal/core/database/events.go:36-53]

`AddEvent` writes one event to the events database and sets its id. It fills a zero time with now, a nil data map with an empty one, and an empty actor with the system actor. It then runs every registered hook. [SOURCE: app/backend/internal/core/database/events.go:95-122]

`OnEvent` adds a function told about every event once it is stored. The function runs on the writer's caller and must return quickly. Start a goroutine for slow work. [SOURCE: app/backend/internal/core/database/events.go:88-93]

`EventFilter` narrows a history list. A kind ending in `*` is a prefix filter. For example `import_*` matches every import outcome. [SOURCE: app/backend/internal/core/database/events.go:55-60]

---

## 7. MATCH CLEARING

`ForgetMatchTx` deletes what media servers and watch history said about a title that becomes another movie, show or artist. It clears plays, watched marks, cleanup marks, labels, favourites and pictures across nine tables. [SOURCE: app/backend/internal/mediaservers/store_change_match.go:14-24]

Call it inside a transaction when a title match changes. Watch history is read whole again, so the new match finds its earlier plays.

---

## 8. SOURCES

- [SOURCE: app/backend/internal/core/jobs/kinds.go:3-18]
- [SOURCE: app/backend/internal/core/jobs/jobs.go:28-30]
- [SOURCE: app/backend/internal/core/jobs/jobs.go:51-53]
- [SOURCE: app/backend/internal/core/jobs/jobs.go:146-151]
- [SOURCE: app/backend/internal/core/jobs/jobs.go:153-164]
- [SOURCE: app/backend/internal/core/jobs/jobs.go:185-188]
- [SOURCE: app/backend/internal/core/jobs/jobs.go:191-194]
- [SOURCE: app/backend/internal/core/jobs/jobs.go:198-203]
- [SOURCE: app/backend/internal/core/jobs/jobs.go:206-220]
- [SOURCE: app/backend/internal/core/jobs/jobs.go:614-619]
- [SOURCE: app/backend/internal/library/service.go:135-153]
- [SOURCE: app/backend/cmd/holyarrs/main.go:385-391]
- [SOURCE: app/backend/cmd/holyarrs/parts_test.go:64-81]
- [SOURCE: app/backend/internal/core/database/events.go:36-53]
- [SOURCE: app/backend/internal/core/database/events.go:55-60]
- [SOURCE: app/backend/internal/core/database/events.go:88-93]
- [SOURCE: app/backend/internal/core/database/events.go:95-122]
- [SOURCE: app/backend/internal/mediaservers/store_change_match.go:14-24]
