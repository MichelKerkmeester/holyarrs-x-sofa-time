---
title: "Online service for public profiles: research and plan"
description: "Five ways to let people on other servers see a profile or list, with costs, duties and risks, one recommendation and a phase plan. Nothing is built and nothing is online."
---

# Online service for public profiles

Written on 2026-12-30. Nothing was put online. No account was made. This answers shared decision 105. The four phases of topic 015 stay blocked until the owner chooses.

**(guess)** marks an estimate or a reading that was not checked. Prices are in euro and without VAT, unless a dollar is named. The legal parts are a reading by a researcher, not legal advice.

## 1. Recommendation

**Run no service. Share signed files.** A person previews one list, gets a signed file and sends it to a friend. The friend's server opens it, shows what it holds and saves a copy. A share image covers people without HolyArrs.

- **First small version:** one list as a signed file, plus open and save a copy. No network call, no host, no account.
- **First year cost:** 0 euro in money. Building it is about half of the hosted plan **(guess)**.
- **Later, only when friends use it:** a person puts the file at an address that they control, and others follow that address. The file format stays the same.
- **What is given up:** finding strangers. "Find people" keeps working for people on one server.
- **For a very close friend today:** an account on your server through a shared private network needs no new code (section 4, way 4).

## 2. One fact that decides most of it

The fork is private. Nothing is pushed or published (`specs/README.md`, section 4). A server without the fork has none of these screens. So "people on other servers" means the few households that get a copy of the fork.

The columns for 1,000 and 50,000 profiles therefore describe a different project: a public release with strangers. They are shown because the work order asks for them.

Two things follow from giving the fork to others:

- HolyArrs is under AGPL-3.0 (`LICENSE`). Section 13 asks that users of a changed version over a network are offered its source. Plan for that before a friend gets the fork.
- Their servers cannot be trusted to honour a delete. Somebody can always keep a copy. The concept text says this too (feature 10, "What privacy settings can't solve").

## 3. What the home server must keep in every way

These come from the specs and hold for all five ways.

- Private is the default. Preview comes before anything leaves. Kids are refused. The owner can switch it off.
- A list leaves only when the lists part and that list are open to everyone (decision 17).
- Never sent: library, downloads, requests, server address, email, sign-in name.
- Dates are days, a day late. Imported history never shows as new.
- The docs of HolyArrs promise that library, files, users and keys never leave the server (`docs/help/faq.md:52`, `docs/library/metadata.md:112`).

## 4. The five ways

Assumptions for all sizes **(guess)**: one profile is 50 KB without pictures. A person publishes 4 times a month. A profile is read 100 times a month. At 50,000 profiles that is 2.5 GB stored, 5 million reads and about 250 GB sent out each month.

### Way 1: a small server that the owner runs

A rented virtual server with a small program and SQLite. The home server only calls out.

| Point | Answer |
|---|---|
| Must be run | Server, TLS, domain, backups, updates, report mail, a remove tool |
| Cost per month at 10 | About 8: server 5.99, backup about 1.10, domain about 1 **(guess for domain)** |
| At 1,000 | About 8 |
| At 50,000 | 25 to 60 **(guess)**: larger server, backup storage, mail |
| Work per month at 10, 1,000, 50,000 | 2 h, 4 h, 20 to 40 h **(guess)** |
| Abuse | Owner handles every report. Open sign-up invites spam and false names. Invite codes limit this |
| Privacy law | Owner is controller. Host company is processor and needs a contract (GDPR art. 28) |
| Home servers | No open port. New risk: data from the service enters the home server and must be checked |
| When it stops | All profiles and finding stop. Data must be deleted and people told. Copies on other servers stay until they expire |
| Phases kept | Nearly all: about 90 percent **(guess)**. Add expiry, invites, reports and the service itself, which no phase plans |

On 2026-12-30 the two cheap server types of this price were listed as unavailable. Another EU host lists a small server at 6.49 since March 2026.

### Way 2: a serverless platform in the EU

Containers or functions with a hosted database, in an EU region, from a European company.

| Point | Answer |
|---|---|
| Must be run | Code and database settings, keys, spending alarm, report mail |
| Cost per month at 10 | 0 to 2 **(guess)**, while the database can sleep |
| At 1,000 | 2 to 100 **(guess)**: compute is 0.13572 per vCPU hour. A database that never sleeps is about 99 at one vCPU |
| At 50,000 | 50 to 200 **(guess)** |
| Work per month at 10, 1,000, 50,000 | 1 h, 2 h, 15 to 30 h **(guess)** |
| Abuse | Same as way 1 |
| Privacy law | Same as way 1. The provider is processor |
| Home servers | Same as way 1 |
| When it stops | Same as way 1. Moving away costs rework |
| Phases kept | About 90 percent **(guess)**. The service is written for one platform |

A large US platform would be cheaper (a free tier, or 5 dollar a month minimum, with an EU setting for the database). That setting only fixes where the database is stored. Requests can still be handled elsewhere. It is a US company, so transfer rules need a look.

### Way 3: signed files on a static host

The home server makes a file and signs it. The reader checks the signature. No program on the host decides anything.

| Form | Who hosts | Finding people |
|---|---|---|
| 3a. File by hand | Nobody. Sent in a chat or mail | No |
| 3b. Own address per household | Each household, on a static host or bucket that it chooses | No, addresses are given by hand |
| 3c. One shared bucket | The owner, plus a tiny program that accepts signed uploads | Small index file only |

| Point | Answer |
|---|---|
| Must be run | 3a nothing. 3b each household runs its host. 3c the owner runs bucket, upload check, index and report mail |
| Cost per month at 10 | 3a 0. 3b 0 for the owner, 0 to about 1 per household. 3c about 2 to 8 **(guess)** |
| At 1,000 | 3a and 3b: 0 for the owner. 3c about 2 to 10 **(guess)** |
| At 50,000 | 3a and 3b: 0 for the owner. 3c 10 to 30 **(guess)**. An index of everybody is too large to fetch, so finding breaks |
| Work per month | 3a and 3b: about 0.5 h of help for friends **(guess)**. 3c: like way 1 |
| Abuse | 3a and 3b: a reader only gets what they asked for. Removing the address removes it. 3c: owner moderates |
| Privacy law | 3a: a private exchange between friends. 3b: each person publishes their own data. 3c: owner is controller |
| Home servers | 3a: the only risk is a bad file, so parse strictly. 3b: the server fetches a typed address, so private addresses must be refused |
| When it stops | 3a: nothing to stop. 3b: one household's files go away. 3c: files remain readable until removed |
| Phases kept | About 50 percent for 3a, 65 for 3b, 75 for 3c **(guess)** |

Known limits:

- A signature shows that two files come from the same key. It does not show who that is.
- A file that was sent cannot be taken back. An honest server ignores a file after its end date.
- The concept rule "Switching off deletes the public copy" holds in 3b only when HolyArrs can delete at that host. In 3a it cannot hold.

### Way 4: a direct link between servers

**4a. Federation.** Servers talk to each other, as social networks with many servers do.

**4b. A shared private network.** A friend reaches your server over Tailscale and gets an account there.

| Point | 4a. Federation | 4b. Private network and account |
|---|---|---|
| Must be run | Every household needs a public address with TLS, a queue, block lists | The network app on both sides |
| Cost per month, 10 | 0 for the owner. About 1 per household for a domain **(guess)** | 0 on the free personal plan, meant for non-commercial use |
| 1,000 and 50,000 | 0 central, same per household. Spam control becomes hard | Does not apply. This is for a few friends |
| Work per month | 1 to 2 h per household, plus a large build **(guess)** | About 0.5 h **(guess)** |
| Abuse | Each server owner moderates for their household | The host removes the account |
| Privacy law | Every server owner who publishes is likely a controller **(guess)**. A delete is only a request to the other side | Private use. Least duties **(guess)** |
| Home servers | Highest risk. A port must open to the internet. Today the public door only lets in AI sign-in (`accounts/funnel.go`) | No public port. The friend can see all that their account allows |
| When it stops | Servers that are off drop out. Old copies stay | The friend loses access. No copy is left behind |
| Phases kept | About 30 percent **(guess)**. Conflicts with "it never has to be reachable from outside" | Hosted phases are not needed. The same-server phases do the work |

A public tunnel service from a US company may also limit media traffic in its terms. Sources disagree, so this was not settled.

### Way 5: nothing beyond a link or image to share

| Point | Answer |
|---|---|
| Must be run | Nothing |
| Cost | 0 at every size |
| Work per month | 0 |
| Abuse | None for the owner |
| Privacy law | The person shares their own image. No service role **(guess)** |
| Home servers | No change |
| When it stops | Nothing happens |
| Phases kept | About 20 percent: the local list page, the copy route and the preview shell for this server **(guess)** |

A link to your own server only works for people who can reach it. So in practice this is the image.

### Side by side

| | 1 Server | 2 Serverless | 3a/3b Files | 4a Federation | 5 Image |
|---|---|---|---|---|---|
| Owner's money per month, small | about 8 | 0 to 100 | 0 | 0 | 0 |
| Owner is controller | Yes | Yes | No **(guess)** | For own server | No |
| Delete reaches the copy | Yes | Yes | 3b only | Asked, not sure | No |
| Finds strangers | Yes | Yes | No | Partly | No |
| Friend can save a copy in the app | Yes | Yes | Yes | Yes | No |
| Opens a home port | No | No | No | Yes | No |

## 5. What the law asks

This matters for ways 1, 2 and 3c. Where the owner is in the EU or serves people there, these apply **(guess for the whole reading)**.

| Topic | Duty |
|---|---|
| Who is controller | The one who runs the service decides why and how. Publishing to anybody on the internet falls outside the household exemption (C-101/01, 2003). A platform can be joint controller for what its users publish (C-492/23, 2025) |
| Basis and notice | A privacy text, a lawful basis, a record of processing (art. 6, 13, 30) |
| Export | A person can get their data in a common format (art. 15 and 20). A download of the own files is enough |
| Deletion | Delete on request and without delay (art. 17), also from backups within a stated time |
| Leak | Tell the authority within 72 hours when needed (art. 33) |
| Children | The Netherlands keeps 16 as the age for own consent (art. 8). Refuse under 16 by the terms. The service cannot check a Kid flag. It trusts the home server |
| Impact study | Likely needed at large scale (art. 35) |
| Digital Services Act | A hosting service needs a contact point, clear terms, a way to report, and reasons when it removes (art. 11, 12, 14, 16, 17), and must report threats to life (art. 18). Small firms are excused from yearly reports and platform rules (art. 15(2), 19). Whether a free hobby service is covered at all is not settled |

A proposal to change the GDPR was still not law in early December 2026.

**Pictures and free text raise the risk most.** Feature 10 sends a name, picture and bio. A service that stores pictures can be given illegal ones. For a first service: no uploaded pictures and no bio.

**Film data.** The specs leave names and posters empty for titles outside the library. Send title keys only. A public web page with names and posters would fall under the TMDB terms: non-commercial, logo and notice, no cache longer than 6 months. So this plan has no public web page.

## 6. Gaps found in the blocked specs

Fix these in any way that has a host.

1. **No end date.** Phase 010 deletes only when the home server asks. A home server that dies leaves its copy online for ever. Give every copy an end date. Renewing it sends something without a press, so the owner must allow that (decision 84).
2. **Find people does not grow.** Phase 013 reads a public directory and compares on the home server. At 50,000 profiles that could be 100 MB per search **(guess)**.
3. **The service is not planned.** All four phases build only the home side. Ways 1, 2 and 3c need the service, its report tools and its tests as extra phases.
4. **Who may register.** The specs give the service a token per install. They do not say who may get one. Without invite codes anybody can.

## 7. Phase plan for the recommendation

Parent level only. All table and route forms are proposals until a phase spec owns them.

### What changes in topic 015

| Blocked phase | What happens |
|---|---|
| 010 hosted copy and outbox | Local list reads stay as planned. The outbound client, outbox, token and `HOLYARRS_PROFILES_URL` are not built. Replaced by S1 |
| 011 public lists screen | List page and copy route stay. Publish and delete buttons become "Share as file" (S3) |
| 012 profile preview | The preview and its hash stay. The hidden title and day rules stay. Lists only in the first version |
| 013 public profile and find | This server only. No directory read. Reading by address comes in S4 |

Shared decisions 19 and 60 name a hosted service and its messages. They need a new owner entry before S1.

### Phases

| Phase | Goal | Depends on |
|---|---|---|
| S1 signed share file | A person previews one list and gets a signed file of exactly that | 015/002, 015/006, lists of feature 4 |
| S2 open a received file | A person sees what a file holds, what is on this server, and saves a copy | S1, the copy logic of 011 |
| S3 share screens | Share and open on desktop and phone, light, dark, right to left | S1, S2 |
| S4 follow an address (gate: owner says yes after real use) | A household publishes to its own host. Others follow the address and see updates | S3 |
| S5 shared index (gate: a public release is chosen) | Finding people. Needs a service, so section 5 applies. Plan again then | S4 |

### File form

One JSON envelope: `{"format":"holyarrs-share","version":1,"key":"<public key>","payload":"<base64>","signature":"<base64>"}`. The signature is Ed25519 over the payload bytes. This avoids rules about field order.

The payload: `{"scope":"list","handle":"nightowl","seq":3,"made_on":"2027-01-10","expires_on":"2027-07-10","list":{"name":"Westerns","items":[{"kind":"movie","tmdb_id":"550","ref":"","position":1}]}}`.

No names of titles, no posters, no scores, no plays, no pictures. Each person has an own key, so two people of one household cannot be linked by it. An item enters only a day after it was added.

### Data model

All in `migrations/fork/`, with rows cleared in `accounts/store_delete_person.go`.

| Table | Columns | Phase |
|---|---|---|
| `share_keys` | `user_id` primary key, `public_key`, `created_at`. The private key stands in the vault | S1 |
| `shares` | `user_id`, `list_id`, `seq`, `content_hash`, `made_at`, `expires_on`. One row per person and list | S1 |
| `received_shares` | `user_id`, `public_key`, `handle`, `seq`, `saved_list_id`, `opened_at` | S2 |
| `followed_addresses` | `id`, `user_id`, `url`, `public_key`, `seq`, `snapshot`, `checked_at`, `failed_at` | S4 |

A received snapshot never goes into `public_copy`.

### API form

Routes go in `core/parts/table_fork.go`, with a permission, a scope, a Kid rule, a line in `route-groups.txt`, `openapi.json` and the closed plugin list.

| Route | Body and answer |
|---|---|
| `POST /api/v1/my/shares/preview` | `{"list_id":7}` gives 200 with the payload as readable fields, `stays_home`, `never_sent`, `preview_hash` |
| `POST /api/v1/my/shares` | `{"list_id":7,"preview_hash":"<hex>"}` gives 201 with the file. 409 `preview_required` or `preview_stale` |
| `POST /api/v1/shared-files/read` | The file, at most 64 KB, gives 200 with handle, key mark, dates, `expired`, items with `on_server`. Writes nothing |
| `POST /api/v1/my/shares/open` | The file gives 201 `{"list_id":12,"name":"Westerns"}` |
| `POST /api/v1/my/followed-addresses` (S4) | `{"url":"https://..."}` gives 201 with the same fields as read, plus `id` and `state` |
| `DELETE /api/v1/my/followed-addresses/{id}` (S4) | 204 |

A broken signature, an unknown version or an unknown field gives 400. A Kid gets 403. Owner switch off gives 404 `feature_off`.

S4 fetch rules: HTTPS only, public addresses only (the policy dialer in `core/outbound/dial.go` is a start, to be checked in the phase), 64 KB limit, no redirect to a private address, at most once a day, nothing about the reader in the request. A lower `seq` than seen is refused. A changed key asks the person again. How S4 writes to the household's host, and deletes there, is open until that phase.

### Tests

| Test | Proves |
|---|---|
| `TestShareNeedsCurrentPreview` | No file without a matching preview |
| `TestShareMatchesPreview` | The file holds exactly what was shown |
| `TestShareNeverSentFields` | No sign-in name, email, server address, library or download field |
| `TestShareOnlyEveryoneList` | A narrower list or lists part gives no file |
| `TestShareLeavesOutHiddenAndNewItems` | Hidden titles and items of the last day stay home |
| `TestShareMakesNoOutboundCall` | S1 to S3 use no network |
| `TestOpenRefusesBadSignature` | A changed byte is refused and nothing is written |
| `TestOpenRefusesLargeAndUnknown` | Size, version and field limits hold |
| `TestOpenExpiredShowsNotice` | An old file is marked and not saved |
| `TestKidCannotShareOrOpen` | Kid rule and owner switch |
| `TestDeletePersonClearsShares` | Keys and rows go with the person |
| `TestFollowRefusesPrivateAddress`, `TestFollowRefusesOlderSeq` | S4 safety |
| Browser: preview, download, open, save a copy | The screens work end to end |

### Screen words

The share sheet must say: "Anyone who gets this file can read it and keep it. You cannot take it back."

## 8. Cost of the first year

| Choice | Money | Note |
|---|---|---|
| Recommended (S1 to S3) | 0 | No host, no domain |
| With S4 | 0 for the owner. 0 to about 12 per household **(guess)** | Own host or bucket |
| Way 1 instead | About 100 plus VAT **(guess)** | Plus 24 to 50 hours of upkeep **(guess)** |

## 9. Decisions only the owner can take

1. Choose a way. Recommended: signed files.
2. Does the fork go to other households at all? If so, how is its source given under the AGPL?
3. May a sent file break the rule "Switching off deletes the public copy"? The screen words above say so to the person.
4. Are lists enough for the first version? Favourites, watched and scores would follow later.
5. May the file carry a name or a picture, or only the made-up handle? Recommended: only the handle.
6. Is finding strangers a wish? If yes, is the owner willing to be controller, to answer reports, and to pay about 100 a year?
7. If a host is ever used: may the home server renew a copy without a press (decision 84)?
8. May blocked phases 010 to 013 be rewritten as S1 to S4?

## 10. Sources

All web pages were read on 2026-12-30. The date given is the date of the source where it has one. "Search result" means the page itself was not opened, or it refused the read.

| Fact | Source | Date |
|---|---|---|
| Small server 5.99, unavailable, backup from 1.098, 20 TB traffic | https://www.hetzner.com/cloud/cost-optimized | not dated |
| Object storage 6.49 with 1 TB stored and 1 TB sent | https://www.hetzner.com/storage/object-storage/ | not dated |
| Other EU small server 6.49 (third-party tracker, search result) | https://www.vpsbenchmarks.com/hosters/ovhcloud/plans/vps-1 | price change of 2026-03-05 |
| Serverless database 0.13572 per vCPU hour (search result) | https://www.scaleway.com/en/pricing/managed-databases-pricing/ | not dated |
| Container free tier (search result) | https://www.scaleway.com/en/serverless-containers/ | not dated |
| US platform plans and database limits | https://developers.cloudflare.com/workers/platform/pricing/ | not dated |
| EU setting of that database | https://developers.cloudflare.com/d1/configuration/data-location/ | not dated |
| Bucket storage 0.01 dollar per GB, 1 dollar minimum | https://bunny.net/pricing/storage/ | not dated |
| Public tunnel: beta, ports, limits | https://tailscale.com/kb/1223/funnel | 2026-01-20 |
| Machine sharing on all plans | https://tailscale.com/kb/1084/sharing | 2026-01-05 |
| Free plan is for non-commercial use (third party, search result) | https://www.ssdnodes.com/learn/is-tailscale-free-plan-limits | 2026 |
| GDPR text (not opened today) | https://eur-lex.europa.eu/eli/reg/2016/679/oj | 2016-04-27 |
| Publishing online and the household exemption, C-101/01 (search result) | https://curia.europa.eu/en/actu/communiques/cp03/aff/cp0396en.htm | 2003-11-06 |
| Platform as controller, C-492/23 (commentary, search result) | https://www.ipcuria.eu/case?reference=C-492%2F23 | 2025-12-02 |
| Age 16 in the Netherlands (search result) | https://zoek.officielebekendmakingen.nl/dossier/kst-32761-132.pdf | not checked |
| GDPR change still a proposal (search result) | https://grc.radiatus.com/blog/gdpr-digital-omnibus-changes | 2026-12 |
| Digital Services Act (text did not load) | https://eur-lex.europa.eu/eli/reg/2022/2065/oj | 2022-10-19 |
| Small firm excuse for yearly reports | https://www.springlex.eu/en/packages/dsa/dsa-regulation/article-15/ | not dated |
| TMDB terms | https://www.themoviedb.org/api-terms-of-use | updated 2023-10-20 |

The article numbers of the GDPR and of the Act come from general knowledge, except art. 15(2) of the Act. Check them before any service starts. Domain prices were not confirmed by a source.
