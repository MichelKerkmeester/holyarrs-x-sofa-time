# Save and share image

A new footer row in the Wrapped view holds two buttons and a line. The person can share the PNG, save it as wrapped-2026-11.png, and read that the server name stays off. A toast follows a save. A line answers a failed share.

Parts: new wrapped-image.ts (whitelist model, 1080 by 1350 PNG, no server name), new WrappedActions.svelte (buttons, render, line), a new share icon in Icon.svelte (Save uses the existing download icon). ViewingActivity feeds the WrappedCard footer. The PNG reuses the card words and mark.

Choices the spec leaves open:
- Share image is filled when sharing works, Save image filled alone when not. The concept shows Share as the main action.
- The footer line stands above the buttons on the phone, beside them on desktop.
- The image shade follows the concept: solid at the start edge, art at the end. A missing poster leaves a quiet block, not the colorful library placeholder.
- The busiest day reads "Sun, Nov 22" in the shoot browser. Card and image share one label, so they always agree.
- The long picture uses August 2026, a made-up long person name and the real show Only Murders in the Building. Its title takes two lines and its real poster shows, because nobody can open a saved image to read the rest. The no-art picture uses May 2026. Counts match the month table, so phase 007 stays true. November keeps Maya and Chernobyl everywhere.
- A Kid account gets the same buttons and rules, so no Kid picture.

Scaffolding, not the feature: steps stub navigator.share, delay toBlob, set dir=rtl, and read the kept PNG from window.__wrappedBlob. WrappedCard uses position: fixed so the phone dialog does not scroll with the page.

All 36 pictures viewed at full size again after the repair. No problem left unrepaired.
