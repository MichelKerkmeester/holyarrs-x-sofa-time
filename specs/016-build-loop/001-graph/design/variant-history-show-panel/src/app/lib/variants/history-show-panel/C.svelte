<!--
	Variant C, dense folds. No backdrop: one compact line carries the poster,
	the name and the count, and the next episode sits beside the bar. Each
	season folds its episodes into one dense row whose second line is a strip
	of one segment per aired episode, green when watched and red for the next
	one. The open season folds out under its row in the same tinted block. The
	mark button and the download link close the panel.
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
			<span class="hsp-count">{view.watchedWord}</span>
		</div>
		<div class="hsp-coderow">
			{#if view.next}<span class="hsp-next">{view.next.word}</span>{/if}
			<div class="hsp-bar"><ProgressBar value={view.percent} label={view.watchedWord} size="sm" /></div>
		</div>
		<div class="hsp-seasons">
			{#each view.seasons as s (s.number)}
				<div class="hsp-season" class:hsp-open={s.open}>
					<div class="hsp-srow">
						<button type="button" class="hsp-expander" onclick={() => view.toggleSeason(s.number)} aria-expanded={s.open}>
							<span class="hsp-sname">{s.word}</span>
							<span class="hsp-scount">{s.countWord}</span>
							{#if s.label}<span class="hsp-slabel" class:hsp-down={s.downloading}>{s.label}</span>{/if}
						</button>
						<SeasonTick target={view.target} season={s.number} episodes={view.episodes} seasonWord={s.word} name={view.name} poster={view.poster} watched={s.state ?? undefined} />
					</div>
					{#if s.total > 0}
						<div class="hsp-strip" aria-hidden="true">
							{#each view.seasonEpisodes(s.number) as e (e.episode)}
								<span class="hsp-seg" class:hsp-on={view.watchedOf(e)} class:hsp-next={!!view.next && e.season === view.next.season && e.episode === view.next.episode}></span>
							{/each}
						</div>
					{/if}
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
		gap: var(--s-2);
	}
	.hsp-poster {
		flex: none;
		width: 32px;
		aspect-ratio: var(--poster-ratio);
		object-fit: cover;
		border-radius: var(--r-sm);
		display: block;
	}
	.hsp-name {
		flex: 1;
		min-width: 0;
		font: var(--t-callout);
		font-weight: 600;
	}
	.hsp-count {
		flex: none;
		color: var(--text-muted);
		font: var(--t-footnote);
		text-align: end;
	}
	.hsp-coderow {
		display: flex;
		align-items: center;
		gap: var(--s-2);
	}
	.hsp-next {
		flex: none;
		font: var(--t-footnote);
		font-weight: 600;
	}
	.hsp-bar {
		flex: 1;
		min-width: 0;
	}
	.hsp-seasons {
		display: flex;
		flex-direction: column;
	}
	.hsp-season {
		border-bottom: var(--border-w) solid var(--line);
	}
	.hsp-season:last-child {
		border-bottom: 0;
	}
	.hsp-season.hsp-open {
		border-bottom: 0;
		border-radius: var(--r-btn);
		background: var(--surface-2);
		margin-block: var(--s-1);
	}
	.hsp-srow {
		display: flex;
		align-items: center;
		gap: var(--s-2);
	}
	.hsp-expander {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: baseline;
		gap: var(--s-2);
		padding: var(--s-1) var(--s-1);
		border: 0;
		background: none;
		color: var(--text);
		font: var(--t-subhead);
		text-align: start;
		cursor: pointer;
	}
	.hsp-sname {
		font-weight: 600;
	}
	.hsp-scount {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.hsp-slabel {
		margin-inline-start: auto;
		color: var(--text-faint);
		font: var(--t-footnote);
	}
	.hsp-slabel.hsp-down {
		color: var(--accent-text);
	}
	.hsp-strip {
		display: flex;
		gap: var(--border-w);
		padding: 0 var(--s-1) var(--s-1);
	}
	.hsp-seg {
		flex: 1;
		min-width: 0;
		block-size: var(--s-1);
		border-radius: var(--r-pill);
		background: var(--surface-3);
	}
	.hsp-seg.hsp-on {
		background: var(--ok);
	}
	.hsp-seg.hsp-next {
		background: var(--accent);
	}
	.hsp-eps {
		padding-inline: var(--s-1);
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
