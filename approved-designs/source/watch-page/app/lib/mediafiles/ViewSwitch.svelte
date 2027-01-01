<script lang="ts">
	// How someone changes the view: one button with the icon of the view that is on, and every view
	// by name. Shelves is a phone view, so a wide screen never lists it.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import { viewIcons, type ExtraView } from './watch-views.ts';
	type Any = ExtraView | 'list' | 'grid';
	let { view, options, wide, onpick, tail = [] }: { view: Any; options: Any[]; wide: boolean; onpick: (v: Any) => void; /** Rows under the view names, such as how the page opens. */ tail?: MenuItem[] } = $props();
	const word = (v: Any) => t(`watch.views.${v}`);
	const shown = $derived(options.filter((v) => v !== 'shelves' || !wide));
	const items = $derived<MenuItem[]>([...shown.map((v) => ({ label: word(v), icon: viewIcons[v], checked: v === view, onselect: () => onpick(v) })), ...tail]);
</script>

<Menu label={`${t('watch.viewLabel')}: ${word(view)}`} title={t('watch.viewLabel')} variant="button" width={tail.length ? 300 : 208} align="end" {items}>
	{#snippet trigger()}
		<Icon name={viewIcons[view]} size={18} />
		{#if wide}<span>{word(view)}</span>{/if}
		<Icon name="chevronDown" size={14} />
	{/snippet}
</Menu>
