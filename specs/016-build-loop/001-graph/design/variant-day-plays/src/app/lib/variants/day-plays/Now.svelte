<script lang="ts">
	// The present form of the day sheet, drawn on the shared props so it can stand
	// beside the five forms on the part page with the same data. The markup and the
	// look are the present component's own.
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
	import { titleHref, itemLine } from './shared.ts';
	import type { DayPlaysProps } from './types.ts';

	let p: DayPlaysProps = $props();

	const day = useDay(p);
	const headTitle = $derived(p.date ? fullDateLabel(p.date) : '');
</script>

<Frame open={!!p.date} title={headTitle} onclose={p.onclose} draw={p.draw ?? 'over'}>
	{#snippet footer()}
		<div class="foot">
			<Notes exactDays={p.exactDays} historyEnabled={p.historyEnabled} />
			<HistoryLink date={p.date} />
		</div>
	{/snippet}
	{#if p.date}
		{#if p.plays === 0}
			<p class="line">{p.monthSource === 'stored' ? t('mediaservers.month.day.erased') : t('mediaservers.month.day.empty')}</p>
		{:else if day.loading}
			<p class="line muted">{t('mediaservers.month.day.loading')}</p>
			<div class="rows">
				{#each Array.from({ length: 3 }, (_, i) => i) as i (i)}
					<div class="row-skel"><span class="art"><Skeleton shape="poster" /></span><Skeleton lines={2} /></div>
				{/each}
			</div>
		{:else if day.failed}
			<LoadError hasData={false} message={t('mediaservers.month.day.failed')} onretry={day.retry} />
		{:else if day.answer}
			<p class="line muted">{tn('mediaservers.month.day.plays', day.total)}</p>
			<ul class="rows">
				{#each day.answer.titles as title (titleKey(title))}
					{@const link = titleHref(title)}
					{@const shown = day.expanded[titleKey(title)] ? title.items : title.items.slice(0, 3)}
					<li class="title-row">
						<div class="art">
							<Poster src={title.poster || null} name={title.title} />
						</div>
						<div class="facts">
							<span class="name-row">
								{#if link}<a class="name" href={link}>{title.title || t('mediaservers.month.noTitle')}</a>{:else}<span class="name">{title.title || t('mediaservers.month.noTitle')}</span>{/if}
								{#if title.title_id === 0}<span class="muted small">{t('mediaservers.month.notOnServer')}</span>{/if}
							</span>
							{#if title.kind === 'movie'}
								<span class="muted small">{t('mediaservers.month.day.movie')}{title.plays > 1 ? ` · ${t('mediaservers.month.day.times', { n: title.plays })}` : ''}</span>
							{:else}
								<span class="muted small">{tn('mediaservers.month.episodeCount', title.plays)}</span>
								<ul class="episodes">
									{#each shown as item (item.season + '-' + item.episode + '-' + item.watched_at)}
										<li>{itemLine(item)}</li>
									{/each}
								</ul>
								{#if title.items.length > 3 && !day.expanded[titleKey(title)]}
									<Button size="sm" variant="plain" onclick={() => day.toggle(titleKey(title))}>{t('mediaservers.month.day.showAll', { n: title.items.length })}</Button>
								{/if}
								{#if title.more_items > 0}<span class="muted small">{tn('mediaservers.month.day.moreEpisodes', title.more_items)}</span>{/if}
							{/if}
						</div>
					</li>
				{/each}
			</ul>
			{#if day.answer.more_titles > 0}<p class="line muted">{tn('mediaservers.month.day.moreTitles', day.answer.more_titles)}</p>{/if}
		{/if}
	{/if}
</Frame>

<style>
	.line {
		margin-bottom: var(--s-3);
	}
	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	.name-row {
		display: flex;
		align-items: baseline;
		gap: var(--s-2);
		flex-wrap: wrap;
	}
	.row-skel {
		display: flex;
		gap: var(--s-3);
		align-items: flex-start;
	}
	.row-skel :global(.stack) {
		flex: 1;
	}
	.title-row {
		display: flex;
		gap: var(--s-3);
		align-items: flex-start;
	}
	.art {
		width: var(--s-10);
		flex: none;
	}
	.facts {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.name {
		font: var(--t-headline);
	}
	a.name:hover {
		text-decoration: underline;
	}
	.episodes {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		font: var(--t-callout);
		color: var(--text-muted);
	}
	.foot {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--s-2);
		width: 100%;
	}
</style>
