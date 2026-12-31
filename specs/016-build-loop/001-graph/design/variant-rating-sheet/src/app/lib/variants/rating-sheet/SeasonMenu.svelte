<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import type { SheetView } from './types.ts';

	let { view }: { view: SheetView } = $props();

	const word = $derived(view.cur === 0 ? t('requests.ratingSheet.wholeShow') : t('requests.ratingSheet.season', { n: view.cur }));
	const items = $derived<MenuItem[]>([
		{ label: t('requests.ratingSheet.wholeShow'), checked: view.cur === 0, onselect: () => view.pick(0) },
		...view.seasonRows.map((r) => ({ label: t('requests.ratingSheet.season', { n: r.season }), checked: view.cur === r.season, onselect: () => view.pick(r.season) }))
	]);

	// Menu moves focus without scrolling, even when End jumps past the visible rows.
	function revealSeason(event: FocusEvent) {
		const item = event.target;
		if (item instanceof HTMLElement && item.matches('.rating-seasons [role="menuitemradio"]')) {
			item.scrollIntoView({ block: 'nearest', inline: 'nearest' });
		}
	}
</script>

<svelte:document onfocusin={revealSeason} />

{#if view.hasChoice}
	<div class="for">
		<span class="lbl">{t('requests.ratingSheet.scoreFor')}</span>
		<Menu panelClass="rating-seasons" label={t('requests.ratingSheet.scoreFor')} {items} text={word} variant="button" align="start" width={220} />
	</div>
{/if}

<style>
	.for { display: flex; align-items: center; gap: var(--s-2); margin-bottom: var(--s-4); }
	.for :global(.trigger), :global(.rating-seasons [role="menuitemradio"]) { min-block-size: var(--tap); }
	.lbl { color: var(--text-muted); font: var(--t-footnote); font-weight: var(--weight-semibold); }
</style>
