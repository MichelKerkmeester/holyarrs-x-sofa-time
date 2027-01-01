# HolyArrs x Sofa Time

A fork of [HolyArrs](https://github.com/HolyArrs/HolyArrs) that will track what you watch, the way apps like Sofa Time do. HolyArrs already gets your shows and movies. This fork will also remember what you've seen and tell you what's next.

**Nothing is built yet.** For now, this is HolyArrs 1.4.26, unchanged, with our plan and tools beside it.

If you want to use HolyArrs, go to [the real project](https://github.com/HolyArrs/HolyArrs).

## Approved designs

The first new screen is chosen. **[See all approved designs](../approved-designs/README.md)**: full pages for desktop and phone, and [the components](../approved-designs/components/README.md) they're made of. They're concepts, so they aren't in the app yet.

[<picture><source media="(prefers-color-scheme: light)" srcset="../approved-designs/screens/watch-page/full-pages/watch-list-desktop-light.jpg"><img src="../approved-designs/screens/watch-page/full-pages/watch-list-desktop-dark.jpg" width="100%" alt="The approved Watch page on a desktop"></picture>](../approved-designs/README.md)

## What we want to add

- **Watched history:** every episode and movie you've seen, with the date
- **Buttons on every title:** download it, mark it watched or add it to a list
- **Up next:** the next episode of every show you're watching
- **Lists:** a Watchlist, and lists of your own
- **Import:** bring your history from Sofa Time, Simkl or Trakt
- **Calendar:** what's coming out, and whether it downloads by itself
- **Ratings:** your own score, next to the scores from IMDb and others
- **Profile:** your totals, favourites, level and badges on one page
- **Viewing activity:** what you watched each day, and a recap every month
- **Public profiles:** share what you choose and follow others, private by default

The idea started as [a feature post in the HolyArrs community](https://community.holyarrs.com/t/holyarrs-x-sofa-time-track-what-you-watch-see-whats-next-and-download-whats-missing/585). You can vote and comment there.

## Where to look

- [The concept](https://claude.ai/artifact/CMnhfv8HyPFdTMUd8ePmKj): mockups of every feature, for desktop and phone. You can also [read it as text](../specs/context/holyarrs/concept/concept.md)
- [The plan](../specs/README.md): what we'll build, in which order and when each step is done
- [Our tools](../fork/README.md): what we use to build this fork and keep it up to date with HolyArrs
- [The NAS operator](../sk-nas--holyarrs/README.md): a skill that lets an AI check, update and repair HolyArrs on a Synology NAS
- [The HolyArrs README](../README.md): what HolyArrs does today

## Licence

This fork has the same licence as HolyArrs, [AGPL-3.0](../LICENSE). Only the NAS operator has its own, [MIT](../sk-nas--holyarrs/LICENSE).

The posters in the mockups belong to their owners. They're only there to show what a screen could look like.
