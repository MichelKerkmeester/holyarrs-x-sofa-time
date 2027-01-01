---
title: "Recipe: Add a Job Kind"
description: "Copy-ready steps and code for a new job kind in the HolyArrs 1.4.26 Go backend. Covers the kind string, the handler, the pool row, the part owner and the optional schedule."
trigger_phrases:
  - "holyarrs add a job kind"
  - "holyarrs new job kind recipe"
  - "holyarrs job kind steps"
importance_tier: "normal"
contextType: "implementation"
version: 1.0.0.0
---

# Recipe: Add a Job Kind

The worked example adds a kind called `example_sync`. Replace every example name with the names from your feature spec.

The rules behind the steps live in [Backend Jobs and Events](../backend-jobs-and-events.md). This recipe gives the order of work and the code. It does not repeat the rules.

---

## 1. OVERVIEW

### Purpose

A reader adds a job kind that the pool, part and schedule tests accept, with code to copy at each step.

### When to Use

- A feature needs a new kind of background job.
- A job kind fails the pool test or the part owner test.
- A job must run on a timer and needs a schedule row.

---

## 2. PICK THE KIND STRING

Job kind strings are stored in the jobs table. They never change. Add a new kind and never rename an old one. [SOURCE: app/backend/internal/core/jobs/kinds.go:3-18]

The worked example uses `example_sync`.

---

## 3. WRITE THE HANDLER AND REGISTER IT

A handler has the type `func(ctx context.Context, r *jobs.Run) error`. Returning an error retries the job with backoff. [SOURCE: app/backend/internal/core/jobs/jobs.go:28-30]

Register the handler with `q.Handle` in the module's `Register` method. [SOURCE: app/backend/internal/core/jobs/jobs.go:146-151] The library module shows the pattern. [SOURCE: app/backend/internal/library/service.go:135-153]

```go
// In the module's own file, for example app/backend/internal/example/service.go.

const KindExampleSync = "example_sync"

// Register adds the module's Job handlers to the queue.
func (s *Service) Register(q *jobs.Queue) {
	q.Handle(KindExampleSync, s.handleExampleSync)
}

func (s *Service) handleExampleSync(ctx context.Context, r *jobs.Run) error {
	// Do the work here. Return an error to retry with backoff.
	return nil
}
```

---

## 4. ADD THE POOL ROW

Every job kind needs a row in `kindPools` in `app/backend/internal/core/jobs/pools.go`. [SOURCE: app/backend/internal/core/jobs/pools.go:36-39] The pool constants stand at the top of the same file. [SOURCE: app/backend/internal/core/jobs/pools.go:8-28]

An unlisted kind would run in the I/O pool. The test still fails for a registered kind with no row. [SOURCE: app/backend/internal/core/jobs/pools.go:104] [SOURCE: app/backend/cmd/holyarrs/supervise_test.go:135-147]

Add the row inside the `kindPools` map:

```go
	"example_sync": PoolIO,
```

Pick the pool that matches the work. `PoolIO` fits a call to an outside service. `PoolHeavy` fits disk work.

---

## 5. ADD THE PART OWNER ROW

Every job kind with a handler must belong to a part. `TestEveryLoopAndJobKindHasAPart` fails when one has no part. [SOURCE: app/backend/cmd/holyarrs/parts_test.go:64-81]

The owner rows live in `jobOwners` in `app/backend/internal/core/parts/table_screens.go`. [SOURCE: app/backend/internal/core/parts/table_screens.go:147-150]

Fork rows go in one fork file, `app/backend/internal/core/parts/table_fork.go`, with one `init()` per topic. An existing topic file shows the shape. [SOURCE: app/backend/internal/core/parts/table_process.go:5-10]

If `table_fork.go` does not exist yet, create it. The package holds 22 files that are no tests at release 1.4.26. The cap is 25. [SOURCE: app/backend/tools/structurecheck/structure_test.go:208-212] Near the cap, add `table_fork_2.go` instead of growing the first file.

```go
// app/backend/internal/core/parts/table_fork.go

package parts

// The fork's part rows, one init per topic.
func init() {
	jobOwners["example_sync"] = Media
}
```

Use the owner that matches the work, such as `Media`, `Core` or `ByTitle`.

---

## 6. ADD A SCHEDULE ONLY WHEN THE JOB RUNS ON A TIMER

Skip this step for a job that only runs when something enqueues it.

1. Register a read-only probe with `q.ProbeSchedule`. Jobs started by hand bypass it. [SOURCE: app/backend/internal/core/jobs/jobs.go:153-164] The wiring in `cmd/holyarrs/main.go` shows the call shape. [SOURCE: app/backend/cmd/holyarrs/main.go:384-387]

```go
	q.ProbeSchedule("example_sync", s.ProbeExampleSync)
```

The probe has the type `func(ctx context.Context, now time.Time) (needed bool, prepared any, err error)`. [SOURCE: app/backend/internal/core/jobs/jobs.go:35]

2. Add a `schedules` row in a fork migration file. The fork series lives in `migrations/fork/`. [SOURCE: specs/context/decisions/shared-decisions.md:14] The file is named `<next>_<name>.sql`, where `<next>` is the first free number in that folder when you build. [SOURCE: specs/context/decisions/shared-decisions.md:58]

At release 1.4.26 the `migrations/fork/` folder does not exist yet. Every fork migration joins that one series, which runs after the main series. Do not create a second series.

The `schedules` table lives in the main database. [SOURCE: app/backend/internal/core/database/migrations/main/0002_domain.sql:164-173] An existing insert shows the shape. [SOURCE: app/backend/internal/core/database/migrations/main/0007_m1_titles.sql:38-42]

```sql
-- app/backend/internal/core/database/migrations/fork/<next>_example_sync_schedule.sql

INSERT INTO schedules (created_at, created_by, updated_at, updated_by, kind, every_seconds, enabled) VALUES
    (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), '{"kind":"system"}', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), '{"kind":"system"}', 'example_sync', 3600, 1)
ON CONFLICT (kind) DO NOTHING;
```

3. Add a `ScheduleInfos` row so the health page can show and change the interval. [SOURCE: app/backend/internal/health/routes_schedules.go:51] The row fields are `Label`, `About`, `Min`, `Max`, `Step` and an optional `Settings`. [SOURCE: app/backend/internal/health/routes_schedules.go:36-43]

```go
	"example_sync": {Label: "Example sync", About: "Runs the example sync.", Min: schHour, Max: schDay, Step: schHour},
```

---

## 7. CHECKS

Run these from the repository root after the steps above.

```sh
go test ./app/backend/cmd/holyarrs -run 'TestEveryJobKindHasAPool|TestEveryLoopAndJobKindHasAPart'
go test -tags structure ./app/backend/tools/structurecheck -run TestCorePackageSize
go build ./app/backend/...
```

---

## 8. SOURCES

- [SOURCE: app/backend/internal/core/jobs/kinds.go:3-18]
- [SOURCE: app/backend/internal/core/jobs/jobs.go:28-30]
- [SOURCE: app/backend/internal/core/jobs/jobs.go:35]
- [SOURCE: app/backend/internal/core/jobs/jobs.go:146-151]
- [SOURCE: app/backend/internal/core/jobs/jobs.go:153-164]
- [SOURCE: app/backend/internal/library/service.go:135-153]
- [SOURCE: app/backend/internal/core/jobs/pools.go:8-28]
- [SOURCE: app/backend/internal/core/jobs/pools.go:36-39]
- [SOURCE: app/backend/internal/core/jobs/pools.go:104]
- [SOURCE: app/backend/cmd/holyarrs/supervise_test.go:135-147]
- [SOURCE: app/backend/cmd/holyarrs/parts_test.go:64-81]
- [SOURCE: app/backend/internal/core/parts/table_screens.go:147-150]
- [SOURCE: app/backend/internal/core/parts/table_process.go:5-10]
- [SOURCE: app/backend/tools/structurecheck/structure_test.go:208-212]
- [SOURCE: app/backend/cmd/holyarrs/main.go:384-387]
- [SOURCE: specs/context/decisions/shared-decisions.md:14]
- [SOURCE: specs/context/decisions/shared-decisions.md:58]
- [SOURCE: app/backend/internal/core/database/migrations/main/0002_domain.sql:164-173]
- [SOURCE: app/backend/internal/core/database/migrations/main/0007_m1_titles.sql:38-42]
- [SOURCE: app/backend/internal/health/routes_schedules.go:36-43]
- [SOURCE: app/backend/internal/health/routes_schedules.go:51]
