<script lang="ts">
	// Variant B, a bar per part: every part is a row with its own thin bar under its count
	// words, so the parallel truths stay scannable. One slim overall row on top carries the
	// percent and Stop; the leave line sits with it.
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

<Card>
	<div class="zone">
		<div class="overall">
			<ProgressBar value={m.percent} label={m.title} size="sm" tone={m.active ? 'accent' : 'neutral'} />
			<span class="pct">{m.percentWord}</span>
			{#if m.active}
				<Button variant="secondary" size="lg" busy={stopping} onclick={() => onstop?.()}>{m.stop}</Button>
			{/if}
		</div>
		{#if m.active}
			<p class="leave">{m.leave}</p>
		{/if}
		{#if lost}<p class="lost" role="status">{m.lostNote}</p>{/if}
	</div>

	<ul class="parts">
		{#each m.rows as r (r.id)}
			<li class="part {r.state}">
				<div class="head">
					<span class="label">{r.label}</span>
					<span class="state">
						{#if r.now}<span class="now">{m.now}</span>{:else if r.state === 'failed'}<Glyph state="failed" />{/if}
					</span>
				</div>
				<ProgressBar value={r.percent} label={r.label} size="sm" tone={r.state === 'running' ? 'accent' : 'neutral'} />
				<span class="line">{r.line}</span>
				{#if r.error}<span class="err">{r.error}</span>{/if}
			</li>
		{/each}
	</ul>
</Card>

<style>
	.overall {
		display: flex;
		align-items: center;
		gap: var(--s-3);
	}
	.overall :global(.ui-progress) {
		flex: 1;
		min-width: 0;
	}
	.pct {
		flex: none;
		color: var(--text-muted);
		font: var(--t-headline);
		font-variant-numeric: tabular-nums;
	}
	.overall :global(.ui-btn) {
		flex: none;
	}
	.zone {
		padding-bottom: var(--s-3);
		border-bottom: var(--border-w) solid var(--line);
	}
	.leave {
		margin: var(--s-3) 0 0;
		color: var(--text-muted);
		font: var(--t-body);
	}
	.lost {
		margin: var(--s-2) 0 0;
		color: var(--wait-text);
		font: var(--t-callout);
	}
	.parts {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.part {
		padding: var(--s-3) 0;
	}
	.part + .part {
		border-top: var(--border-w) solid var(--line);
	}
	.head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--s-3);
	}
	.label {
		min-width: 0;
		color: var(--text);
		font: var(--t-headline);
	}
	.part.waiting .label,
	.part.notReached .label {
		color: var(--text-muted);
	}
	.state {
		flex: none;
		display: inline-flex;
		align-items: center;
	}
	.now {
		color: var(--accent-text);
		font: var(--t-footnote);
		font-weight: var(--weight-semibold);
	}
	.part :global(.ui-progress) {
		margin-top: var(--s-2);
	}
	.line {
		display: block;
		margin-top: var(--s-2);
		color: var(--text-muted);
		font: var(--t-subhead);
	}
	/* Long error words cap at a readable measure; no token fits a text measure. */
	.err {
		display: block;
		max-width: 65ch;
		margin-top: var(--s-1);
		color: var(--fail-text);
		font: var(--t-subhead);
	}
</style>
