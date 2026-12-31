// Public surface of the profile module.
export { default as ProfileView } from './ProfileView.svelte';
export { loadProfileTotals, totalTimeWords, type ProfileTotals } from './profile-totals.ts';
export { currentDownload, profileDownload, refreshProfileDownload, resetProfileDownload } from './profile-download.svelte.ts';
