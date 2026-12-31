<script lang="ts">
	// Variant E: one button opens a panel that reads like a settings list. Each
	// row names a choice and shows its current value on the right, and rows fold
	// open into their options. The button carries the sort word and a count of
	// the active filters, so a narrowed list shows on the line itself.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Popover from '#lib/ui/Popover.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import EPanel from './EPanel.svelte';
	import { sortWord } from './sort.ts';
	import type { WatchFilterProps } from './types.ts';

	let props: WatchFilterProps = $props();
	let open = $state(false);

	const word = $derived(sortWord(props.sort));
	const count = $derived(
		props.onfilter ? [((props.server ?? 'all') !== 'all'), (props.genre ?? '') !== '', (props.list ?? '') !== ''].filter(Boolean).length : 0
	);
	const label = $derived(`${t('watch.sortLabel')}: ${word}`);
</script>

<div class="wf" data-testid="watch-filter">
	<span class="wide-only" data-testid="wf-trigger">
		<Popover {label} variant="button" width={320} align="end" onopen={() => props.onopenfilter?.()}>
			{#snippet trigger()}
				<Icon name="sliders" size={16} />
				<span>{word}</span>
				{#if count > 0}<b class="wf-count" aria-hidden="true">{count}</b>{/if}
				<Icon name="chevronDown" size={14} />
			{/snippet}
			{#snippet children()}
				<EPanel {...props} />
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
			<Icon name="sliders" size={16} />
			<span>{word}</span>
			{#if count > 0}<b class="wf-count" aria-hidden="true">{count}</b>{/if}
			<Icon name="chevronDown" size={14} />
		</button>
	</span>
</div>
<Sheet bind:open title={t('watch.filter.more')} placement="bottom">
	<EPanel {...props} />
</Sheet>

<style>
	.wf { display: inline-flex; min-width: 0; }
	.wf-count {
		display: grid;
		place-items: center;
		min-width: var(--count-h);
		height: var(--count-h);
		padding: var(--count-pad);
		border-radius: var(--count-r);
		background: var(--accent-fill);
		color: var(--text-on-red);
		font: var(--count-font);
	}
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
