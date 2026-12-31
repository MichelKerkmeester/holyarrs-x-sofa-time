<!--
	Variant A, standing totals. No backdrop: a poster and the name open the
	panel, and a tinted band carries the two whole phrases, the watched count
	big and the next episode beside it, so the person sees where the show
	stands before anything else. The open season is one attached block with
	its episodes inside; closed seasons stay bare rows. The mark button and
	the download link close the panel.
-->
<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import SeasonTick from '#lib/mediafiles/SeasonTick.svelte';
	import PanelFrame from './PanelFrame.svelte';
	import PanelSkeleton from './PanelSkeleton.svelte';
	import type { PanelView } from './types.ts';

	let { view }: { view: PanelView } = $props();
</script>

<PanelFrame>
	{#if view.loading}
		<PanelSkeleton />
	{:else}
		<div class="hsp-ident">
			{#if view.poster}<img class="hsp-poster" src={view.poster} alt="" />{/if}
			<span class="hsp-name">{view.name}</span>
		</div>
		<div class="hsp-band">
			<span class="hsp-count">{view.watchedWord}</span>
			{#if view.next}
				<span class="hsp-divide" aria-hidden="true"></span>
				<span class="hsp-next">{view.next.word}</span>
			{/if}
		</div>
		<ProgressBar value={view.percent} label={view.watchedWord} />
		<div class="hsp-seasons">
			{#each view.seasons as s (s.number)}
				{#if s.open}
					<div class="hsp-block">
						<div class="hsp-srow">
							<button type="button" class="hsp-expander" onclick={() => view.toggleSeason(s.number)} aria-expanded={s.open}>
								<span class="hsp-sname">{s.word}</span>
								<span class="hsp-scount">{s.countWord}</span>
								{#if s.label}<span class="hsp-slabel" class:hsp-down={s.downloading}>{s.label}</span>{/if}
							</button>
							<SeasonTick target={view.target} season={s.number} episodes={view.episodes} seasonWord={s.word} name={view.name} poster={view.poster} watched={s.state ?? undefined} />
						</div>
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
					</div>
				{:else}
					<div class="hsp-srow hsp-bare">
						<button type="button" class="hsp-expander" onclick={() => view.toggleSeason(s.number)} aria-expanded={s.open}>
							<span class="hsp-sname">{s.word}</span>
							<span class="hsp-scount">{s.countWord}</span>
							{#if s.label}<span class="hsp-slabel" class:hsp-down={s.downloading}>{s.label}</span>{/if}
						</button>
						<SeasonTick target={view.target} season={s.number} episodes={view.episodes} seasonWord={s.word} name={view.name} poster={view.poster} watched={s.state ?? undefined} />
					</div>
				{/if}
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
	.hsp-band {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-3);
		border-radius: var(--r-btn);
		background: var(--surface-2);
	}
	.hsp-count {
		flex: 1;
		min-width: 0;
		font: var(--t-title2);
		letter-spacing: var(--t-title2-track);
	}
	.hsp-divide {
		flex: none;
		align-self: stretch;
		border-inline-start: var(--border-w) solid var(--line-strong);
	}
	.hsp-next {
		flex: none;
		font: var(--t-callout);
		font-weight: 600;
	}
	.hsp-seasons {
		display: flex;
		flex-direction: column;
	}
	.hsp-srow {
		display: flex;
		align-items: center;
		gap: var(--s-2);
	}
	.hsp-srow.hsp-bare {
		border-bottom: var(--border-w) solid var(--line);
	}
	.hsp-srow.hsp-bare:last-child {
		border-bottom: 0;
	}
	.hsp-block {
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-btn);
		overflow: hidden;
	}
	.hsp-expander {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: baseline;
		gap: var(--s-2);
		padding: var(--s-2) var(--s-1);
		border: 0;
		background: none;
		color: var(--text);
		font: var(--t-callout);
		text-align: start;
		cursor: pointer;
	}
	.hsp-sname {
		font-weight: 600;
	}
	.hsp-scount {
		color: var(--text-muted);
	}
	.hsp-slabel {
		margin-inline-start: auto;
		color: var(--text-faint);
		font: var(--t-footnote);
	}
	.hsp-slabel.hsp-down {
		color: var(--accent-text);
	}
	.hsp-eps {
		border-top: var(--border-w) solid var(--line);
	}
	.hsp-ep {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-1) var(--s-3);
		border-bottom: var(--border-w) solid var(--line);
		font: var(--t-callout);
	}
	.hsp-ep:last-child {
		border-bottom: 0;
	}
	.hsp-ep.hsp-next {
		background: var(--surface-2);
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
