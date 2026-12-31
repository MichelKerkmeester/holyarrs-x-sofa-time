# 010/003 guided preview shell

The page is /settings/import-history in the Profile group of Settings. The menu entry reads Bring in your history.

## What the person can do

- source: pick Simkl or Trakt in one radio group, then Continue with {source}. Simkl shows Recommended and Signed in as demo.member. The header art is real posters.
- nokey: Trakt has no owner app key, so its card is disabled with the owner setup line. Simkl stays usable.
- off: watch history is off, so both cards and Continue are disabled and a warning names Settings › Media Servers. It links only for a person who may change settings.
- signin: the sheet shows the code, the link, Waiting for Simkl, Copy code and Open Simkl. expired: the code ran out, and Get a new code starts over.
- switch-failed: the sign-in worked but the history switch did not turn on. Try again keeps the person on step 1.
- preview: step 2 lists the counts per part with Library matches. Episodes 1,204 with 809 on the server, movies 186 with 184, Watchlist 20 with 13, ratings 142 with 140, lists 3 with 3. preview-loading shows skeletons, preview-error shows LoadError with Try again.
- blocked: a Kid, a restricted account and a plugin look the same, so one state covers all three. One not-allowed card, no sign-in controls.

## Parts
Real parts: the settings layout, TopBar crumbs, Sheet, Button, Icon, Skeleton, LoadError, SettingsCard, the settings menu.
New parts: lib/historyimport/ (SourcePick.svelte, SignInStep.svelte, PreviewSummary.svelte, historyimport.ts), the page +page.svelte, historyimport.json, one settings.ts entry.

## Choices the spec leaves open
- The crumb uses setTopCrumbs, not registerPageTopbar. That marks a page-owned topbar. setTopCrumbs draws the same Profile › Bring in your history crumb the spec asks for.
- The Trakt line "Your own Trakt account." for a set-up Trakt is my words. The no-key line is one sentence on phone and desktop. The spec named a shorter phone line and a longer desktop line. One wording was asked for, and the longer line is the alternative.
- The header art falls back to trending posters when /titles?newest=24 is empty, as the Settings home does. It lays a stronger fade of the page colour under the words, so Step 1 of 2 and the grey sentence read in light and dark.
- A disabled source card keeps the normal disabled look. The watch-history warning has its own class now, because the old shared class also coloured the disabled card amber.
- The failed switch-on message names the switch in quotes, so the name stands out from the sentence. The code 7KQ4M2XP, simkl.com/pin and demo.member are made up. Step 2 has no forward button here. The check step and the run come in 010/006.
