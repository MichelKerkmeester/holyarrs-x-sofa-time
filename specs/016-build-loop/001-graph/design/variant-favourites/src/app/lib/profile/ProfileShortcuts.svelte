<script lang="ts">
	// The four places that left the phone tab bar, right under the profile header (phase 011).
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { inbox } from '#lib/core/inbox.svelte.ts';
	import { offPartName, partsNow } from '#lib/mediafiles/index.ts';
	import Icon from '#lib/ui/Icon.svelte';

	const exploreOn = $derived(!offPartName(partsNow.answer, '/explore'));
	const mayAsk = $derived(session.can('wishlist') && !offPartName(partsNow.answer, '/requests'));
	// The same number the Requests menu row carries: waiting for an approver, unread for the rest.
	const count = $derived(session.can('approve') ? inbox.waiting : inbox.unread);
</script>

<nav class="shortcuts" aria-label={t('frame.tabs.quick')}>
	{#if exploreOn}
		<a href={to('/explore')}><Icon name="compass" size={22} /><span>{t('frame.nav.explore')}</span></a>
	{/if}
	<a href={to('/library')}><Icon name="library" size={22} /><span>{t('frame.nav.library')}</span></a>
	<a href={to('/search')}><Icon name="search" size={22} /><span>{t('frame.layout.search')}</span></a>
	{#if mayAsk}
		<a href={to('/requests')} class="req">
			<span class="ic"><Icon name="requests" size={22} />{#if count > 0}<b class="count" aria-hidden="true">{count}</b>{/if}</span>
			<span>{t('frame.nav.requests')}</span>
		</a>
	{/if}
</nav>

<style>
	/* Phone only: from 768 px up the sidebar carries these places. */
	.shortcuts { display: none; }
	@media (max-width: 767px) {
		.shortcuts { display: flex; gap: var(--s-2); }
		a { flex: 1; min-width: 0; min-height: 56px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; border-radius: var(--r-btn); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); color: var(--text); text-decoration: none; font: var(--t-footnote); font-weight: 600; }
		a span:last-child { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
		.ic { position: relative; display: grid; place-items: center; }
		.count { position: absolute; top: -4px; left: 14px; display: grid; place-items: center; background: var(--accent-fill); color: var(--text-on-red); min-width: var(--count-h); height: var(--count-h); padding: var(--count-pad); border-radius: var(--count-r); font: var(--count-font); }
	}
</style>
