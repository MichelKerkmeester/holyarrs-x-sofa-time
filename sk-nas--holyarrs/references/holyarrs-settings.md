---
title: "HolyArrs Settings"
description: "The HolyArrs settings pages, example values and their reasons, accounts and sign-in, and the settings to consider leaving off."
trigger_phrases:
  - "holyarrs settings"
  - "change holyarrs setting"
  - "how does holyarrs download"
  - "holyarrs delete from nas"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# HolyArrs Settings

HolyArrs keeps its settings in its database, so change them in the UI (through a browser that is signed in to HolyArrs, see [access.md](./access.md)) and read each one back after a reload. The values below are examples; your own belong in `local/site.md`.

---

## 1. OVERVIEW

### Purpose

Records what was chosen, so a session neither undoes a decision nor re-asks a settled question.

### When to Use

Read before changing any HolyArrs setting, and to answer "how does deleting, downloading or requesting work".

---

## 2. SETTINGS PAGES

All under `http://192.168.1.10:6262`. `/settings` lists the groups: Library, Downloads, People, Linked apps, Server.

| Page | Path |
|---|---|
| Library folders | `/settings/library-folders` |
| Naming | `/settings/naming` |
| Movies and TV defaults | `/settings/title-defaults` |
| Downloaders | `/settings/downloaders` |
| Sources | `/settings/sources` |
| Quality (Pick rules) | `/settings/pick-rules` |
| Schedules | `/settings/schedules` |
| Requests | `/settings/requests` |
| Users, Sign-in | `/settings/users`, `/settings/sign-in` |
| Your account | `/settings/account` |
| Media servers | `/settings/media-servers` |
| Metadata | `/settings/tmdb` |
| Health checks | `/settings/health` |
| Backups, Logs | `/settings/backups`, `/settings/logs` |
| This app | `/settings/this-app` ("Count this install" is under More options) |

---

## 3. EXAMPLE SETTINGS

| Area | Setting | Example value | Why |
|---|---|---|---|
| Library folders | Movies, Series | `/data/Movies`, `/data/Series` | HolyArrs sees the media folder as `/data` |
| Library folders | Bring subtitle files along | On (srt) | Convenience |
| Naming | Rename files when imported | On | Tidy names for Plex |
| Movies and TV defaults | Search when added | On | A new title downloads at once |
| Movies and TV defaults | Seasons for new shows | All seasons | Your choice: all seasons or the latest only |
| Quality | Pick rules | Standard (1080p). 4K per title through More actions, Settings | Space on your disks |
| Downloaders | qBittorrent | `192.168.1.10:8080`, priority 1, category `holyarrs`, "may reach the local network" | |
| Downloaders | Remove after seeding, Also delete its files | On, goals empty (stop at once) | With qBittorrent's max seeding time 0, nothing seeds after download |
| Sources | Your sources | Built-in, Working | No Jackett or Prowlarr needed. Usenet (SABnzbd) is an option |
| Requests | Request from Plex watchlists | On | Add in your Plex app, HolyArrs fetches it |
| Schedules | Search for missing | Off | Old missing episodes are not searched. Your choice |
| Media servers | Plex | `http://192.168.1.10:32400`, `/data` = the media folder there | HolyArrs tells Plex after imports, renames and deletes |
| Health checks | Free-space warning | Your threshold per Library folder disk | Warn before the disk fills |
| Health checks | Check for a newer HolyArrs | On, daily | Only checks, never installs |
| Backups | Schedule | Balanced (daily, keep 7 daily and 4 weekly) plus one before each update | |
| Metadata | Where details come from | HolyArrs server | See [vpn-and-privacy.md](./vpn-and-privacy.md) §6 |
| This app | Count this install | Off | Privacy |
| Alerts | Destination | None | Your choice of channel |

---

## 4. ACCOUNTS AND SIGN-IN

- Owner: you, who signs in with **Continue with Plex** or the local owner account. Passwords are in your password manager.
- Two-factor on the local account: check `/settings/sign-in` to see whether it is on.
- New in 1.3.0: "Forgot password?" writes a one-time code to the container log (`docker logs holyarrs`).

---

## 5. HOW THE EVERYDAY ACTIONS BEHAVE

- **Download:** search a title in HolyArrs and press Add, or add it to the Plex watchlist. The full flow is in [system-map.md](./system-map.md) §7.
- **Delete:** deleting a title in HolyArrs with its files removes them from the NAS for good. The mirror does not keep a copy, and they show in Recently deleted only as a record. Plex drops the title on its next scan.
- **Old missing episode:** open the show, find the episode, search it by hand.
- **4K for one title:** title page, More actions, Settings, quality set 4K.
- **New Library folder:** create it under `/volume1/media` in File Station, add `/data/<name>` in Library folders, and add the same folder to Plex.
