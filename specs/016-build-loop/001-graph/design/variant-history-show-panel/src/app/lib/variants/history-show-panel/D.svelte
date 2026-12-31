<!--
	Variant D, ring and grid. One ring carries the completion measure, the arc
	the watched share of the aired episodes, with the same words beside it as
	the other forms. The seasons stand in a two-column grid of cells; the open
	season spans the width and holds its episodes inside the same cell, so the
	episodes stay tied to their row. The mark button and the download link
	close the panel.
-->
<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import SeasonTick from '#lib/mediafiles/SeasonTick.svelte';
	import PanelFrame from './PanelFrame.svelte';
	import PanelSkeleton from './PanelSkeleton.svelte';
	import type { PanelView } from './types.ts';

	let { view }: { view: PanelView } = $props();

	// The ring arc: radius 30, so the circumference the dash array works from.
	const C = 2 * Math.PI * 30;

	// A closed run of odd length ends in one cell that spans the width, so no
	// empty half cell is left beside it. Runs start on a fresh row because the
	// open cell before them spans the width too.
	const wide = $derived.by(() => {
		const set = new Set<number>();
		let run: number[] = [];
		for (const s of view.seasons) {
			if (s.open) {
				if (run.length % 2 === 1) set.add(run[run.length - 1]);
				run = [];
			} else {
				run.push(s.number);
			}
		}
		if (run.length % 2 === 1) set.add(run[run.length - 1]);
		return set;
	});
</script>

<PanelFrame>
	{#if view.loading}
		<PanelSkeleton />
	{:else}
		<div class="hsp-ident">
			{#if view.poster}<img class="hsp-poster" src={view.poster} alt="" />{/if}
			<span class="hsp-name">{view.name}</span>
		</div>
		<div class="hsp-measure">
			<div class="hsp-ring" role="progressbar" aria-label={view.watchedWord} aria-valuemin={0} aria-valuemax={100} aria-valuenow={view.percent}>
				<svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true">
					<circle cx="36" cy="36" r="30" fill="none" stroke="var(--surface-3)" stroke-width="7" />
					<circle
						cx="36"
						cy="36"
						r="30"
						fill="none"
						stroke={view.percent >= 100 ? 'var(--ok)' : 'var(--accent)'}
						stroke-width="7"
						stroke-linecap="round"
						stroke-dasharray="{(view.percent / 100) * C} {C}"
						transform="rotate(-90 36 36)"
					/>
				</svg>
			</div>
			<div class="hsp-mwords">
				<span class="hsp-mwatch">{view.watchedWord}</span>
				{#if view.next}<span class="hsp-mnext">{view.next.word}</span>{/if}
			</div>
		</div>
		<div class="hsp-grid">
			{#each view.seasons as s (s.number)}
				<div class="hsp-cell" class:hsp-open={s.open} class:hsp-wide={!s.open && wide.has(s.number)}>
					<div class="hsp-chead">
						<button type="button" class="hsp-expander" onclick={() => view.toggleSeason(s.number)} aria-expanded={s.open}>
							<span class="hsp-sname">{s.word}</span>
							<span class="hsp-scount">{s.countWord}</span>
							{#if s.label}<span class="hsp-slabel" class:hsp-down={s.downloading}>{s.label}</span>{/if}
						</button>
						<SeasonTick target={view.target} season={s.number} episodes={view.episodes} seasonWord={s.word} name={view.name} poster={view.poster} watched={s.state ?? undefined} />
					</div>
					{#if s.open}
						<div class="hsp-eps">
							{#each s.episodes as e (e.episode)}
								<div class="hsp-ep" class:hsp-next={e.isNext}>
									<span class="hsp-enum">{e.word}</span>
									<span class="hsp-edate">{e.dateWord}</span>
									{#if e.isNext}<span class="hsp-nextup">{view.nextUpWord}</span>{/if}
									<PlayTick
										kind="show"
										target={view.target}
										season={e.season}
										episode={e.episode}
										name={view.name}
										poster={view.poster}
										episodes={view.seasonEpisodes(s.number)}
										pressed={e.watched}
										inrow
										ontick={(on, chosen) => void view.ontick(on, chosen, e)}
									/>
								</div>
							{/each}
						</div>
					{/if}
				</div>
			{/each}
		</div>
		{#if view.next}
			<Button variant="primary" full onclick={view.markNext}>{view.next.markWord}</Button>
		{/if}
		{#if view.linkWord && view.linkHref}
			<a class="hsp-dl" href={view.linkHref}>{view.linkWord}</a>
		{/if}
	{/if}
</PanelFrame>

<style>
	.hsp-ident {
		display: flex;
		align-items: center;
		gap: var(--s-3);
	}
	.hsp-poster {
		flex: none;
		width: 44px;
		aspect-ratio: var(--poster-ratio);
		object-fit: cover;
		border-radius: var(--r-sm);
		display: block;
	}
	.hsp-name {
		font: var(--t-headline);
		font-weight: 600;
		min-width: 0;
	}
	.hsp-measure {
		display: flex;
		align-items: center;
		gap: var(--s-4);
	}
	.hsp-ring {
		flex: none;
		display: grid;
		place-items: center;
	}
	:global([dir='rtl']) .hsp-ring svg {
		transform: scaleX(-1);
	}
	.hsp-mwords {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.hsp-mwatch {
		font: var(--t-callout);
		color: var(--text-muted);
	}
	.hsp-mnext {
		font: var(--t-callout);
		font-weight: 600;
	}
	.hsp-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: var(--s-2);
	}
	/* Phones: one column, so no cell is too narrow for its words. */
	@media (max-width: 767px) {
		.hsp-grid {
			grid-template-columns: 1fr;
		}
	}
	.hsp-cell {
		display: flex;
		flex-direction: column;
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-btn);
		padding: var(--s-2) var(--s-3);
		min-width: 0;
	}
	.hsp-cell.hsp-open {
		grid-column: 1 / -1;
		background: var(--surface-2);
		border-color: transparent;
		padding-bottom: var(--s-1);
	}
	.hsp-cell.hsp-wide {
		grid-column: 1 / -1;
	}
	.hsp-chead {
		display: flex;
		align-items: center;
		gap: var(--s-2);
	}
	.hsp-expander {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--s-1);
		padding: var(--s-1) 0;
		border: 0;
		background: none;
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.hsp-sname {
		font: var(--t-subhead);
		font-weight: 600;
	}
	.hsp-scount {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.hsp-slabel {
		color: var(--text-faint);
		font: var(--t-footnote);
	}
	.hsp-slabel.hsp-down {
		color: var(--accent-text);
	}
	.hsp-eps {
		margin-block-start: var(--s-1);
		border-top: var(--border-w) solid var(--line);
	}
	.hsp-ep {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-1) var(--s-1);
		border-bottom: var(--border-w) solid var(--line);
		font: var(--t-callout);
	}
	.hsp-ep:last-child {
		border-bottom: 0;
	}
	.hsp-ep.hsp-next {
		background: var(--surface-1);
		border-radius: var(--r-sm);
	}
	.hsp-enum {
		flex: 1;
		min-width: 0;
	}
	.hsp-edate {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.hsp-nextup {
		flex: none;
		display: inline-flex;
		align-items: center;
		background: var(--accent-soft);
		color: var(--accent-text);
		height: var(--tag-h);
		padding: var(--tag-pad);
		border-radius: var(--tag-r);
		font: var(--tag-font);
	}
	.hsp-dl {
		text-align: center;
		color: var(--accent-text);
		font: var(--t-callout);
		text-decoration: none;
	}
</style>
