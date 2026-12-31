---
title: "HolyArrs NAS VPN and Privacy"
description: "How the Proton VPN in gluetun is set up, how port forwarding reaches qBittorrent, how to swap the WireGuard key, the MTU fix, leak checks, and what HolyArrs itself can send to the internet."
trigger_phrases:
  - "is the vpn working"
  - "new proton vpn config"
  - "qbittorrent firewalled"
  - "holyarrs calling home"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# HolyArrs NAS VPN and Privacy

Nothing from the download client leaves from the home address.

---

## 1. OVERVIEW

### Purpose

Explains the VPN design and the procedures that touch it: key swap, port sync, leak checks.

### When to Use

Read before changing anything in gluetun's settings, and for any "firewalled", "no peers", "slow" or "leak" question.

---

## 2. HOW THE VPN IS BUILT

gluetun runs Proton VPN over WireGuard in userspace. On a kernel without a WireGuard module it logs "Kernel support does not exist", which is expected. Its settings in the compose file:

| Setting | Value | Why |
|---|---|---|
| `VPN_SERVICE_PROVIDER` / `VPN_TYPE` | `protonvpn` / `wireguard` | |
| `SERVER_COUNTRIES` | `<country>` | The key decides the account, gluetun picks the server |
| `PORT_FORWARD_ONLY` / `VPN_PORT_FORWARDING` | `on` / `on` | Only P2P servers that forward a port; without one qBittorrent is "firewalled" |
| `VPN_PORT_FORWARDING_UP_COMMAND` | wget to `127.0.0.1:8080/api/v2/app/setPreferences` | Puts the forwarded port into qBittorrent, binds it to the tunnel, turns UPnP and random port off |
| `FIREWALL_OUTBOUND_SUBNETS` | `192.168.1.0/24` | Lets HolyArrs reach Plex and qBittorrent on the LAN |
| `WIREGUARD_MTU` | `1320` | Try a lower MTU if HTTPS fails through the tunnel while pings work |
| Secret | `wireguard_private_key` file | The key is a Docker secret, never an environment variable |

Userspace WireGuard costs some speed. The limit is usually the CPU doing the encryption, not the VPN service. HolyArrs and qBittorrent sharing one tunnel costs nothing extra.

---

## 3. PORT FORWARDING AND "FIREWALLED"

Proton gives a new forwarded port on each connection. gluetun writes it to `/tmp/gluetun/forwarded_port` and its up-command sets it in qBittorrent. If qBittorrent starts before the tunnel is up, it misses the port and stays "firewalled" with 0 DHT nodes until it restarts. `vpn-check.sh` fixes that by itself (see [automation.md](./automation.md)). By hand:

```bash
ssh -t nas 'sudo /bin/sh /volume1/docker/vpn-check.sh; sudo tail -3 /volume1/docker/update.log'
```

A healthy result reads `ok: qBittorrent connected <dht>, port <port>, public IP is the VPN's`. That ok line appears only after the two public addresses were compared and differ. A run whose lookup came back empty logs a `no comparison` line instead. A line with "port unknown" means the port file was not there yet at that moment. The restart that follows still fixes it, so it is harmless.

---

## 4. SWAP THE WIREGUARD KEY

The current config is **<current config>**. The old one, **<old config>**, should be revoked in the Proton account. After the operator says it is done, delete `/volume1/docker/qbittorrent/secrets/wireguard_private_key.old-<config>`.

New key procedure:
1. The operator creates a WireGuard config in Proton (platform GNU/Linux, **NAT-PMP on**, a P2P server) and saves the `.conf` to your Downloads folder.
2. Move the key without displaying it. Keep the trailing `=`: an `awk -F' *= *'` split cuts it, and gluetun then refuses the key with "illegal base64". The upload needs no root and must print `key-ok`. The install needs root, so the operator runs it and types the DSM password; it cannot share the upload's command, because a piped command gets no terminal for the password prompt.
   ```bash
   sed -n 's/^PrivateKey *= *//p' ~/Downloads/<file>.conf | tr -d '\r\n' | ssh nas 'umask 077; cat > /tmp/k && [ $(wc -c < /tmp/k) -eq 44 ] && echo key-ok || { rm -f /tmp/k; echo key-bad; }'
   ssh -t nas 'sudo cp -p /volume1/docker/qbittorrent/secrets/wireguard_private_key /volume1/docker/qbittorrent/secrets/wireguard_private_key.old && sudo install -o root -g root -m 600 /tmp/k /volume1/docker/qbittorrent/secrets/wireguard_private_key; rm -f /tmp/k'
   ```
3. Recreate: `ssh -t nas 'cd /volume1/docker/qbittorrent && sudo /usr/local/bin/docker compose up -d --force-recreate'`. If compose reports "dependency failed", run `up -d` once more.
4. Run `vpn-check.sh`, then the health check. Delete the `.conf` from Downloads.

---

## 5. LEAK CHECKS

- Home IP versus VPN IP: compare `curl -s https://www.cloudflare.com/cdn-cgi/trace` on the NAS host with the same inside `qbittorrent`. They must differ.
- The ok line is logged only after two filled addresses were compared and differ. An empty lookup, on either side, is its own outcome: the script logs that nothing was compared, stops nothing and raises no alarm. A lookup comes back empty when the service rate-limits or blocks the request, so an empty answer proves nothing either way.
- `update.sh` and `vpn-check.sh` both stop qBittorrent if the two filled IPs are ever equal, and log `ALERT`. The health check fails its VPN line on a match and when qBittorrent gives no answer. It prints a `warn` line when only the lookup of the home IP is empty.
- HolyArrs shares the same network, so the check covers it too.
- Why `network_mode` and not a proxy: HolyArrs **ignores `HTTP_PROXY` on purpose** (its docs say so). Its in-app Proxy setting exists, but sharing gluetun's network is stronger.

---

## 6. WHAT HOLYARRS CAN SEND OUT

| Outbound call | What it is |
|---|---|
| "Count this install" (per-country counter) | A counter of installs. You can turn it off under This app, More options |
| Metadata server `api.holyarrs.com` (titles, posters, Explore rows) | Lookups for titles and artwork. "Your own keys" or "Off" are the stricter choices |
| Update check to updates.holyarrs.com (api.github.com as fallback) | Sends only `User-Agent: HolyArrs/<version>`, through the VPN |
| Trailer reader | Trailer lookups shown on the health page. You can turn trailers off |
| Sources | The searches themselves, through the VPN |
| Plugins | Extra integrations. They stay stopped unless you allow each one |

Every one of these leaves through the VPN, so none of them exposes the home address. What you turn on is your choice; record it in `local/site.md`.
