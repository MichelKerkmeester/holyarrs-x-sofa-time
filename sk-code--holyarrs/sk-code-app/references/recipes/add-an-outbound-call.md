---
title: "Recipe: Add an Outbound Call"
description: "Copy-ready steps and code for a call to an outside service in the HolyArrs 1.4.26 Go backend. Covers the target, the breaker, the attempt context, the outcome and the dial policy."
trigger_phrases:
  - "holyarrs add an outbound call"
  - "holyarrs outside service call recipe"
  - "holyarrs circuit breaker steps"
importance_tier: "normal"
contextType: "implementation"
version: 1.0.0.0
---

# Recipe: Add an Outbound Call

The worked example calls a service kind named `example_service`. Replace every example name with the names from your feature spec.

The rules behind the steps live in [Backend Outbound Calls](../backend-outbound.md). This recipe gives the order of work and the code. It does not repeat the rules.

Route the call through `core/outbound`. Never dial an outside service with a plain `http.Client`.

---

## 1. OVERVIEW

### Purpose

A reader adds a call to an outside service that goes through the breaker, the attempt context and the dial policy of `core/outbound`.

### When to Use

- The backend calls a service outside the app.
- A call must survive a failing endpoint through the breaker.
- A test needs the breaker reset.

---

## 2. NAME THE TARGET

`outbound.Target` carries a `Kind` and an `Identity`. Identity values may hold sensitive settings, so only their keyed digest is kept. [SOURCE: app/backend/internal/core/outbound/outbound.go:52-58]

```go
target := outbound.Target{Kind: "example_service", Identity: []string{baseURL, token}}
```

---

## 3. BEGIN THE OPERATION

`outbound.Begin` admits one call through the process-wide breaker. [SOURCE: app/backend/internal/core/outbound/outbound.go:126-129] When it returns `ErrSuppressed`, a recently failing endpoint is waiting before one recovery probe is admitted. Treat it as temporarily unavailable. [SOURCE: app/backend/internal/core/outbound/outbound.go:27-29]

The media servers module shows the shape. [SOURCE: app/backend/internal/mediaservers/service_stream.go:46-52]

```go
op, err := outbound.Begin(ctx, target)
if err != nil {
	if errors.Is(err, outbound.ErrSuppressed) {
		return errExampleUnavailable
	}
	return err
}
```

---

## 4. DEFER `Finish` WITH A DEFAULT OUTCOME

Set the outcome to `outbound.Canceled` first and defer `op.Finish(outcome)`. Overwrite the outcome as the call progresses. Only the first `Finish` changes the breaker. [SOURCE: app/backend/internal/core/outbound/outbound.go:235-241]

The four outcomes are `Success`, `TransientFailure`, `TerminalFailure` and `Canceled`. [SOURCE: app/backend/internal/core/outbound/outbound.go:33-42]

```go
outcome := outbound.Canceled
defer func() { op.Finish(outcome) }()
```

---

## 5. RUN THE CALL IN AN ATTEMPT CONTEXT

`op.AttemptContext(ctx, timeout)` limits one network attempt and the read of its response body to the earlier of the caller's deadline and the timeout. [SOURCE: app/backend/internal/core/outbound/outbound.go:226-233]

```go
actx, cancel := op.AttemptContext(ctx, 15*time.Second)
defer cancel()
req, err := http.NewRequestWithContext(actx, http.MethodGet, baseURL+"/example", nil)
if err != nil {
	return err
}
resp, err := client.Do(req)
```

---

## 6. CLASSIFY THE RESULT

`outbound.HTTPOutcome` turns a transport error, a body read error or a status code into an outcome. A canceled caller context gives `Canceled`. A transport error gives `TransientFailure`. Status 408, 429 and 5xx give `TransientFailure`. [SOURCE: app/backend/internal/core/outbound/outbound.go:159-175]

The update checker shows all three calls. [SOURCE: app/backend/internal/updates/check.go:349-362]

```go
if err != nil {
	outcome = outbound.HTTPOutcome(0, err, ctx)
	return err
}
outcome = outbound.HTTPOutcome(resp.StatusCode, nil, ctx)
```

---

## 7. PICK THE DIAL POLICY

The dial policy decides which addresses the call may reach. `outbound.PolicyDialer` wraps the allow function you pick. [SOURCE: app/backend/internal/core/outbound/dial.go:31-33]

- `outbound.PolicyDialer(outbound.PublicOnly)` for a public internet API. It refuses loopback, private, link-local and cloud metadata addresses. [SOURCE: app/backend/internal/core/outbound/dial.go:162-177]
- `outbound.PolicyDialer(outbound.NotMetadata)` for a service on the local network. It allows the local network but never a cloud metadata address. [SOURCE: app/backend/internal/core/outbound/dial.go:105-125]
- `outbound.BuiltinDialer(allow)` for the HolyArrs built-in hosts. [SOURCE: app/backend/internal/core/outbound/fakeip.go:127-133]

`MetadataIP` reports a cloud metadata address, and every policy refuses one. [SOURCE: app/backend/internal/core/outbound/dial.go:91-103]

The media servers module picks between the two policies per server. [SOURCE: app/backend/internal/mediaservers/service_stream.go:190-197] A transport takes the dialer like this. [SOURCE: app/backend/internal/mediaservers/watched_picture.go:130]

```go
tr := &http.Transport{DialContext: outbound.PolicyDialer(outbound.PublicOnly).DialContext}
client := &http.Client{Transport: tr}
```

---

## 8. RESET THE BREAKER IN TESTS

Tests call `outbound.Reset()` so a breaker left open by an earlier test does not refuse the new test's calls. [SOURCE: app/backend/internal/core/outbound/outbound.go:131-138]

---

## 9. THE WHOLE PATTERN

```go
func (s *Service) callExample(ctx context.Context, baseURL, token string) error {
	target := outbound.Target{Kind: "example_service", Identity: []string{baseURL, token}}
	op, err := outbound.Begin(ctx, target)
	if err != nil {
		if errors.Is(err, outbound.ErrSuppressed) {
			return errExampleUnavailable
		}
		return err
	}
	outcome := outbound.Canceled
	defer func() { op.Finish(outcome) }()

	actx, cancel := op.AttemptContext(ctx, 15*time.Second)
	defer cancel()

	req, err := http.NewRequestWithContext(actx, http.MethodGet, baseURL+"/example", nil)
	if err != nil {
		return err
	}
	resp, err := s.client.Do(req)
	if err != nil {
		outcome = outbound.HTTPOutcome(0, err, ctx)
		return err
	}
	defer resp.Body.Close()
	outcome = outbound.HTTPOutcome(resp.StatusCode, nil, ctx)
	if resp.StatusCode != http.StatusOK {
		return errExampleBadStatus
	}
	return nil
}
```

---

## 10. CHECKS

Run these from the repository root after the steps above.

```sh
go test ./app/backend/internal/core/outbound
go build ./app/backend/...
```

---

## 11. SOURCES

- [SOURCE: app/backend/internal/core/outbound/outbound.go:27-29]
- [SOURCE: app/backend/internal/core/outbound/outbound.go:33-42]
- [SOURCE: app/backend/internal/core/outbound/outbound.go:52-58]
- [SOURCE: app/backend/internal/core/outbound/outbound.go:126-129]
- [SOURCE: app/backend/internal/core/outbound/outbound.go:131-138]
- [SOURCE: app/backend/internal/core/outbound/outbound.go:159-175]
- [SOURCE: app/backend/internal/core/outbound/outbound.go:226-233]
- [SOURCE: app/backend/internal/core/outbound/outbound.go:235-241]
- [SOURCE: app/backend/internal/core/outbound/dial.go:31-33]
- [SOURCE: app/backend/internal/core/outbound/dial.go:91-103]
- [SOURCE: app/backend/internal/core/outbound/dial.go:105-125]
- [SOURCE: app/backend/internal/core/outbound/dial.go:162-177]
- [SOURCE: app/backend/internal/core/outbound/fakeip.go:127-133]
- [SOURCE: app/backend/internal/mediaservers/service_stream.go:46-52]
- [SOURCE: app/backend/internal/mediaservers/service_stream.go:190-197]
- [SOURCE: app/backend/internal/mediaservers/watched_picture.go:130]
- [SOURCE: app/backend/internal/updates/check.go:349-362]
