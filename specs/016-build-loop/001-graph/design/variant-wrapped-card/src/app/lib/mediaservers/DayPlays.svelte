<script lang="ts">
	// The plays of one day, in a sheet. An empty day sends no request.
	// A stored month has no plays left, so its empty days say the plays were erased.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { to, detailPath } from '#lib/core/paths.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { dayState, loadDay, fullDateLabel, type DayTitle } from './month.svelte.ts';

	let {
		date,
		plays,
		monthSource,
		historyEnabled,
		exactDays,
		tz,
		onclose,
		onstale
	}: {
		date: string | null;
		plays: number;
		monthSource: 'plays' | 'stored';
		historyEnabled: boolean;
		exactDays: boolean;
		tz: string;
		onclose: () => void;
		onstale: () => void;
	} = $props();

	let expanded = $state<Record<string, boolean>>({});
	let staleFor = $state<string | null>(null);

	// A day with plays loads them; an empty day shows its line without a request.
	$effect(() => {
		if (date && plays > 0) void loadDay(date, tz);
	});
	$effect(() => {
		date;
		expanded = {};
		staleFor = null;
	});
	// The day answer disagrees with the tile: the month changed under us, so reload it.
	$effect(() => {
		const a = dayState.answer;
		if (date && a && a.date === date && a.total !== plays && staleFor !== date) {
			staleFor = date;
			onstale();
		}
	});

	const answer = $derived(dayState.answer && dayState.answer.date === date ? dayState.answer : null);
	const loading = $derived(!!date && plays > 0 && dayState.loading && dayState.date === date);
	const failed = $derived(!!date && plays > 0 && dayState.error && dayState.date === date);
	const total = $derived(answer?.total ?? plays);

	function href(title: DayTitle): string | null {
		if (title.title_id > 0) return to(`/library/${title.title_id}`);
		if (title.tmdb_id) return to(detailPath(title.kind === 'movie' ? 'movie' : 'show', title.tmdb_id));
		return null;
	}

	function itemLine(item: { season: number; episode: number; episode_name: string }): string {
		if (!item.episode) return t('mediaservers.month.day.episodeUnknown');
		const code = t('mediaservers.month.day.episode', { season: item.season, episode: item.episode });
		return item.episode_name ? `${code} ${item.episode_name}` : code;
	}
</script>

<Sheet open={!!date} title={date ? fullDateLabel(date) : ''} size="md" placement="auto" {onclose}>
	{#snippet footer()}
		<div class="foot">
			{#if !exactDays}<p class="muted small">{t('mediaservers.month.day.approx')}</p>{/if}
			{#if !historyEnabled}<p class="muted small">{t('mediaservers.month.historyOff')}</p>{/if}
			<p class="muted small">{t('mediaservers.month.day.noDate')}</p>
			{#if date}<a class="small" href={to(`/settings/watched-history?month=${date.slice(0, 7)}`)}>{t('mediaservers.month.day.history')}</a>{/if}
		</div>
	{/snippet}
	{#if date}
		{#if plays === 0}
			<p class="line">{monthSource === 'stored' ? t('mediaservers.month.day.erased') : t('mediaservers.month.day.empty')}</p>
		{:else if loading}
			<p class="line muted">{t('mediaservers.month.day.loading')}</p>
			<div class="rows">
				{#each Array.from({ length: 3 }, (_, i) => i) as i (i)}
					<div class="row-skel"><span class="art"><Skeleton shape="poster" /></span><Skeleton lines={2} /></div>
				{/each}
			</div>
		{:else if failed}
			<LoadError hasData={false} message={t('mediaservers.month.day.failed')} onretry={() => void loadDay(date, tz)} />
		{:else if answer}
			<p class="line muted">{tn('mediaservers.month.day.plays', total)}</p>
			<ul class="rows">
				{#each answer.titles as title (title.tmdb_id + title.title)}
					{@const link = href(title)}
					{@const shown = expanded[title.tmdb_id + title.title] ? title.items : title.items.slice(0, 3)}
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
								{#if title.items.length > 3 && !expanded[title.tmdb_id + title.title]}
									<Button size="sm" variant="plain" onclick={() => (expanded[title.tmdb_id + title.title] = true)}>{t('mediaservers.month.day.showAll', { n: title.items.length })}</Button>
								{/if}
								{#if title.more_items > 0}<span class="muted small">{tn('mediaservers.month.day.moreEpisodes', title.more_items)}</span>{/if}
							{/if}
						</div>
					</li>
				{/each}
			</ul>
			{#if answer.more_titles > 0}<p class="line muted">{tn('mediaservers.month.day.moreTitles', answer.more_titles)}</p>{/if}
		{/if}
	{/if}
</Sheet>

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
	.foot a {
		color: var(--accent);
		font-weight: 500;
	}
</style>
