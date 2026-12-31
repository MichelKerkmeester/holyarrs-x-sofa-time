<script lang="ts">
	// The episode rows of the part page, one quiet form every variant can
	// carry in its body: number, name, the next-up word, the air day and the
	// watched tick. The real page passes its own body instead.
	import Icon from '#lib/ui/Icon.svelte';
	import { date } from '#lib/core/format.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { EpisodeItem } from './types.ts';

	let {
		episodes = [],
		nextUp = null,
		seasonNumber = 0,
		ontick
	}: {
		episodes?: EpisodeItem[];
		nextUp?: number | null;
		seasonNumber?: number;
		ontick?: (key: string | number) => void;
	} = $props();
</script>

<ul class="vsc-eps">
	{#each episodes as ep (ep.key)}
		<li class="vsc-ep">
			<span class="vsc-num" aria-hidden="true">{ep.number}</span>
			<span class="vsc-epname">{ep.name}</span>
			<span class="vsc-meta2">
				{#if nextUp !== null && Number(ep.number) === nextUp}
					<span class="vsc-chip">{t('mediafiles.titleWatched.nextUpChip')}</span>
				{/if}
				<span class="vsc-epmeta">{ep.when ? date(ep.when) : ''}</span>
			</span>
			{#if ontick}
				<button
					type="button"
					class="vsc-eptick"
					class:vsc-watched={ep.watched}
					aria-label={t('discover.titleWatched.markEpisode', { season: seasonNumber, episode: ep.number })}
					onclick={() => ontick(ep.key)}
				>
					<span class="vsc-ring" aria-hidden="true">{#if ep.watched}<Icon name="check" size={12} />{/if}</span>
				</button>
			{:else}
				<span class="vsc-ring vsc-view" class:vsc-watched={ep.watched} aria-hidden="true">{#if ep.watched}<Icon name="check" size={12} />{/if}</span>
			{/if}
		</li>
	{/each}
</ul>

<style>
	.vsc-eps { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
	.vsc-ep { display: flex; align-items: center; gap: var(--s-3); padding: var(--s-1) 0; min-width: 0; }
	.vsc-ep + .vsc-ep { border-top: var(--border-w) solid var(--line); }
	.vsc-num { flex: none; width: var(--s-8); color: var(--text-muted); font: var(--t-footnote); text-align: center; font-variant-numeric: tabular-nums; }
	.vsc-epname { flex: 1; min-width: 0; font: var(--t-callout); overflow-wrap: break-word; }
	.vsc-chip {
		flex: none; display: inline-flex; align-items: center;
		height: var(--tag-h); padding: var(--tag-pad); border-radius: var(--tag-r);
		background: var(--surface-3); color: var(--text-muted); font: var(--tag-font); white-space: nowrap;
	}
	.vsc-epmeta { flex: none; color: var(--text-muted); font: var(--t-footnote); white-space: nowrap; }
	.vsc-meta2 { display: contents; }
	.vsc-eptick { flex: none; display: inline-grid; place-items: center; width: var(--tap); height: var(--tap); padding: 0; border: 0; border-radius: 50%; background: none; color: var(--text-on-red); cursor: pointer; }
	.vsc-eptick:hover .vsc-ring { border-color: var(--ok); }
	.vsc-eptick:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.vsc-ring { display: inline-grid; place-items: center; width: var(--s-6); height: var(--s-6); border: calc(var(--border-w) * 2) solid var(--line-strong); border-radius: 50%; color: var(--text-on-red); }
	.vsc-ring.vsc-view { width: var(--s-6); height: var(--s-6); }
	.vsc-ring.vsc-watched, .vsc-eptick.vsc-watched .vsc-ring { background: var(--ok); border-color: var(--ok); }
	/* On a phone the row takes two lines: the name and the tick on the first,
	   the chip and the air day indented under the name on the second. */
	@media (max-width: 767px) {
		.vsc-ep { flex-wrap: wrap; row-gap: var(--s-1); }
		.vsc-eptick, .vsc-ring.vsc-view { order: 2; }
		.vsc-meta2 { order: 3; display: flex; align-items: center; gap: var(--s-2); flex: 1 1 100%; margin-inline-start: calc(var(--s-8) + var(--s-3)); }
	}
</style>
