<script lang="ts">
	// Variant D, one status card: the honest sentence sits under the title, and one bordered
	// card holds the whole run. Its first row is the run itself, with the overall bar, the
	// percent and Stop; below it each part is a table-like row with aligned columns, so the
	// way out lives inside the record instead of alone below it.
	import Button from '#lib/ui/Button.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import Card from './Card.svelte';
	import Glyph from './Glyph.svelte';
	import Title from './Title.svelte';
	import { runModel } from './model.ts';
	import type { ImportProgressProps } from './types.ts';

	let { run, lost = false, stopping = false, onstop }: ImportProgressProps = $props();
	const m = $derived(runModel(run));
</script>

<Title title={m.title} short={m.titleShort} />

{#if m.active}<p class="leave">{m.leave}</p>{/if}
{#if lost}<p class="lost" role="status">{m.lostNote}</p>{/if}

<Card>
	<div class="runrow">
		<ProgressBar value={m.percent} label={m.title} size="sm" tone={m.active ? 'accent' : 'neutral'} />
		<span class="pct">{m.percentWord}</span>
		{#if m.active}
			<Button variant="secondary" size="lg" busy={stopping} onclick={() => onstop?.()}>{m.stop}</Button>
		{/if}
	</div>

	<ul class="parts">
		{#each m.rows as r (r.id)}
			<li class="part {r.state}">
				<span class="label">{r.label}</span>
				<span class="line">{r.line}</span>
				<span class="end">
					{#if r.now}<span class="now">{m.now}</span>{:else if r.state === 'done'}<Glyph state="done" />{:else if r.state === 'failed'}<Glyph state="failed" />{/if}
				</span>
				{#if r.error}<span class="err">{r.error}</span>{/if}
			</li>
		{/each}
	</ul>
</Card>

<style>
	.leave {
		margin: 0 0 var(--s-4);
		max-width: 62ch;
		color: var(--text-muted);
		font: var(--t-body);
	}
	.lost {
		margin: 0 0 var(--s-4);
		color: var(--wait-text);
		font: var(--t-callout);
	}
	.runrow {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding-bottom: var(--s-3);
		border-bottom: var(--border-w) solid var(--line);
	}
	.runrow :global(.ui-progress) {
		flex: 1;
		min-width: 0;
	}
	.pct {
		flex: none;
		color: var(--text-muted);
		font: var(--t-headline);
		font-variant-numeric: tabular-nums;
	}
	.runrow :global(.ui-btn) {
		flex: none;
	}
	.parts {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.part {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) auto;
		grid-template-areas:
			'label line end'
			'err err err';
		align-items: center;
		column-gap: var(--s-4);
		row-gap: var(--s-1);
		padding: var(--s-3) 0;
	}
	.part + .part {
		border-top: var(--border-w) solid var(--line);
	}
	.label {
		grid-area: label;
		min-width: 0;
		color: var(--text);
		font: var(--t-headline);
	}
	.part.waiting .label,
	.part.notReached .label {
		color: var(--text-muted);
	}
	.line {
		grid-area: line;
		min-width: 0;
		color: var(--text-muted);
		font: var(--t-subhead);
	}
	.end {
		grid-area: end;
		justify-self: end;
		display: inline-flex;
		align-items: center;
	}
	.now {
		color: var(--accent-text);
		font: var(--t-footnote);
		font-weight: var(--weight-semibold);
	}
	/* Long error words cap at a readable measure; no token fits a text measure. */
	.err {
		grid-area: err;
		max-width: 65ch;
		color: var(--fail-text);
		font: var(--t-subhead);
	}
	/* Phones stack the count words under the name; the state stays at the end. */
	@media (max-width: 767px) {
		.part {
			grid-template-columns: minmax(0, 1fr) auto;
			grid-template-areas:
				'label end'
				'line end'
				'err err';
		}
	}
</style>
