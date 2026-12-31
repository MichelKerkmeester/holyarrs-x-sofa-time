// What every import-source variant shares: the source order, the icon of each
// source, when a source can be used and the lines each source shows. The facts
// stay the same in every variant; only the form changes.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import type { IconName } from '#lib/ui/Icon.svelte';
import { sourceNameKey, type ImportSource, type SourceStatus } from '#lib/historyimport/historyimport.ts';

export const SOURCES: ImportSource[] = ['sofa_time', 'simkl', 'trakt'];

// A file export and an outside account are different kinds of source.
export const sourceIcon = (s: ImportSource): IconName => (s === 'sofa_time' ? 'archive' : 'globe');

export const sourceName = (s: ImportSource) => t(sourceNameKey(s));

// A source is usable when the owner set it up and watch history is on. A file needs neither.
export const usable = (s: ImportSource, statuses: Record<'simkl' | 'trakt', SourceStatus | null>, watchOff: boolean) =>
	s === 'sofa_time' ? true : !!statuses[s]?.client_id && !watchOff;

// The line under a source name: what the source is, or who sets it up first.
export function sourceLine(s: ImportSource, statuses: Record<'simkl' | 'trakt', SourceStatus | null>, watchOff: boolean): string {
	if (s === 'sofa_time') return t('historyimport.file.cardDesc');
	const st = statuses[s];
	if (!usable(s, statuses, watchOff) && !st?.client_id) return t('historyimport.ownerLine');
	return t(s === 'simkl' ? 'historyimport.simklLine' : 'historyimport.traktLine');
}

// The account line of a signed-in source, empty when it is not signed in.
export function signedInLine(s: ImportSource, statuses: Record<'simkl' | 'trakt', SourceStatus | null>, accounts: Partial<Record<'simkl' | 'trakt', string>>): string {
	if (s === 'sofa_time') return '';
	const st = statuses[s];
	return st?.signed_in && accounts[s] ? t('historyimport.signedInAs', { name: accounts[s] ?? '' }) : '';
}
