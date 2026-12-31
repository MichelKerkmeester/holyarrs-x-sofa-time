---
title: "Recipe: check private details before a push"
description: "How to run check-private.sh, what each rule means and how to repair a finding."
trigger_phrases:
  - "check-private recipe"
  - "private details check recipe"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Recipe: check private details before a push

Run `scripts/check-private.sh` before every push and before every posted text. The check reads commits, a history, staged changes or a text file. It prints the rule and the place of each finding, never the value.

---

## 1. OVERVIEW

### Purpose

This recipe explains how to run the private details check, what each rule finds and how to repair a finding, so no secret or private detail reaches a push or a post.

### When to Use

- Running the check before a push or a posted text
- Reading a `PRIVATE` or `STOP` line and deciding the repair
- Reviewing a false secret with the owner

---

## 2. HOW TO RUN IT

```sh
# every commit of ours, from the release tag to HEAD
bash sk-git--holyarrs/scripts/check-private.sh . --all

# one range of commits
bash sk-git--holyarrs/scripts/check-private.sh . --range 1.4.26..HEAD

# the staged changes
bash sk-git--holyarrs/scripts/check-private.sh . --staged

# one text file, for a post or a message
bash sk-git--holyarrs/scripts/check-private.sh . --text post.md

# also read an annotated tag message
bash sk-git--holyarrs/scripts/check-private.sh . --all --tag sofa-time-1.4.26-1

# print the fingerprint of each open secret, for the owner review
bash sk-git--holyarrs/scripts/check-private.sh . --all --fingerprints
```

Exit 0 prints `OK: check-private <n> commits, <m> files`. Exit 1 prints one `PRIVATE <rule> <commit>:<path>:<line>` per finding. Exit 2 prints `STOP: <reason>` when the check cannot run. When the reviewed list freed findings, the check also prints `REVIEWED <n> secret findings`, with nothing about their content. With `--fingerprints` each open `secret` finding prints one more line: `FINGERPRINT <sha256> <gitleaks rule> <commit>:<path>:<line>`. That line holds no value and changes no exit code. The check also prints `SKIPPED machine-name <kind> <reason>` when a machine source is missing or a value is skipped. That line names the kind and the reason, never the value, and changes no exit code. See the machine names below.

The check reads whole lines, tabs included. It reads every commit of the set, and a merge against every parent. File names go through the same content rules as file contents, also for renamed files. The path rules ignore letter case. `--text` runs `gitleaks` on the text as well. Every git call names the flags that keep machine settings out of the output, and the same settings reach the git that `gitleaks` starts.

---

## 3. THE WORD LIST

The word list stands outside every repository. The owner writes it. It holds names of people, host names, share names and titles of the own history. One word or phrase per line. Matching ignores letter case.

The default path is `~/.config/holyarrs-git/private-words.txt`. The environment variable `HOLYARRS_PRIVATE_WORDS` points at another file.

```sh
mkdir -p ~/.config/holyarrs-git
printf 'name-of-a-person\nname-of-a-host\n' > ~/.config/holyarrs-git/private-words.txt
```

An AI never writes real names into a repository. The owner writes the list by hand.

---

## 4. THE MACHINE NAMES

At each run the check reads names of the machine into its own temp folder, and nowhere else. It reads the computer name and the local host name with `scutil` on macOS and with `hostname` elsewhere. It reads the login name with `id -un`. It reads the known wifi names with `networksetup -listpreferredwirelessnetworks` for each wifi device on macOS, and with `nmcli` on Linux when it exists. It reads each `HostName` and `User` value of `~/.ssh/config` that is no public host.

A value found in added lines, file names, messages or the branch name is a finding `PRIVATE machine-name <place>`. The match ignores letter case and counts only a whole word. A letter or digit directly before or after the match means the name stands inside another word and does not count. Author, committer and tag records are not scanned.

No output holds a value, not in a finding, not in a `SKIPPED` line, not in a stop reason. An AI keeps it that way: it does not open the word list, does not print the line of a finding and does not repeat the value in the chat. The report replaces every value in a place with a fixed marker.

False alarms are avoided by rule, not by a list of names. A value shorter than five characters is skipped with the reason `too short`. A value that is only a common word of the fixed short list in the script is skipped with the reason `common word`. That list holds words such as admin, root, user, home, wifi, guest, localhost and macbook, and only the owner grows it. A value that stands as one word in the word list of the system, `/usr/share/dict/words`, is skipped with the reason `dictionary word`. A machine without that list skips nothing here. The login name is skipped with the reason `origin owner` when it equals the owner part of the address of `origin`, without regard to case.

A source that does not exist or answers nothing is no error. The check prints `SKIPPED machine-name <kind> not available`. A source that fails stops the check with exit 2, so a broken source never passes silently. An ssh value with a wildcard is a pattern and is skipped with the reason `pattern`. A public host such as github.com is skipped with the reason `public host`.

An entry of `private-allow.tsv` never frees this rule.

---

## 5. WHAT EACH RULE MEANS

| Rule | Finds | How to repair |
|------|-------|---------------|
| `secret` | What `gitleaks` reports | Remove the key from the file and from the history. A made-up value that only looks real gets a reviewed entry, see the reviewed secrets list below |
| `home-path` | A macOS, Linux or Windows home folder path, or a numbered volume mount. A folder named home inside a relative path does not count | Replace the path with a relative path |
| `private-address` | `10.x`, `172.16.x` to `172.31.x`, `192.168.x`, `100.64.x` to `100.127.x`, IPv6 that starts with `fd` | Replace the address with a made-up one |
| `private-host` | Names that end in `.local`, `.lan`, `.home.arpa` or `.ts.net` | Replace the host name with a made-up one |
| `email` | A mail address other than a GitHub noreply address, `@example.com`, `@example.org`, `@example.net` or the public addresses of HolyArrs | Replace the address with a noreply or example address |
| `identity` | Author or committer address that is not a GitHub noreply address | Set `user.email` to the noreply address and recommit |
| `private-word` | A word of the list | Remove the word or add it to the allow list |
| `machine-name` | A name of the machine that the check reads at each run, see the machine names above | Remove the name from the file and from the history. The allow list never frees this rule. If the value is an everyday word, only the fixed common-word list in the script can skip it, and only the owner grows that list |
| `forbidden-path` | `local/`, `specs/z_personal/`, `ref/`, `.skilled/`, pictures under `specs/context/library/`, `specs/context/holyarrs/` and `specs/context/library/other-apps/`, `specs/**/context/inspiration/`, `.env`, `*.db`, `*.pem`, `*.key`, `*.out`, `*.log`. Letter case is ignored. Pictures under `specs/context/holyarrs/concept/` are allowed, see the picture rule | Remove the file from the repository |
| `picture` | A new picture outside `design-system/`, `app/`, `docs/`, `.github/` and the allowed picture paths in `assets/allowed-pictures.txt` | Move the picture into an allowed folder or remove it |

A line that a later commit removes still counts. The check reads every commit of the set, not only the last state.

---

## 6. THE ALLOW LIST

`assets/private-allow.tsv` holds entries that free one rule, one path and one exact text. The format is four columns separated by tabs: rule, path, exact text, reason.

```
private-address\tdocs/example.md\tthe server sits at 10\x2e20.30.40 at home\tmade-up example in the docs
```

The list is checked like every other file, so an entry with the plain text would be a finding in the list itself. Write one character of the part that matches as `\xNN`, its number in hexadecimal: `\x2e` for a dot, `\x2f` for a slash, `\x40` for an at sign, `\x5c` for a backslash. A tab is always `\x09`, because the columns are separated by tabs. The check turns every `\xNN` back before it compares.

The third column may also hold `sha256:` and the fingerprint of the exact line. Use that when an old commit holds a line that says something about a home. The list then frees the line without repeating it. Make the fingerprint with `printf '%s' "$line" | shasum -a 256` and write it in groups of eight digits with a colon between them, because one long run looks like a key. It frees that one line at that one path, and a changed line is a finding again. It does not work for the `email` rule.

An entry never frees `secret` or `private-word`. The list is public, so it holds no real value. Look at each finding on the machine first. Only a value that is made up, or that says nothing about a person or a home, gets an entry. A real one is removed from the file and from the history.

---

## 7. THE REVIEWED SECRETS LIST

`assets/reviewed-secrets.tsv` holds the false secrets the owner has reviewed. A `secret` finding is freed only by an entry of this list. The allow list never frees a secret, and neither does a `gitleaks:allow` comment. The git modes scan a mirror clone in a temp folder. The clone holds every ref under the same name and has no working tree, so a `.gitleaksignore` or a `.gitleaks.toml` at the root of the scanned repository cannot reach `gitleaks` and cannot hide a secret. The scanned repository is never written to. `--text` passes the file itself to `gitleaks dir`, and a config or ignore file next to that file does not reach `gitleaks` either, on the gitleaks version this skill was built with.

How to review a finding:

1. Run the check with `--fingerprints`. Each open `secret` finding prints a `FINGERPRINT` line with its sha256, its gitleaks rule and its place.
2. Look at the finding on the machine. Open the file at the commit and the line that the place names. Decide whether the value is made up, or says nothing about a person or a home.
3. A real value is removed from the file and from the history. It never gets an entry.
4. Only the owner says yes to an entry. Write one line in `assets/reviewed-secrets.tsv` for each finding the owner said yes to. An AI never writes an entry on its own.

The format is five columns separated by tabs: fingerprint, gitleaks rule, path, date, reason. The date is the day of the yes as `YYYY-MM-DD`. The reason says why the value is false. The columns look like this, with a tab between each pair:

```
<sha256>\t<gitleaks rule>\t<path>\t2026-01-31\tmade-up example key in the docs
```

The fingerprint is the SHA-256 in lower case hex over four parts: the gitleaks rule, a newline, the path, a newline and the full text of the line without its line end. A finding over several lines takes all lines from StartLine to EndLine, joined by newlines. The text comes from the commit for `--range` and `--all`, from the index for `--staged` and from the file for `--text`. The check computes the fingerprint itself. Copy the sha256 from the `FINGERPRINT` line. Do not compute it by hand.

An entry frees a finding only when the fingerprint, the rule and the path of that finding all equal the entry. The same line in another file, under another rule or with another text stays a finding. When the text of a finding cannot be read, the finding stays.

A malformed entry stops the check with exit 2 and `STOP:` with the line number, never with the text of the line. A wrong number of fields, a fingerprint that is not 64 hex characters, no valid date and an empty reason all stop the check. A missing or unreadable list stops the check too. The file ships with comment lines only. No entry stands in it until the owner says yes.

---

## 8. THE LIST FILES

Five files in `assets/` steer the check. All of them are public and hold no real value.

- `private-patterns.tsv` holds the content patterns, one rule and one pattern per line.
- `forbidden-paths.txt` holds the path patterns that never go public.
- `private-allow.tsv` holds the allow entries.
- `allowed-pictures.txt` holds the picture paths that are allowed even under a forbidden folder. Pictures of the own concept under `specs/context/holyarrs/concept/` are allowed there, also in subfolders. Other pictures under `specs/context/holyarrs/` stay forbidden.
- `reviewed-secrets.tsv` holds the reviewed false secrets, one entry per line. It ships with comment lines only, until the owner says yes to an entry.

The patterns use no interval expressions with braces. They read the same in every awk.

---

## 9. WHEN THE CHECK STOPS

Exit 2 with `STOP:` means the check cannot run. The reasons are: no `gitleaks`, no `shasum` and no `sha256sum`, no word list, an empty word list, a bad range, a range that holds no commit, no release tag below the revision for `--all`, a tag name that does not exist, a missing list file, a machine name source that fails, a malformed entry in `reviewed-secrets.tsv`, a git, awk, sort, grep or hash call that fails, or a `gitleaks` run that fails. `gitleaks` exits with its own code for a leak. Every other non-zero code stops the check, and so does a missing or unreadable report. A `gitleaks:allow` comment in a file does not free a finding. The check never passes when it cannot run.
