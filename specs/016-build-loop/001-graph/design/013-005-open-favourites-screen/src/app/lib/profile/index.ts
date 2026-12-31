// Public surface of the profile module.
export { default as ProfileView } from './ProfileView.svelte';
export { default as ProfileFavourites } from './ProfileFavourites.svelte';
export { default as ProfileDownload } from './ProfileDownload.svelte';
export { loadProfileTotals, totalTimeWords, type ProfileTotals } from './profile-totals.ts';
export { currentDownload, profileDownload, refreshProfileDownload, resetProfileDownload } from './profile-download.svelte.ts';
export { favouriteCard, favouriteKey, type Favourite, type FavouriteCard } from './profile-favourites.ts';
