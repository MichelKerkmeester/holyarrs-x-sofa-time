<script lang="ts">
	// Variant A, one title at a time: the staged title stands large with its
	// ten values under its name, and a filmstrip of the whole queue below
	// brings any title forward with one click. After a save the title now at
	// the same place takes the stage, so rating keeps one calm rhythm. On a
	// narrow list the stage keeps Rate, which opens the score sheet.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Frame from './Frame.svelte';
	import Facts from './Facts.svelte';
	import Values from './Values.svelte';
	import RateSheet from './RateSheet.svelte';
	import { stillController } from './controller.svelte.ts';
	import { keyOf, nameOf, type StillToRateProps } from './types.ts';

	let { data, onscore, onrate, onmore, onretry }: StillToRateProps = $props();

	let root = $state<HTMLElement>();
	const c = stillController({ injected: data, callbacks: { onscore, onrate, onmore, onretry }, root: () => root, focusAt: () => 0 });
	const view = $derived(c.view);

	// The staged title: the one the strip brought forward, else the first of the queue.
	let stageKey = $state('');
	let stageAt = $state(0);
	const staged = $derived(view.items.find((i) => keyOf(i) === stageKey) ?? view.items[Math.min(stageAt, view.items.length - 1)]);
	const stagedKey = $derived(staged ? keyOf(staged) : '');

	function pick(at: number) {
		stageAt = at;
		stageKey = keyOf(view.items[at]);
	}
</script>

<div class="root" bind:this={root} data-still-root>
	<Frame {view} onretry={c.retry} onmore={c.more}>
		{#if staged}
			<div class="wrap">
				<div class="stage" data-still-row>
					<a class="ident" href={to(`/title/${staged.kind}/${staged.tmdb_id}`)}>
						<span class="art"><Poster src={staged.poster} name={staged.name} /></span>
						<span class="text">
							<span class="nm">{nameOf(staged)}</span>
							<Facts item={staged} />
						</span>
					</a>
					<div class="acts">
						<span class="only-wide"><Values item={staged} busy={view.busy === stagedKey} onpick={(n) => c.press(staged, n)} skin="keys" /></span>
						<span class="only-narrow">
							<Button variant="secondary" size="sm" data-rate disabled={view.busy === stagedKey} onclick={() => c.rate(staged)}>{t('requests.ratings.stillRate')}</Button>
						</span>
					</div>
				</div>
				{#if view.items.length > 1}
					<div class="strip">
						{#each view.items as item, at (keyOf(item))}
							<div
								class="cell"
								class:on={keyOf(item) === stagedKey}
								role="button"
								tabindex="0"
								aria-current={keyOf(item) === stagedKey ? 'true' : undefined}
								onclick={() => pick(at)}
								onkeydown={(e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										e.preventDefault();
										pick(at);
									}
								}}
							>
								<span class="cell-art"><Poster src={item.poster} name={item.name} /></span>
								<span class="cell-nm">{nameOf(item)}</span>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</Frame>
</div>
<RateSheet {c} />

<style>
	.root {
		container-type: inline-size;
		display: grid;
		gap: var(--s-4);
		align-content: start;
	}
	.wrap {
		display: grid;
		gap: var(--s-3);
		min-width: 0;
	}
	.stage {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: var(--s-4);
		row-gap: var(--s-3);
		align-items: start;
	}
	.ident {
		grid-column: 1 / -1;
		display: flex;
		align-items: flex-start;
		gap: var(--s-4);
		min-width: 0;
		color: var(--text);
		text-decoration: none;
	}
	.art {
		width: calc(var(--s-16) * 2);
		flex: none;
	}
	.text {
		display: grid;
		gap: var(--s-1);
		min-width: 0;
		align-content: start;
	}
	.nm {
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
		overflow-wrap: anywhere;
	}
	.acts {
		grid-column: 2;
		min-width: 0;
	}
	.only-wide {
		display: block;
	}
	.only-narrow {
		display: none;
	}
	.strip {
		display: flex;
		gap: var(--s-2);
		overflow-x: auto;
		padding: var(--s-2);
	}
	.cell {
		flex: none;
		width: calc(var(--s-16) + var(--s-2));
		display: grid;
		gap: var(--s-1);
		align-content: start;
		justify-items: stretch;
		cursor: pointer;
		border-radius: var(--r-sm);
	}
	.cell-art {
		display: block;
		border-radius: var(--r-sm);
	}
	.cell-nm {
		color: var(--text-muted);
		font: var(--t-caption);
		overflow-wrap: anywhere;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.cell.on .cell-nm {
		color: var(--accent-text);
	}
	.cell.on .cell-art {
		outline: var(--border-w) solid var(--accent);
		outline-offset: var(--s-1);
	}
	.cell:focus-visible {
		outline: none;
	}
	.cell:focus-visible .cell-art {
		box-shadow: var(--focus-ring);
	}
	@container (max-width: 819px) {
		.only-wide {
			display: none;
		}
		.only-narrow {
			display: block;
		}
		/* On a narrow list the stage is one row: poster, name, Rate at the end. */
		.stage {
			display: flex;
			align-items: center;
			gap: var(--s-3);
		}
		.ident {
			flex: 1;
			align-items: center;
		}
		.acts {
			flex: none;
		}
		.art {
			width: var(--s-16);
		}
	}
	/* The phone top bar of the page stands directly above, so the list keeps a little air under it. */
	@media (max-width: 767px) {
		.root {
			padding-block-start: var(--s-3);
		}
	}
</style>
