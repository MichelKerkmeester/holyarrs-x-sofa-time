<script lang="ts">
	// Variant E, progress ring: one ring fills clockwise with the percent inside it, the
	// current part is named beside the ring with its count, and the parts sit below as
	// tiles, each with its own sign of life. The ring and its stroke are drawn pictures;
	// no token fits their size, so they take numbers.
	import Button from '#lib/ui/Button.svelte';
	import Glyph from './Glyph.svelte';
	import Title from './Title.svelte';
	import { runModel } from './model.ts';
	import type { ImportProgressProps } from './types.ts';

	let { run, lost = false, stopping = false, onstop }: ImportProgressProps = $props();
	const m = $derived(runModel(run));
	const errors = $derived(m.rows.filter((r) => r.error));

	const R = 52;
	const C = 2 * Math.PI * R;
	const offset = $derived(C * (1 - m.percent / 100));
	const tone = $derived(run.state === 'done' ? 'ok' : run.state === 'failed' ? 'fail' : 'accent');
</script>

<Title title={m.title} short={m.titleShort} />

<div class="top" class:solo={!m.focus}>
	<div class="ring" role="progressbar" aria-valuenow={m.percent} aria-valuemin={0} aria-valuemax={100} aria-label={m.title}>
		<svg viewBox="0 0 120 120" aria-hidden="true">
			<circle class="track" cx="60" cy="60" r={R} />
			<circle class="fill {tone}" cx="60" cy="60" r={R} stroke-dasharray={C} stroke-dashoffset={offset} />
		</svg>
		<span class="pct">{m.percentWord}</span>
	</div>

	{#if m.focus}
		<div class="focus">
			{#if m.focus.now}<p class="kicker">{m.now}</p>{/if}
			<p class="f-label">{m.focus.label}</p>
			<p class="f-line">{m.focus.line}</p>
			{#if m.active}
				<div class="leave">
					<p>{m.leave}</p>
					<Button variant="secondary" size="lg" busy={stopping} onclick={() => onstop?.()}>{m.stop}</Button>
				</div>
			{/if}
			{#if lost}<p class="lost" role="status">{m.lostNote}</p>{/if}
		</div>
	{/if}
</div>

{#if m.active && !m.focus}
	<div class="leave alone">
		<p>{m.leave}</p>
		<Button variant="secondary" size="lg" busy={stopping} onclick={() => onstop?.()}>{m.stop}</Button>
	</div>
{/if}

<ul class="tiles">
	{#each m.rows as r (r.id)}
		<li class="tile {r.state}" class:current={r.id === m.focus?.id}>
			<span class="t-head">
				<span class="t-label">{r.label}</span>
				<Glyph state={r.state} />
			</span>
			<span class="t-line">{r.line}</span>
		</li>
	{/each}
</ul>

{#each errors as r (r.id)}
	<p class="err">
		<Glyph state="failed" />
		<span class="err-text"><span class="err-name">{r.label}</span> {r.error}</span>
	</p>
{/each}

<style>
	.top {
		display: flex;
		align-items: center;
		gap: var(--s-6);
		margin-top: var(--s-2);
	}
	.top.solo {
		justify-content: center;
	}
	.ring {
		position: relative;
		flex: none;
		width: 148px;
		height: 148px;
	}
	.ring svg {
		display: block;
		width: 100%;
		height: 100%;
		transform: rotate(-90deg);
	}
	/* Right to left, the ring fills the other way round. */
	:global([dir='rtl']) .ring svg {
		transform: rotate(-90deg) scaleX(-1);
	}
	.track {
		fill: none;
		stroke: var(--surface-3);
		stroke-width: 10;
	}
	.fill {
		fill: none;
		stroke: var(--accent);
		stroke-width: 10;
		stroke-linecap: round;
		transition:
			stroke-dashoffset var(--dur-slow) var(--ease-out),
			stroke var(--dur) var(--ease-out);
	}
	.fill.ok {
		stroke: var(--ok);
	}
	.fill.fail {
		stroke: var(--fail);
	}
	.pct {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		color: var(--text);
		font: var(--t-title2);
		font-variant-numeric: tabular-nums;
	}
	.focus {
		flex: 1;
		min-width: 0;
	}
	.kicker {
		margin: 0 0 var(--s-1);
		color: var(--accent-text);
		font: var(--t-footnote);
		font-weight: var(--weight-semibold);
	}
	.f-label {
		margin: 0;
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.f-line {
		margin: var(--s-1) 0 0;
		color: var(--text-muted);
		font: var(--t-body);
	}
	/* A failed tile keeps its sign; its words get the full width under the tiles. */
	.err {
		display: flex;
		align-items: flex-start;
		gap: var(--s-2);
		margin: var(--s-3) 0 0;
		color: var(--fail-text);
		font: var(--t-callout);
	}
	.err-name {
		color: var(--text);
		font-weight: var(--weight-semibold);
	}
	/* Long error words cap at a readable measure; no token fits a text measure. */
	.err-text {
		max-width: 65ch;
	}
	.leave {
		display: flex;
		align-items: center;
		gap: var(--s-4);
		margin-top: var(--s-3);
	}
	.leave.alone {
		margin-top: var(--s-4);
	}
	/* Stop stays beside the sentence, so the pair reads as one thought on a wide column. */
	.leave p {
		flex: 0 1 auto;
		min-width: 0;
		margin: 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.leave :global(.ui-btn) {
		flex: none;
	}
	.lost {
		margin: var(--s-2) 0 0;
		color: var(--wait-text);
		font: var(--t-callout);
	}
	.tiles {
		list-style: none;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--s-3);
		margin: var(--s-5) 0 0;
		padding: 0;
	}
	.tile {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
		padding: var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.tile.current {
		border-color: var(--accent);
	}
	.tile.current .t-label {
		color: var(--accent-text);
	}
	.t-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-2);
	}
	.t-label {
		min-width: 0;
		color: var(--text);
		font: var(--t-subhead);
		font-weight: var(--weight-semibold);
	}
	.tile.waiting .t-label,
	.tile.notReached .t-label {
		color: var(--text-muted);
	}
	.t-line {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	@media (max-width: 767px) {
		.top {
			flex-direction: column;
			align-items: stretch;
			gap: var(--s-4);
		}
		.ring {
			width: 120px;
			height: 120px;
			margin-inline: auto;
		}
		.tiles {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.fill {
			transition: none;
		}
	}
</style>
