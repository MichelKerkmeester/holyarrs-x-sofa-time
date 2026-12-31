// The made-up facts every picture of the import-source variants agrees on.
// Accounts are made up: demo.member on Simkl, Trakt not signed in. The counts
// and names stay the same in every variant and every picture.
import type { DeviceCode, ImportSource, SourceStatus } from '#lib/historyimport/historyimport.ts';

export const simklSignedIn: SourceStatus = { allowed: true, client_id: true, signed_in: true, waiting: false, on: true };
export const simklSignedOut: SourceStatus = { allowed: true, client_id: true, signed_in: false, waiting: false, on: false };
export const traktNotSetUp: SourceStatus = { allowed: true, client_id: false, signed_in: false, waiting: false, on: false };
export const traktSignedOut: SourceStatus = { allowed: true, client_id: true, signed_in: false, waiting: false, on: false };

// The main state: Simkl signed in as demo.member, Trakt set up but not signed in.
export const mainStatuses: Record<'simkl' | 'trakt', SourceStatus | null> = { simkl: simklSignedIn, trakt: traktSignedOut };
export const mainAccounts: Partial<Record<'simkl' | 'trakt', string>> = { simkl: 'demo.member' };

// Watch history off: both account sources are disabled, the file still works.
export const offStatuses: Record<'simkl' | 'trakt', SourceStatus | null> = { simkl: simklSignedIn, trakt: traktSignedOut };

// The owner has not set up Trakt: its card shows the owner line and no action.
export const noTraktStatuses: Record<'simkl' | 'trakt', SourceStatus | null> = { simkl: simklSignedIn, trakt: traktNotSetUp };

// Signed out: Simkl is set up but nobody signed in, so no account line shows.
export const signedOutStatuses: Record<'simkl' | 'trakt', SourceStatus | null> = { simkl: simklSignedOut, trakt: traktSignedOut };
export const signedOutAccounts: Partial<Record<'simkl' | 'trakt', string>> = {};

// The code the sign-in sheet shows, as the source would send it.
export const demoDevice: DeviceCode = { user_code: 'ABCD-1234', verification_url: 'https://simkl.com/pin', interval: 5 };

export const demoSelected: ImportSource = 'simkl';
