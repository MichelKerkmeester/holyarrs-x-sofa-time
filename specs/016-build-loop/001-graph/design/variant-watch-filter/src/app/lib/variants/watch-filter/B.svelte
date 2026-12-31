<script lang="ts">
	// Variant B: one quiet button, labeled with the current sort word, opens one
	// flat panel that holds everything: the view, the sort, the server states,
	// every genre, every list and the owner's days. A dot marks a narrowed list.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Popover from '#lib/ui/Popover.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import BMenu from './BMenu.svelte';
	import { sortWord } from './sort.ts';
	import type { WatchFilterProps } from './types.ts';

	let props: WatchFilterProps = $props();
	let open = $state(false);

	const word = $derived(sortWord(props.sort));
	const active = $derived(
		!!props.onfilter && ((props.server ?? 'all') !== 'all' || (props.genre ?? '') !== '' || (props.list ?? '') !== '')
	);
	const label = $derived(`${t('watch.sortLabel')}: ${word}`);
</script>

<div class="wf" data-testid="watch-filter">
	<span class="wide-only" data-testid="wf-trigger">
		<Popover {label} variant="button" width={300} align="end" onopen={() => props.onopenfilter?.()}>
			{#snippet trigger()}
				<span>{word}</span>
				{#if active}<span class="wf-dot" aria-hidden="true"></span>{/if}
				<Icon name="chevronDown" size={14} />
			{/snippet}
			{#snippet children()}
				<BMenu {...props} />
			{/snippet}
		</Popover>
	</span>
	<span class="phone-only">
		<button
			type="button"
			class="wf-open"
			aria-haspopup="dialog"
			aria-label={label}
			data-testid="wf-trigger"
			onclick={() => {
				props.onopenfilter?.();
				open = true;
			}}
		>
			<span>{word}</span>
			{#if active}<span class="wf-dot" aria-hidden="true"></span>{/if}
			<Icon name="chevronDown" size={14} />
		</button>
	</span>
</div>
<Sheet bind:open title={t('watch.filter.more')} placement="bottom">
	<BMenu {...props} />
</Sheet>

<style>
	.wf { display: inline-flex; min-width: 0; }
	.wf-dot { width: var(--s-2); height: var(--s-2); border-radius: 50%; background: var(--accent-fill); }
	.wf-open {
		display: inline-flex;
		align-items: center;
		gap: var(--s-2);
		min-height: var(--tap);
		padding-inline: var(--s-3);
		border: 0;
		border-radius: var(--r-btn);
		background: var(--surface-2);
		color: var(--text);
		font: var(--t-headline);
		cursor: pointer;
	}
	.wf-open:hover { background: var(--surface-3); }
	.wf-open:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.wide-only { display: none; }
	@media (min-width: 768px) {
		.wide-only { display: inline-flex; }
		.phone-only { display: none; }
	}
</style>
