// The words every form shows, in one place: the name, the reason line and the
// line a gone request leaves. Facts stay the same in every variant.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import type { RequestPerson } from './types.ts';

export function displayName(p: RequestPerson): string {
	return p.display_name || p.handle;
}

export function reasonLine(p: RequestPerson): string {
	return p.followed_by ? t('profiles.requests.followedBy', { name: p.followed_by }) : t('profiles.requests.titlesInCommon', { n: p.titles_in_common });
}

export function goneLine(): string {
	return t('profiles.requests.goneToast');
}
