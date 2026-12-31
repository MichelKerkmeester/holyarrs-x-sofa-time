<script lang="ts">
	// Variant A, named steps: the run reads as a short journey of named stages. The eye
	// catches the step line first; each stage keeps its own count words, and one slim
	// overall bar with the leave line and Stop sits beneath.
	import Button from '#lib/ui/Button.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import Card from './Card.svelte';
	import Glyph from './Glyph.svelte';
	import Title from './Title.svelte';
	import { runModel } from './model.ts';
	import type { ImportProgressProps } from './types.ts';

	let { run, lost = false, stopping = false, onstop }: ImportProgressProps = $props();
	const m = $derived(runModel(run));
	const errors = $derived(m.rows.filter((r) => r.error));
</script>

<Title title={m.title} short={m.titleShort} />

<Card>
	<ol class="steps">
		{#each m.rows as r (r.id)}
			<li class="step {r.state}">
				<span class="top" aria-hidden="true">
					<span class="seg before"></span>
					<span class="mark"><Glyph state={r.state} /></span>
					<span class="seg after"></span>
				</span>
				<span class="text">
					<span class="label">{r.label}{#if r.now}<span class="now">{m.now}</span>{/if}</span>
					<span class="line">{r.line}</span>
				</span>
			</li>
		{/each}
	</ol>

	{#each errors as r (r.id)}
		<p class="err">
			<Glyph state="failed" />
			<span class="err-text"><span class="err-name">{r.label}</span> {r.error}</span>
		</p>
	{/each}

	<div class="overall">
		<ProgressBar value={m.percent} label={m.title} size="sm" tone={m.active ? 'accent' : 'neutral'} />
		<span class="pct">{m.percentWord}</span>
	</div>

	{#if m.active}
		<div class="leave">
			<p>{m.leave}</p>
			<Button variant="secondary" size="lg" busy={stopping} onclick={() => onstop?.()}>{m.stop}</Button>
		</div>
	{/if}
	{#if lost}<p class="lost" role="status">{m.lostNote}</p>{/if}
</Card>

<style>
	.steps {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: minmax(0, 1fr);
	}
	.step {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-2);
		min-width: 0;
		text-align: center;
	}
	.top {
		display: flex;
		align-items: center;
		width: 100%;
	}
	.seg {
		flex: 1 1 0;
		height: var(--border-w);
		background: var(--line);
	}
	.step:first-child .seg.before,
	.step:last-child .seg.after {
		visibility: hidden;
	}
	.mark {
		flex: none;
		display: inline-flex;
		padding-inline: var(--s-2);
	}
	.text {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-1);
		min-width: 0;
		padding-inline: var(--s-2);
	}
	.label {
		color: var(--text);
		font: var(--t-callout);
		font-weight: var(--weight-semibold);
	}
	.step.waiting .label,
	.step.notReached .label {
		color: var(--text-muted);
	}
	.now {
		margin-inline-start: var(--s-1);
		color: var(--accent-text);
		font: var(--t-footnote);
		font-weight: var(--weight-semibold);
	}
	.line {
		color: var(--text-muted);
		font: var(--t-subhead);
	}
	/* A failed step keeps the rail clean; its words get the full width under it. */
	.err {
		display: flex;
		align-items: flex-start;
		gap: var(--s-2);
		margin: var(--s-3) 0 0;
		color: var(--fail-text);
		font: var(--t-subhead);
	}
	.err-name {
		color: var(--text);
		font-weight: var(--weight-semibold);
	}
	/* Long error words cap at a readable measure; no token fits a text measure. */
	.err-text {
		max-width: 65ch;
	}
	.overall {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		margin-top: var(--s-4);
		padding-top: var(--s-4);
		border-top: var(--border-w) solid var(--line);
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
	.leave {
		display: flex;
		align-items: center;
		gap: var(--s-4);
		margin-top: var(--s-3);
	}
	.leave p {
		flex: 1;
		min-width: 0;
		margin: 0;
		color: var(--text-muted);
		font: var(--t-body);
	}
	.leave :global(.ui-btn) {
		flex: none;
	}
	.lost {
		margin: var(--s-3) 0 0;
		color: var(--wait-text);
		font: var(--t-callout);
	}
	/* Phones read the steps downward, the rail on the start side. The rail stays
	   continuous: the air between steps sits inside each text block, not between cells. */
	@media (max-width: 767px) {
		.steps {
			grid-auto-flow: row;
		}
		.step {
			flex-direction: row;
			align-items: stretch;
			gap: var(--s-3);
			text-align: start;
		}
		.top {
			flex-direction: column;
			width: auto;
		}
		.seg {
			width: var(--border-w);
			height: auto;
			min-height: var(--s-2);
		}
		.mark {
			padding-inline: 0;
			padding-block: var(--s-2);
		}
		.text {
			align-items: flex-start;
			justify-content: center;
			padding-block: var(--s-2);
			padding-inline: 0;
			text-align: start;
		}
	}
</style>
