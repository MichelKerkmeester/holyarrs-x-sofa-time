# Pages

This folder holds one folder per page of the app. The page manifest [pages.json](pages.json) lists every route with a screen. Each entry names its folder, its name and the patterns for code and pictures.

## Folder map

The folder of a page is its route without the leading slash. The root route uses `home`. Group folders in parentheses stay out, and dynamic segments keep their brackets, so `/title/[kind]/[tmdb]` lives in `title/[kind]/[tmdb]`.

A page folder holds a real `README.md`, a `code/` folder and a `screenshots/` folder. The `code/` folder links the source files of the route with relative symlinks.

The `screenshots/` folder holds the four real PNG pictures of the capture. A folder that only holds subfolders gets no README.

## Checks

`node design-system/scripts/check-pages.mjs` compares the routes of the app with the manifest. `node design-system/scripts/component-links.mjs --check` checks the folders, the links and the pictures. Run both from the root of the repository.

## All pages

<!-- component-pages:folder-list:start -->
- [Home](home/README.md): `/`
- [My account](account/README.md): `/account`
- [Playback](activity/playback/README.md): `/activity/playback`
- [Add-ons](add-ons/README.md): `/add-ons`
- [Add-on page](add-ons/[plugin]/[page]/README.md): `/add-ons/[plugin]/[page]`
- [Indexers](add-ons/indexers/README.md): `/add-ons/indexers`
- [Languages](add-ons/languages/README.md): `/add-ons/languages`
- [Themes](add-ons/themes/README.md): `/add-ons/themes`
- [Connect an AI app](ai/README.md): `/ai`
- [Approve](ai/approve/README.md): `/ai/approve`
- [Calendar](calendar/README.md): `/calendar`
- [UI samples](dev/ui/README.md): `/dev/ui`
- [Downloads](downloads/README.md): `/downloads`
- [Decide](downloads/decide/README.md): `/downloads/decide`
- [Groups](downloads/groups/README.md): `/downloads/groups`
- [History](downloads/history/README.md): `/downloads/history`
- [Turned down downloads](downloads/turned-down/README.md): `/downloads/turned-down`
- [Explore](explore/README.md): `/explore`
- [Health](health/README.md): `/health`
- [Invite](invite/[token]/README.md): `/invite/[token]`
- [Library](library/README.md): `/library`
- [Library title](library/[id]/README.md): `/library/[id]`
- [Library album](library/[id]/albums/[album]/README.md): `/library/[id]/albums/[album]`
- [Collection](library/collections/[id]/README.md): `/library/collections/[id]`
- [Copies](library/copies/README.md): `/library/copies`
- [Deleted](library/deleted/README.md): `/library/deleted`
- [Held](library/held/README.md): `/library/held`
- [Import](library/import/README.md): `/library/import`
- [Import files](library/import-files/README.md): `/library/import-files`
- [Leaving soon](library/leaving-soon/README.md): `/library/leaving-soon`
- [Missing subtitles](library/missing-subtitles/README.md): `/library/missing-subtitles`
- [Rename](library/rename/README.md): `/library/rename`
- [Stats](library/stats/README.md): `/library/stats`
- [Turned down in the Library](library/turned-down/README.md): `/library/turned-down`
- [Sign in](login/README.md): `/login`
- [Music](music/[kind=musicpage]/[slug]/README.md): `/music/[kind=musicpage]/[slug]`
- [Album](music/album/[mbid]/README.md): `/music/album/[mbid]`
- [Artist](music/artist/[mbid]/README.md): `/music/artist/[mbid]`
- [Genre](music/genre/[slug]/README.md): `/music/genre/[slug]`
- [Person](people/[id]/README.md): `/people/[id]`
- [Plex sign-in](plex-done/README.md): `/plex-done`
- [Popular](popular/README.md): `/popular`
- [Requests](requests/README.md): `/requests`
- [Reports](requests/reports/README.md): `/requests/reports`
- [Search](search/README.md): `/search`
- [Settings](settings/README.md): `/settings`
- [Settings group](settings/[group]/README.md): `/settings/[group]`
- [Account settings](settings/account/README.md): `/settings/account`
- [AI Apps](settings/ai/README.md): `/settings/ai`
- [Alerts](settings/alerts/README.md): `/settings/alerts`
- [API](settings/api/README.md): `/settings/api`
- [Appearance](settings/appearance/README.md): `/settings/appearance`
- [Backups](settings/backups/README.md): `/settings/backups`
- [Cleanup](settings/cleanup/README.md): `/settings/cleanup`
- [Danger](settings/danger/README.md): `/settings/danger`
- [Download apps](settings/download-apps/README.md): `/settings/download-apps`
- [Download handling](settings/download-handling/README.md): `/settings/download-handling`
- [Downloaders](settings/downloaders/README.md): `/settings/downloaders`
- [Email](settings/email/README.md): `/settings/email`
- [Health settings](settings/health/README.md): `/settings/health`
- [Home & Explore](settings/home-explore/README.md): `/settings/home-explore`
- [Library folders](settings/library-folders/README.md): `/settings/library-folders`
- [Logs](settings/logs/README.md): `/settings/logs`
- [Media servers](settings/media-servers/README.md): `/settings/media-servers`
- [Move](settings/move/README.md): `/settings/move`
- [Music settings](settings/music/README.md): `/settings/music`
- [My alerts](settings/my-alerts/README.md): `/settings/my-alerts`
- [Naming](settings/naming/README.md): `/settings/naming`
- [Outside lists](settings/outside-lists/README.md): `/settings/outside-lists`
- [Parts](settings/parts/README.md): `/settings/parts`
- [Pick rules](settings/pick-rules/README.md): `/settings/pick-rules`
- [Pick rule](settings/pick-rules/[id]/README.md): `/settings/pick-rules/[id]`
- [Remote access](settings/remote-access/README.md): `/settings/remote-access`
- [Request apps](settings/request-apps/README.md): `/settings/request-apps`
- [Request settings](settings/requests/README.md): `/settings/requests`
- [Schedules](settings/schedules/README.md): `/settings/schedules`
- [Search settings](settings/search/README.md): `/settings/search`
- [Security](settings/security/README.md): `/settings/security`
- [Sign-in settings](settings/sign-in/README.md): `/settings/sign-in`
- [Sources](settings/sources/README.md): `/settings/sources`
- [Source](settings/sources/[id]/README.md): `/settings/sources/[id]`
- [Storage](settings/storage/README.md): `/settings/storage`
- [Subtitles](settings/subtitles/README.md): `/settings/subtitles`
- [This app](settings/this-app/README.md): `/settings/this-app`
- [Title defaults](settings/title-defaults/README.md): `/settings/title-defaults`
- [Metadata](settings/tmdb/README.md): `/settings/tmdb`
- [Users](settings/users/README.md): `/settings/users`
- [Title](title/[kind]/[tmdb]/README.md): `/title/[kind]/[tmdb]`
- [Welcome](welcome/README.md): `/welcome`
<!-- component-pages:folder-list:end -->
