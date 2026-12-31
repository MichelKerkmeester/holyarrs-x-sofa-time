# Edit profile (013/008)

/profile/edit lets a person change picture, name, cover and the five switches. /profile gains the cover and the Edit profile button.

## What the person can do
- Change the picture: Change picture opens the file chooser, a good file opens the crop in a sheet.
- Type a name. An empty name shows a hint line. A refused name shows its error and Save stays off.
- Pick a cover from the favourites that have a backdrop. The saved one is ringed.
- Flip the five switches for what others see. A Kid sees no switches.
- Save once for everything. On a phone Save stays at the bottom edge. Leaving with changes asks first.

## Parts and what is new
Avatar, Button, Field, Sheet, Skeleton, LoadError, SaveBar, AvatarCrop, IconButton, PageHeader, all existing. New: ProfileEdit, ProfileCover, profile-settings.ts, the profile.edit.* keys. SaveBar gains a variant prop. The layout hides the tab bar on /profile/edit.

## Choices the spec leaves open
- One data set feeds every phase: Maya, 184 episodes, 186 films, nine favourite shows and twelve favourite films, Severance as the saved cover.
- The saved cover is Severance. Without a saved cover the first choice is ringed and is the default others get.
- The cover choices are the favourites with a backdrop, newest first. Dark and Blade Runner 2049 share the newest day.
- The phone Save button stands in a bar in the page colour at the bottom edge, so no row shines through it. The form keeps room under the last switch.
- On /profile the cover stands behind the header with a scrim. The name and role turn white over it.
- On a phone the gear opens /profile/edit. Settings stays reachable through Manage.
- The crop sheet is not drawn: a file pick cannot be scripted in the shooter. The sheet uses the existing AvatarCrop.
- The leave sheet is the existing SaveBar guard. Stay is the plain choice, Leave without saving is destructive.
- Half saved is not drawn as its own state. A failed step shows its toast and keeps the drafts.
