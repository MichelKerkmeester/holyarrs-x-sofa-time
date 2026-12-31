<script lang="ts">
	import type { Snippet } from 'svelte';
	import TickShell from './TickShell.svelte';
	import InlineAsk from './InlineAsk.svelte';
	import type { TickView, WatchedTickProps } from './types.ts';

	let { props, children: renderMark }: {
		props: WatchedTickProps;
		children: Snippet<[TickView, boolean]>;
	} = $props();
</script>

<TickShell {props}>
	{#snippet children(view: TickView)}
		{@const partial = view.seasonState === 'some'}
		{@const attrs = {
			'data-testid': 'play-tick',
			'data-kind': props.kind,
			'data-season': props.season,
			'data-episode': props.episode ?? 0
		}}
		<span class="anchor" class:art={!props.inrow}>
			{#snippet face()}
				<span class="face" aria-hidden="true">
					{@render renderMark(view, partial)}
				</span>
			{/snippet}
			{#if props.readonly}
				<span {...attrs} class="hit" role="img" aria-label={view.label}>
					{@render face()}
				</span>
			{:else}
				<button
					{...attrs}
					type="button"
					class="hit"
					aria-label={view.label}
					aria-pressed={partial ? 'mixed' : view.on}
					aria-busy={view.wait || undefined}
					aria-disabled={view.wait || undefined}
					onclick={view.press}
				>
					{@render face()}
					{#if view.wait}<span class="saving" aria-hidden="true"></span>{/if}
				</button>
			{/if}
			{#if view.asking}
				<span class="question"><InlineAsk {view} /></span>
			{/if}
		</span>
	{/snippet}
</TickShell>

<style>
	.anchor {
		--ink: var(--text-muted);
		--paper: var(--surface-1);
		--edge: var(--line-strong);
		--positive: var(--ok-text);
		--wash: color-mix(in srgb, var(--ok-text) 13%, var(--surface-1));
		position: relative;
		display: grid;
		flex: none;
	}
	.art {
		position: absolute;
		inset-block-start: var(--s-1);
		inset-inline-end: var(--s-1);
		--ink: var(--on-art);
		--paper: var(--on-art-scrim);
		--edge: var(--on-art-muted);
		--positive: var(--ok-on-art);
		--wash: var(--on-art-scrim);
	}
	.hit {
		position: relative;
		display: grid;
		place-items: center;
		min-inline-size: var(--tap);
		min-block-size: var(--tap);
		padding: 0;
		border: 0;
		border-radius: var(--r-btn);
		background: transparent;
		color: var(--ink);
	}
	button.hit { cursor: pointer; }
	button:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.face {
		display: grid;
		place-items: center;
		transition: transform var(--dur-fast) var(--ease-out);
	}
	@media (hover: hover) {
		button:not([aria-disabled]):hover {
			background: var(--surface-2);
			--ink: var(--text);
		}
		.art button:not([aria-disabled]):hover {
			background: var(--on-art-fill);
			--ink: var(--on-art);
		}
	}
	button:not([aria-disabled]):active .face { transform: scale(.92); }
	button[aria-disabled] { cursor: progress; }
	button[aria-busy] .face { visibility: hidden; }
	.saving {
		position: absolute;
		inline-size: var(--s-5);
		block-size: var(--s-5);
		border: calc(2 * var(--border-w)) solid var(--edge);
		border-block-start-color: var(--positive);
		border-inline-end-color: var(--positive);
		border-radius: var(--r-pill);
		animation: spin calc(3 * var(--dur)) linear infinite;
	}
	@keyframes spin { to { transform: rotate(1turn); } }
	@media (prefers-reduced-motion: reduce) {
		.saving { animation: none; }
		.face { transition: none; }
	}
	.question {
		position: absolute;
		inset-block-start: calc(100% + var(--s-1));
		inset-inline-end: 0;
		z-index: 2;
	}
</style>
