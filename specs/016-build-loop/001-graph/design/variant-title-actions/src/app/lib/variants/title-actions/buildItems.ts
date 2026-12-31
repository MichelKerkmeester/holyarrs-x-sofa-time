// Builds the action items of the title page hero from the page state, so the
// variant switch and the present buttons tell the same facts. Every word
// comes from the message files, the same keys the present buttons use.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import type { ActionItem } from './types.ts';

export interface HeroFacts {
	kind: string;
	name: string;
	owned: boolean;
	manage: boolean;
	mayAsk: boolean;
	ownKind: 'have' | 'downloading' | 'failed' | 'missing' | '';
	ownLabel: string;
	getMissing: boolean;
	percent: number | null;
	missingWord: string;
	watched: boolean;
	watchedLabel: string;
	listLabel: string;
	favourite: boolean;
	following: boolean;
	hasTrailer: boolean;
	hasCheckReleases: boolean;
	hasDrop: boolean;
	onLead: () => void;
	onTrailer: () => void;
	onWatched: () => void;
	onList: () => void;
	onFavourite: () => void;
	onFollow: () => void;
	onCheckReleases: () => void;
	onDrop: () => void;
	onMore: () => void;
}

export function buildItems(f: HeroFacts): ActionItem[] {
	const items: ActionItem[] = [];

	// The lead action: download, state or request.
	if (f.owned || f.manage || f.mayAsk) {
		let icon = 'download';
		let label = f.ownLabel;
		let busy = false;
		if (f.owned) {
			// Missing seasons name the Download word first, even while another
			// season downloads. The percent shows only when none is missing.
			if (f.getMissing && f.missingWord) {
				icon = 'download';
				label = f.missingWord;
			} else if (f.ownKind === 'downloading' && f.percent !== null) {
				icon = 'download';
				label = t('discover.titleOwned.downloadingPercent', { percent: f.percent });
				busy = true;
			} else if (f.ownKind === 'have') {
				icon = 'check';
				label = t('discover.titlePage.onServer');
			} else if (f.ownKind === 'failed') {
				icon = 'refresh';
				label = t('discover.titlePage.retry');
			}
		} else if (f.mayAsk) {
			icon = 'wish';
			label = t('discover.titlePage.request');
		}
		items.push({ id: 'lead', icon, label, primary: true, busy, onclick: f.onLead });
	}

	if (f.hasCheckReleases) {
		items.push({ id: 'check', icon: 'list', label: t('discover.titleOwned.checkReleases'), onclick: f.onCheckReleases });
	}
	if (f.hasTrailer) {
		items.push({ id: 'trailer', icon: 'play', label: t('ui.titleHero.trailer'), onclick: f.onTrailer });
	}
	items.push({
		id: 'watched',
		icon: 'check',
		label: f.watched ? f.watchedLabel : t('discover.titleWatched.markWatched'),
		caption: f.watched ? t('discover.titleWatched.watched') : t('discover.titleWatched.markWatched'),
		on: f.watched,
		onclick: f.onWatched
	});
	items.push({
		id: 'list',
		icon: 'list',
		label: f.listLabel,
		caption: t('discover.titleLists.addToList'),
		onclick: f.onList
	});
	items.push({
		id: 'favourite',
		icon: 'heart',
		label: f.favourite ? t('discover.titleFavourite.remove') : t('discover.titleFavourite.add'),
		caption: t('discover.titleFavourite.add'),
		on: f.favourite,
		onclick: f.onFavourite
	});
	if (f.owned) {
		items.push({
			id: 'follow',
			icon: 'bell',
			label: f.following ? t('ui.follow.following') : t('ui.follow.follow'),
			caption: t('ui.follow.follow'),
			on: f.following,
			onclick: f.onFollow
		});
	}
	if (f.hasDrop) {
		items.push({ id: 'drop', icon: 'eyeOff', label: t('watch.drop.action'), caption: t('watch.drop.action'), overflow: true, onclick: f.onDrop });
	}
	items.push({ id: 'more', icon: 'more', label: t('discover.titlePage.moreActions'), caption: t('discover.titlePage.more'), overflow: true, onclick: f.onMore });

	return items;
}
