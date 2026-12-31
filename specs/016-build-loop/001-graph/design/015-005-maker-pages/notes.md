# Phase 015/005: Maker pages

## What the person can do

- Open `/add-ons/makers/pixelpaint` and see the maker's login, picture and counts.
- See the maker's plugins and themes, each with its name, short about line and version.
- Get a not-found state when the login is unknown.

## Parts used

PageHeader (title), Skeleton (loading), LoadError (error), EmptyState (not found, empty), Avatar (maker picture), Icon (plug for plugins, appearance for themes). Rows use page-level layout with existing tokens.

## New parts

No new shared part. The maker header and add-on rows are page-level layout.

## Choices the spec leaves open

- The maker is `pixelpaint`, a made-up GitHub login. The spec says maker pages are built from signed plugin and theme lists, and the demo server has no signed lists, so the data is made up.
- No verified mark and no follow button, as the spec rules them out for this phase.
- The "Made by" card on the plugin page is not drawn here. The plugin page lives on the plugin server, which the mockup tool does not serve. The card is named in the parts entry.
- Plugin and theme rows show name, about and version. The spec names download counts and updated day as out of scope for the card; the rows keep version only.
- The avatar falls back to the generated placeholder (P), because no avatar URL is set.
- The page route matches the frame's bleed pattern, so the main element gives no padding. The page adds its own top padding, so the maker name has room above it on the phone.
- The loading state draws skeletons in the form of the page: title, maker header, and two sections.

## Picture check

- found: all four clean. Desktop shows header, Plugins and Themes sections. Phone stacks the header with room above the name.
- empty: all four clean. Header with zero counts and an EmptyState.
- notfound: all four clean. EmptyState with the not-found words.
- error: all four clean. LoadError with Try again.
- loading: all four clean. Skeletons in the form of the page.
