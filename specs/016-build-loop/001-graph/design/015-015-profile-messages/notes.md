# Profile messages in the bell (phase 015/015)

The bell lists three kinds of message: a follow request, an accepted request and a
recommendation, each with a second line and one button. New messages pop up once,
stay in the panel grouped by day, and carry a dot while unseen. Opening the panel
marks them read. The settings page gains a "Messages in the bell" card with three
switches, one per kind.

Parts: the real bell panel, toasts store, SettingsCard, SettingRow, the app.css
switch, LoadError and Skeleton, none edited. New: the feed
lib/profiles/bell-profile.svelte.ts, MessageSwitches.svelte, messages.ts and the
start call in routes/(frame)/bell-feeds.svelte.ts.

Choices the spec leaves open:
- The messages are this person's own story: Night Owl asks to follow (phase 007),
  Ada recommended Blade Runner 2049 (phase 009, same hour), River accepted mine.
- An accepted request draws the ok check, as the app's bell words do for an
  approved one. The other two kinds draw the neutral info mark.
- unread draws rows arriving while the panel is open, keeping their dot. read draws the open panel, dots and badge gone.
- The states quiet the other feeds (inbox, decisions, update, health, settings status). Settings states answer no messages, so no other alert shows.
- Card states: loading draws skeleton rows, error draws LoadError with Try again,
  saving dims the pressed switch, failed draws it back with the toast
  "Couldn't save. Nothing changed."
- Kid and "Show other people" off draw no card. Private adds a line to row one.
  The Kid is drawn as the member demo.member, with the member tabs and no
  Manage, as in phase 009.
- The settings cards keep each name once, as in phase 003: the card title
  carries the name and the switch inside keeps only its hint line.
- The bell panel of the pictures has a solid background. The picture browser
  drops the real panel's blur, and the page words would shine through the rows.
  The copied AlertsPanel.svelte under src/app/ carries the change.
- The clock shows the same form on phone and desktop, with AM or PM. Without
  it the phone order read wrong. The phone time column is wide enough for
  "10:30 AM", so the time never runs under the round symbol.
