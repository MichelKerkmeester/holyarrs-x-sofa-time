---
title: "Backend Outbound Calls"
description: "Circuit breaker, attempt context, outcome values and dial policies for outside calls in the HolyArrs 1.4.26 Go backend."
trigger_phrases:
  - "holyarrs outbound"
  - "holyarrs circuit breaker"
  - "holyarrs outside call"
  - "holyarrs dial policy"
importance_tier: important
contextType: implementation
version: 1.0.0.0
---

# Backend Outbound Calls

Open this file when an outside call is added or changed on HolyArrs 1.4.26.

---

## 1. OVERVIEW

### Purpose

The file states the circuit breaker, the call pattern, the outcome values and the dial policies, so an outside call runs through the breaker and reaches only allowed addresses.

### When to Use

- A call to an outside service is added.
- The breaker or the dial rules change.
- An outside call fails and its outcome must be classified.

---

## 2. THE BREAKER

`core/outbound` holds a circuit breaker for outside calls. It stops hammering an endpoint that recently failed. [SOURCE: app/backend/internal/core/outbound/outbound.go:21-31]

The defaults are 3 failures before the breaker opens, a 30 second cooldown, and at most 1024 tracked endpoints. [SOURCE: app/backend/internal/core/outbound/outbound.go:21-25]

`ErrSuppressed` means a recently failing endpoint is waiting before one recovery probe is admitted. It is a temporary unavailable result. The call is not retried by outbound. The caller decides what to do. [SOURCE: app/backend/internal/core/outbound/outbound.go:27-29]

---

## 3. CALL PATTERN

Every outside call follows the same pattern:

1. Call `outbound.Begin` with a `Target` that names the endpoint kind and identity. [SOURCE: app/backend/internal/mediaservers/service_stream.go:46-47]
2. If `Begin` returns `ErrSuppressed`, treat the endpoint as temporarily unavailable. [SOURCE: app/backend/internal/mediaservers/service_stream.go:48-51]
3. Defer `op.Finish(outcome)` so the breaker always hears the result. [SOURCE: app/backend/internal/mediaservers/service_stream.go:53-54]
4. Use `op.AttemptContext(ctx, timeout)` for the actual call. It carries the attempt deadline. [SOURCE: app/backend/internal/mediaservers/service_stream.go:55-56]

The update checker follows the same pattern with its own timeout. [SOURCE: app/backend/internal/updates/check.go:324-330]

---

## 4. OUTCOMES

A caller reports one of four outcomes through `Operation.Finish`:

- `Success`: the call worked.
- `TransientFailure`: the call failed in a way that may work later.
- `TerminalFailure`: the call failed in a way that will not work later.
- `Canceled`: the caller stopped the call.

Only the first `Finish` result changes the breaker. [SOURCE: app/backend/internal/core/outbound/outbound.go:33-41]

`HTTPOutcome` classifies a transport error, a body read error or a status code into an outcome. A canceled caller context gives `Canceled`. A transport error gives `TransientFailure`. Status 408, 429 and 5xx give `TransientFailure`. [SOURCE: app/backend/internal/core/outbound/outbound.go:158-170]

---

## 5. DIAL POLICIES

Three dial policies decide which addresses a call may reach:

- `MetadataIP` reports whether an address is a cloud metadata address. [SOURCE: app/backend/internal/core/outbound/dial.go:93-102]
- `NotMetadata` allows the local network, link-local IPv4 included, but never a cloud metadata address. It also refuses unspecified, multicast and broadcast addresses and ranges that can carry a metadata address inside. It is the policy for anything that may reach the local network. [SOURCE: app/backend/internal/core/outbound/dial.go:104-121]
- `PublicOnly` refuses addresses on this machine or a local network: loopback, private, link-local, CGNAT, unspecified, multicast, broadcast, reserved and 6to4 ranges, and cloud metadata addresses. The check runs on each address as it is dialled, after DNS and on every redirect. [SOURCE: app/backend/internal/core/outbound/dial.go:163-173]

Pick the policy that matches what the call may reach. A call to a public internet API uses `PublicOnly`. A call to a media server on the local network uses `NotMetadata`.

---

## 6. SOURCES

- [SOURCE: app/backend/internal/core/outbound/outbound.go:21-25]
- [SOURCE: app/backend/internal/core/outbound/outbound.go:27-29]
- [SOURCE: app/backend/internal/core/outbound/outbound.go:33-41]
- [SOURCE: app/backend/internal/core/outbound/outbound.go:158-170]
- [SOURCE: app/backend/internal/core/outbound/dial.go:93-102]
- [SOURCE: app/backend/internal/core/outbound/dial.go:104-121]
- [SOURCE: app/backend/internal/core/outbound/dial.go:163-173]
- [SOURCE: app/backend/internal/mediaservers/service_stream.go:46-56]
- [SOURCE: app/backend/internal/updates/check.go:324-330]
