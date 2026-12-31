<script lang="ts">
	// Variant C, words first: one large calm sentence names what is moving now, with its
	// count. The percent stays small beside a thin bar, Stop shares the leave row, and the
	// other parts wait below as quiet chips, each with its own words.
	import Button from '#lib/ui/Button.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import Glyph from './Glyph.svelte';
	import Title from './Title.svelte';
	import { runModel } from './model.ts';
	import type { ImportProgressProps } from './types.ts';

	let { run, lost = false, stopping = false, onstop }: ImportProgressProps = $props();
	const m = $derived(runModel(run));
</script>

<Title title={m.title} short={m.titleShort} />

{#if m.focus}
	<div class="hero">
		{#if m.focus.now}<p class="kicker">{m.now}</p>{/if}
		<p class="hero-label">{m.focus.label}</p>
		<p class="hero-line">{m.focus.line}</p>
		{#if m.focus.error}<p class="err">{m.focus.error}</p>{/if}
	</div>
{/if}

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

<ul class="quiet">
	{#each m.rows as r (r.id)}
		{#if r.id !== m.focus?.id}
			<li class="qchip {r.state}">
				<span class="q-top">
					{#if r.state === 'done'}<Glyph state="done" />{/if}
					<span class="q-label">{r.label}</span>
					<span class="q-line">{r.line}</span>
					{#if r.now}<span class="now">{m.now}</span>{/if}
				</span>
				{#if r.error}<span class="err">{r.error}</span>{/if}
			</li>
		{/if}
	{/each}
</ul>

<style>
	.hero {
		margin-top: var(--s-2);
	}
	.kicker {
		margin: 0 0 var(--s-1);
		color: var(--accent-text);
		font: var(--t-footnote);
		font-weight: var(--weight-semibold);
	}
	.hero-label {
		margin: 0;
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
		text-wrap-style: balance;
	}
	.hero-line {
		margin: var(--s-1) 0 0;
		color: var(--text-muted);
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	/* Long error words cap at a readable measure; no token fits a text measure. */
	.err {
		max-width: 65ch;
		margin: var(--s-2) 0 0;
		color: var(--fail-text);
		font: var(--t-callout);
	}
	.overall {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		margin-top: var(--s-4);
	}
	.overall :global(.ui-progress) {
		flex: 1;
		min-width: 0;
	}
	.pct {
		flex: none;
		color: var(--text-muted);
		font: var(--t-callout);
		font-variant-numeric: tabular-nums;
	}
	.leave {
		display: flex;
		align-items: center;
		gap: var(--s-4);
		margin-top: var(--s-3);
	}
	/* No card bounds this row, so Stop stays beside the sentence instead of floating at the far edge. */
	.leave p {
		flex: 0 1 auto;
		min-width: 0;
		margin: 0;
		color: var(--text-muted);
		font: var(--t-body);
	}
	.leave :global(.ui-btn) {
		flex: none;
	}
	.lost {
		margin: var(--s-2) 0 0;
		color: var(--wait-text);
		font: var(--t-callout);
	}
	.quiet {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: var(--s-2);
		margin: var(--s-4) 0 0;
		padding: 0;
	}
	.qchip {
		display: inline-flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--s-1);
		max-width: 100%;
		padding: var(--s-1) var(--s-3);
		border-radius: var(--r-btn);
		background: var(--surface-2);
	}
	/* The name and count share one row; an error always gets its own line under them. */
	.q-top {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--s-1) var(--s-2);
		min-width: 0;
	}
	.q-label {
		color: var(--text);
		font: var(--t-subhead);
		font-weight: var(--weight-semibold);
	}
	.qchip.waiting .q-label,
	.qchip.notReached .q-label {
		color: var(--text-muted);
	}
	.q-line {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.now {
		color: var(--accent-text);
		font: var(--t-footnote);
		font-weight: var(--weight-semibold);
	}
	.qchip .err {
		margin: 0;
		font: var(--t-footnote);
	}
</style>
