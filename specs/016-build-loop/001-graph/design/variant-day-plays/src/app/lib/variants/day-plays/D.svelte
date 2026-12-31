<script lang="ts">
	// Form D, side notes: on desktop the quiet notes and the one link stand in
	// their own end column beside the list, the way a history page keeps its tools
	// at the side, and they stay in view while the list scrolls. On a phone they
	// stay under the list. The play count opens the body as one soft band.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { fullDateLabel } from '#lib/mediaservers/month.svelte.ts';
	import Poster from '#lib/ui/Poster.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Frame from './Frame.svelte';
	import Notes from './Notes.svelte';
	import HistoryLink from './HistoryLink.svelte';
	import { useDay, titleKey } from './shared.svelte.ts';
	import { titleHref, itemLine, movieWords, showWords } from './shared.ts';
	import type { DayPlaysProps } from './types.ts';

	let p: DayPlaysProps = $props();

	const day = useDay(p);
	const headTitle = $derived(p.date ? fullDateLabel(p.date) : '');
</script>

<Frame open={!!p.date} title={headTitle} onclose={p.onclose} draw={p.draw ?? 'over'}>
	{#if p.date}
		<div class="split" class:solo={p.draw === 'body'}>
			<div class="list">
				{#if p.plays === 0}
					<p class="empty">{p.monthSource === 'stored' ? t('mediaservers.month.day.erased') : t('mediaservers.month.day.empty')}</p>
				{:else if day.loading}
					<p class="line muted">{t('mediaservers.month.day.loading')}</p>
					<div class="rows">
						{#each Array.from({ length: 3 }, (_, i) => i) as i (i)}
							<div class="row skel">
								<span class="art"><Skeleton shape="poster" /></span>
								<span class="skel-facts"><Skeleton lines={2} /></span>
							</div>
						{/each}
					</div>
				{:else if day.failed}
					<LoadError hasData={false} message={t('mediaservers.month.day.failed')} onretry={day.retry} />
				{:else if day.answer}
					<p class="band">{tn('mediaservers.month.day.plays', day.total)}</p>
					<ul class="rows">
						{#each day.answer.titles as title (titleKey(title))}
							{@const link = titleHref(title)}
							{@const key = titleKey(title)}
							{@const shown = day.expanded[key] ? title.items : title.items.slice(0, 3)}
							<li class="row">
								<span class="art"><Poster src={title.poster || null} name={title.title} /></span>
								<span class="facts">
									<span class="name-row">
										{#if link}<a class="name" href={link}>{title.title || t('mediaservers.month.noTitle')}</a>{:else}<span class="name">{title.title || t('mediaservers.month.noTitle')}</span>{/if}
										{#if title.title_id === 0}<span class="muted small">{t('mediaservers.month.notOnServer')}</span>{/if}
									</span>
									<span class="fact muted">
										{title.kind === 'movie' ? movieWords(title).join(' · ') : showWords(title)}
									</span>
									{#if title.kind === 'show'}
										<ul class="episodes">
											{#each shown as item (item.season + '-' + item.episode + '-' + item.watched_at)}
												<li>{itemLine(item)}</li>
											{/each}
										</ul>
										{#if title.items.length > 3 && !day.expanded[key]}
											<Button size="sm" variant="plain" icon="chevronDown" onclick={() => day.toggle(key)}>{t('mediaservers.month.day.showAll', { n: title.items.length })}</Button>
										{/if}
										{#if title.more_items > 0}<span class="fact muted">{tn('mediaservers.month.day.moreEpisodes', title.more_items)}</span>{/if}
									{/if}
								</span>
							</li>
						{/each}
					</ul>
					{#if day.answer.more_titles > 0}<p class="line muted more">{tn('mediaservers.month.day.moreTitles', day.answer.more_titles)}</p>{/if}
				{/if}
			</div>
			{#if p.draw !== 'body'}
				<footer class="foot">
					<Notes exactDays={p.exactDays} historyEnabled={p.historyEnabled} />
					<HistoryLink date={p.date} />
				</footer>
			{/if}
		</div>
	{/if}
</Frame>

<style>
	.split {
		display: flex;
		flex-direction: column;
		gap: var(--s-5);
	}
	/* Desktop: the notes take their own end column beside the list and stay in
	   view while the list scrolls. A body drawn alone takes the whole width. */
	@media (min-width: 768px) {
		.split:not(.solo) {
			display: grid;
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
			gap: var(--s-5);
			align-items: start;
		}
		.split:not(.solo) .foot {
			position: sticky;
			top: var(--s-2);
		}
	}
	.list {
		min-width: 0;
	}
	.band {
		display: inline-block;
		margin-bottom: var(--s-4);
		padding: var(--s-2) var(--s-3);
		border-radius: var(--r-sm);
		background: var(--surface-2);
		color: var(--text-muted);
		font: var(--t-callout);
		font-variant-numeric: tabular-nums;
	}
	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
	}
	.row {
		display: grid;
		grid-template-columns: var(--s-10) minmax(0, 1fr);
		gap: var(--s-3);
		align-items: start;
		padding: var(--s-2);
		margin-inline: calc(-1 * var(--s-2));
		border-radius: var(--r-sm);
	}
	@media (hover: hover) {
		.row:hover {
			background: color-mix(in srgb, var(--surface-2) 55%, transparent);
		}
	}
	.art {
		width: var(--s-10);
	}
	.facts {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.name-row {
		display: flex;
		align-items: baseline;
		gap: var(--s-2);
		flex-wrap: wrap;
	}
	.name {
		font: var(--t-headline);
	}
	a.name:hover {
		text-decoration: underline;
	}
	.fact {
		font: var(--t-callout);
	}
	.episodes {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		font: var(--t-callout);
		color: var(--text-muted);
	}
	.line {
		margin-bottom: var(--s-3);
	}
	.more {
		margin-top: var(--s-3);
		margin-bottom: 0;
	}
	.empty {
		padding-block: var(--s-6);
	}
	.skel-facts {
		flex: 1;
		min-width: 0;
	}
	.foot {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--s-2);
		min-width: 0;
	}
</style>
