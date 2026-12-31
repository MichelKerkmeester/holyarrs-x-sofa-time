<script lang="ts">
	// The filter button of the present form: a popover from 768 px up and a
	// bottom sheet below, both holding the same choices. The optional bottom
	// snippet rides at the foot of the desktop popover, where the present panel
	// tucks the split days control.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { Snippet } from 'svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Popover from '#lib/ui/Popover.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import FilterChoices from './FilterChoices.svelte';

	let {
		server,
		genre,
		genres,
		lists = [],
		list = '',
		onchange,
		onopen,
		bottom,
		testid,
		wrapNames = false
	}: {
		server: string;
		genre: string;
		genres: string[];
		lists?: string[];
		list?: string;
		onchange: (patch: { server?: string; genre?: string; list?: string }) => void;
		onopen?: () => void;
		bottom?: Snippet;
		testid?: string;
		wrapNames?: boolean;
	} = $props();

	let open = $state(false);
	const active = $derived(server !== 'all' || genre !== '' || list !== '');
	const label = $derived(active ? t('watch.filter.active') : t('watch.filter.button'));
</script>

<span class="wide-only" data-testid={testid}>
	<Popover {label} variant="button" width={300} align="end" onopen={() => onopen?.()}>
		{#snippet trigger()}
			<Icon name="sliders" size={17} />
			<span>{t('watch.filter.button')}</span>
			{#if active}<span class="wf-dot" aria-hidden="true"></span>{/if}
			<Icon name="chevronDown" size={14} />
		{/snippet}
		{#snippet children()}
			<FilterChoices {server} {genre} {genres} {lists} {list} {onchange} {bottom} {wrapNames} />
		{/snippet}
	</Popover>
</span>
<span class="phone-only">
	<IconButton
		icon="sliders"
		{label}
		variant="tinted"
		aria-haspopup="dialog"
		data-testid={testid}
		onclick={() => {
			onopen?.();
			open = true;
		}}
	/>
</span>
<Sheet bind:open title={t('watch.filter.button')} placement="bottom">
	<FilterChoices {server} {genre} {genres} {lists} {list} {onchange} {wrapNames} />
</Sheet>

<style>
	.wf-dot { width: var(--s-2); height: var(--s-2); border-radius: 50%; background: var(--accent-fill); }
	.wide-only { display: none; }
	@media (min-width: 768px) {
		.wide-only { display: inline-flex; }
		.phone-only { display: none; }
	}
</style>
