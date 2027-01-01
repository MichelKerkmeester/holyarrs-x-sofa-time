<script lang="ts">
	// The bar of the Watch page on a phone: the order in words at the start, the filter and the view at
	// the end. Every menu is the shared Menu, which opens as a sheet here.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import WatchFilter, { picked, type FilterPick } from './WatchFilter.svelte';
	import type { UpNextShow } from './watch-view.ts';
	import { viewIcons, type ExtraView } from './watch-views.ts';

	type Any = ExtraView | 'list' | 'grid';

	let {
		view,
		options,
		tail = [],
		sortWord,
		sortItems,
		shows,
		filter = $bindable(),
		listNames = {},
		onpick,
		onopenFilter
	}: {
		view: Any;
		options: Any[];
		/** Rows under the view names, such as how the page opens. */
		tail?: MenuItem[];
		sortWord: string;
		sortItems: MenuItem[];
		shows: UpNextShow[];
		filter: FilterPick;
		listNames?: Record<string, string>;
		onpick: (v: Any) => void;
		onopenFilter: () => void;
	} = $props();

	const word = (v: Any) => t(`watch.views.${v}`);
	const count = $derived(picked(filter));
	const filterLabel = $derived(count ? `${t('watch.filter.button')}, ${tn('watch.filter.on', count)}` : t('watch.filter.button'));
	const sortLabel = $derived(`${t('watch.sortLabel')}: ${sortWord}`);
	const viewLabel = $derived(`${t('watch.viewLabel')}: ${word(view)}`);
	const viewItems = $derived<MenuItem[]>([...options.map((v) => ({ label: word(v), icon: viewIcons[v], checked: v === view, onselect: () => onpick(v) })), ...tail]);

	// The filter sheet of the page, without its own button: the bar opens it from its own.
	let filterOpen = $state(false);
	function openFilter() {
		onopenFilter();
		filterOpen = true;
	}
</script>

<div class="pbar">
	<span class="sortpill">
		<Menu label={sortLabel} title={t('watch.sortLabel')} variant="button" width={200} align="end" items={sortItems}>
			{#snippet trigger()}
				<span>{sortWord}</span>
				<Icon name="chevronDown" size={14} />
			{/snippet}
		</Menu>
	</span>
	<span class="end">
		<button type="button" class="fbtn" class:bright={count > 0} aria-label={filterLabel} aria-haspopup="dialog" onclick={openFilter}><Icon name="filter" size={20} /></button>
		<Menu label={viewLabel} title={t('watch.viewLabel')} variant="icon" icon={viewIcons[view]} width={208} align="end" items={viewItems} />
	</span>
</div>
<!-- Out of the line: the sheet opens in the top layer, the bar has its own button. -->
<span class="holder">
	<WatchFilter part="button" {shows} bind:filter {listNames} wide={false} onopen={onopenFilter} bind:open={filterOpen} button={false} />
</span>

<style>
	.pbar { display: flex; flex: 1 0 100%; align-items: center; justify-content: space-between; gap: .5rem; margin-block: .25rem 0; --ctl-h: 2.75rem; --ctl-quiet: var(--ctl-fill); }
	/* Every button here has the same fill and the same thin edge. */
	.pbar :global(.trigger.icon:not(:focus-visible)), .fbtn:not(:focus-visible) { box-shadow: var(--ctl-drop); }
	.pbar :global(.trigger.icon) { border-color: var(--ctl-line); color: var(--ctl-ink); }
	.end { display: inline-flex; align-items: center; gap: .5rem; }

	/* A filled button that opens the filter sheet. */
	.fbtn { display: inline-flex; align-items: center; justify-content: center; gap: .375rem; flex: none; height: 2.75rem; width: 2.75rem; padding: 0; border: 1px solid var(--ctl-line); border-radius: 50%; background: var(--ctl-fill); color: var(--ctl-ink); cursor: pointer; }
	@media (hover: hover) { .fbtn:hover { background: var(--ctl-fill-hover); } .fbtn.bright:hover { background: var(--ctl-bright-hover); } }
	.fbtn:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.fbtn.bright { background: var(--ctl-bright); color: var(--ctl-bright-ink); }

	.sortpill :global(.trigger.button) { border-radius: var(--r-pill); padding-inline: 1rem; }

	.holder { position: absolute; width: 0; height: 0; }
</style>
