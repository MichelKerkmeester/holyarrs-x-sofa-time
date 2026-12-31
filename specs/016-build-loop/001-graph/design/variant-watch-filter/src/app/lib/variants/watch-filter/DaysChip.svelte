<script lang="ts">
	// The owner's split days as one chip on the line: the day count and a clock.
	// It opens a small editor popover on desktop and a sheet on the phone.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Popover from '#lib/ui/Popover.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import DaysEditor from './DaysEditor.svelte';

	let { days, ondays }: { days: number; ondays: (days: number) => void } = $props();

	let open = $state(false);
	const count = $derived(tn('watch.split.daysCount', days));
	const label = $derived(`${t('watch.split.days')}: ${count}`);
</script>

<span class="wide-only" data-testid="wf-days">
	<Popover {label} variant="button" width={280} align="end">
		{#snippet trigger()}
			<Icon name="clock" size={15} />
			<span>{count}</span>
			<Icon name="chevronDown" size={14} />
		{/snippet}
		{#snippet children()}
			<div class="wf-editor"><DaysEditor {days} {ondays} /></div>
		{/snippet}
	</Popover>
</span>
<span class="phone-only">
	<button type="button" class="wf-chip" aria-haspopup="dialog" aria-label={label} data-testid="wf-days" onclick={() => (open = true)}>
		<Icon name="clock" size={15} />
		<span>{count}</span>
	</button>
</span>
<Sheet bind:open title={t('watch.split.days')} placement="bottom">
	<div class="wf-editor"><DaysEditor {days} {ondays} /></div>
</Sheet>

<style>
	.wf-editor { padding: var(--s-2); }
	.wf-chip {
		display: inline-flex;
		align-items: center;
		gap: var(--s-2);
		min-height: var(--tap);
		padding-inline: var(--s-3);
		border: 0;
		border-radius: var(--r-btn);
		background: var(--surface-2);
		color: var(--text);
		font: var(--t-subhead);
		cursor: pointer;
	}
	.wf-chip:hover { background: var(--surface-3); }
	.wide-only { display: none; }
	@media (min-width: 768px) {
		.wide-only { display: inline-flex; }
		.phone-only { display: none; }
	}
</style>
